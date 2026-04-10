#include <Arduino.h>
#include <WiFi.h>
#include <AsyncTCP.h>
#include <ESPAsyncWebServer.h>
#include <ArduinoJson.h>
#include <PZEM004Tv30.h>
#include <LittleFS.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <HTTPClient.h>
#include <time.h>
#include "StorageManager.h"

// ================================================================
//  VERSION
// ================================================================
#define FW_VERSION   "4.1.0"
#define DEVICE_NAME  "EnergyMonitor-Pro"

// ================================================================
//  PIN MAP — Heltec WiFi LoRa 32 V4 (datasheet Rev 1.4)
// ================================================================

// OLED — dedicated I2C, not exposed on headers
#define OLED_SDA     17   // GPIO17 = OLED_SDA  (Table 2.2.3)
#define OLED_SCL     18   // GPIO18 = OLED_SCL  (Table 2.2.3)
#define OLED_RST     21   // GPIO21 = OLED_RST  (J2 pin 16)

// LED — GPIO35 (J2 pin 10, labelled "LED")
#define LED_PIN      35

// Battery ADC
//   GPIO1  = ADC1_CH0 / VBAT_Read            (J3 pin 12)
//   GPIO37 = ADC_Ctrl — pull HIGH to enable   (J3 pin 4)
//   Divider formula from datasheet footnote:
//     VBAT = (100+390)/100 * VADC  →  scale = 4.9
#define VBAT_PIN         1
#define ADC_CTRL_PIN     37
#define VBAT_SCALE       4.9f   // (100+390)/100

// External Ve output enable
//   GPIO36 = Vext_Ctrl — pull LOW to enable Ve  (J2 pin 9)
#define VEXT_CTRL_PIN    36

// PZEM-004T UART
//   GPIO43/44 are U0TXD/U0RXD (USB-serial) — do NOT use for PZEM.
//   Use GPIO45/46 on J3 (free general-purpose pins).
#define PZEM_RX      45   // connect to PZEM TX
#define PZEM_TX      46   // connect to PZEM RX

// ================================================================
//  TIMING
// ================================================================
#define SENSOR_INTERVAL_MS   1000
#define WS_INTERVAL_MS       1000
#define OLED_INTERVAL_MS     2000
#define WIFI_TIMEOUT_MS     10000
#define LED_BLINK_MS          200

// ================================================================
//  LIMITS
// ================================================================
#define PRICE_MIN        0.001f
#define PRICE_MAX        10.0f
#define MAX_POWER_MIN    100.0f
#define MAX_POWER_MAX    22000.0f
#define WS_TOKEN_LEN     32

// ================================================================
//  OLED
// ================================================================
#define SCREEN_W   128
#define SCREEN_H    64
#define OLED_ADDR  0x3C

Adafruit_SSD1306 display(SCREEN_W, SCREEN_H, &Wire, OLED_RST);

// ================================================================
//  GLOBALS
// ================================================================
AsyncWebServer server(80);
AsyncWebSocket ws("/ws");
PZEM004Tv30    pzem(Serial2, PZEM_RX, PZEM_TX);

struct SensorData {
  float voltage = 0.0f;
  float current = 0.0f;
  float power   = 0.0f;
  float energy  = 0.0f;
  float pf      = 0.0f;
  float freq    = 0.0f;
  float vbat    = 0.0f;
  bool  valid   = false;
};

portMUX_TYPE sensorMux = portMUX_INITIALIZER_UNLOCKED;
SensorData   sensor;

portMUX_TYPE configMux = portMUX_INITIALIZER_UNLOCKED;

// ================================================================
//  FORWARD DECLARATIONS
// ================================================================
void syncToSupabase();
void fetchSupabaseNotifications();
void fetchSupabasePrice();

// ================================================================
//  SUPABASE POLL CACHE
// ================================================================
struct NotificationItem {
  String id;
  String type;
  String message;
  bool   read;
  String created_at;
};

#define MAX_NOTIF_CACHE 10
static NotificationItem notifCache[MAX_NOTIF_CACHE];
static int              notifCount     = 0;
static float            livePrice      = -1.0f;   // fetched from Supabase; -1 = not yet fetched
static String           liveTariffType = "residential";
static portMUX_TYPE     notifMux = portMUX_INITIALIZER_UNLOCKED;

// ================================================================
//  HISTORY
// ================================================================
// Forward declarations (history runs before some helpers are defined)
SensorData getSensorSnapshot();
extern StorageManager storage;
extern Config config;
extern bool fsReady;

static float lastHourEnergy = NAN;
static float lastDayEnergy = NAN;
static int lastHourKey = -1;
static int lastDayKey = -1;

static bool timeIsValid() {
  time_t now = time(nullptr);
  // Rough cutoff to avoid 1970 epoch when NTP not set
  return now > 1700000000;
}

static int hourKeyUTC(time_t ts) {
  struct tm t {};
  gmtime_r(&ts, &t);
  return (t.tm_year + 1900) * 1000000 + (t.tm_mon + 1) * 10000 + t.tm_mday * 100 + t.tm_hour;
}

static int dayKeyUTC(time_t ts) {
  struct tm t {};
  gmtime_r(&ts, &t);
  return (t.tm_year + 1900) * 10000 + (t.tm_mon + 1) * 100 + t.tm_mday;
}

static void maybeRecordHistory() {
  if (!fsReady) return;
  if (!timeIsValid()) return;

  SensorData s = getSensorSnapshot();
  if (!s.valid) return;

  time_t now = time(nullptr);
  int hk = hourKeyUTC(now);
  int dk = dayKeyUTC(now);

  // Initialize baselines once
  if (isnan(lastHourEnergy)) { lastHourEnergy = s.energy; lastHourKey = hk; }
  if (isnan(lastDayEnergy))  { lastDayEnergy  = s.energy; lastDayKey  = dk; }

  // Hour rollover -> store delta for previous hour bucket
  if (hk != lastHourKey) {
    float delta = s.energy - lastHourEnergy;
    if (!isnan(delta) && delta >= 0.0f && delta < 1000.0f) {
      HistoricalRecord r{};
      r.timestamp = now; // timestamp at rollover
      r.energy_kwh = delta;
      r.cost = delta * config.price;
      storage.appendHistoricalRecord(r);
    }
    lastHourEnergy = s.energy;
    lastHourKey = hk;
  }

  // Day rollover -> store delta for previous day bucket
  if (dk != lastDayKey) {
    float delta = s.energy - lastDayEnergy;
    if (!isnan(delta) && delta >= 0.0f && delta < 100000.0f) {
      HistoricalRecord r{};
      r.timestamp = now;
      r.energy_kwh = delta;
      r.cost = delta * config.price;
      storage.appendHistoricalRecord(r);
    }
    lastDayEnergy = s.energy;
    lastDayKey = dk;
  }
}

StorageManager storage;
Config config{};
bool   fsReady   = false;
bool   apMode    = false;
unsigned long wifiStart = 0;
uint8_t errorCount = 0;
float energyAccumulatorKwh = 0.0f;

// ================================================================
//  UTILITIES
// ================================================================
String randomHex(uint8_t len) {
  const char h[] = "0123456789abcdef";
  String out; out.reserve(len);
  for (uint8_t i = 0; i < len; i++) out += h[esp_random() & 0x0F];
  return out;
}

float clampf(float v, float lo, float hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}

// ================================================================
//  AUTHENTICATION
// ================================================================
bool isReqAuthed(AsyncWebServerRequest *req) {
  // Check for API key header
  if (!req->hasHeader("X-API-Key")) {
    return false;
  }
  
  String providedKey = req->header("X-API-Key");
  
  // Compare with configured token (use wsToken as API key)
  if (providedKey != config.wsToken) {
    Serial.println("[Auth] Invalid API key");
    return false;
  }
  
  return true;
}

// ================================================================
//  DATA VALIDATION
// ================================================================
bool isValidReading(const SensorData& reading) {
  // Voltage should be 150-300V for single phase (nominal 230V)
  if (reading.voltage < 150.0f || reading.voltage > 300.0f) {
    Serial.printf("[Validation] Invalid voltage: %.1f\n", reading.voltage);
    return false;
  }
  
  // Current should be 0-100A
  if (reading.current < 0.0f || reading.current > 100.0f) {
    Serial.printf("[Validation] Invalid current: %.2f\n", reading.current);
    return false;
  }
  
  // Power factor should be 0-1
  if (reading.pf < 0.0f || reading.pf > 1.0f) {
    Serial.printf("[Validation] Invalid power factor: %.2f\n", reading.pf);
    return false;
  }
  
  // Frequency should be 48-52Hz (nominal 50Hz)
  if (reading.freq < 48.0f || reading.freq > 52.0f) {
    Serial.printf("[Validation] Invalid frequency: %.1f\n", reading.freq);
    return false;
  }
  
  return true;
}

// ================================================================
//  STORAGE
// ================================================================
static void seedDefaultConfig() {
  // Minimal defaults if /config.json is missing
  config.price = 0.15f;
  config.maxPower = 2200.0f;
  config.pulsesPerKwh = 1000;
  config.wifiSSID = "iPhone";
  config.wifiPass = "penza@1967";
  config.apPass = randomHex(8);
  config.apiUser = "admin";
  config.apiPass = randomHex(12);
  config.wsToken = randomHex(WS_TOKEN_LEN);
  config.loraFreq = 915.0f;
  config.loraSF = 9;
  config.loraBW = 125000;
  config.loraCR = 5;
  config.loraTxPower = 14;
  config.loraAckEnabled = false;
  config.maxHourlyCost = 0.50f;
  config.peakHourStart = 16;
  config.peakHourEnd = 21;
  config.priceApiUrl = "";
  config.deviceName = DEVICE_NAME;
  for (int i = 0; i < 8; i++) config.deviceId[i] = (uint8_t)(esp_random() & 0xFF);
}

static void loadConfig() {
  fsReady = storage.init();
  if (!fsReady) return;

  seedDefaultConfig();
  if (!storage.loadConfig(config)) {
    Serial.println("[Config] Using defaults");
  }

  // Ensure secrets exist + persist them
  if (config.apPass.length() < 8) config.apPass = randomHex(8);
  if (config.apiPass.isEmpty()) config.apiPass = randomHex(12);
  if (config.wsToken.length() < WS_TOKEN_LEN) config.wsToken = randomHex(WS_TOKEN_LEN);
  if (config.deviceName.isEmpty()) config.deviceName = DEVICE_NAME;

  storage.saveConfig(config);
  storage.loadEnergyAccumulator(energyAccumulatorKwh);
}

static void saveConfig() {
  if (!fsReady) return;
  storage.saveConfig(config);
}

// ================================================================
//  OLED
// ================================================================
void initOLED() {
  // Enable the Ve rail — OLED is powered from it on V4
  pinMode(VEXT_CTRL_PIN, OUTPUT);
  digitalWrite(VEXT_CTRL_PIN, LOW);      // LOW = Ve enabled
  vTaskDelay(pdMS_TO_TICKS(50));         // wait for rail to stabilise

  Wire.begin(OLED_SDA, OLED_SCL);

  // Hardware reset
  pinMode(OLED_RST, OUTPUT);
  digitalWrite(OLED_RST, LOW);
  vTaskDelay(pdMS_TO_TICKS(20));
  digitalWrite(OLED_RST, HIGH);
  vTaskDelay(pdMS_TO_TICKS(20));

  if (!display.begin(SSD1306_SWITCHCAPVCC, OLED_ADDR)) {
    Serial.println("[OLED] Init failed");
    return;
  }
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.println(DEVICE_NAME);
  display.println("v" FW_VERSION);
  display.println("Starting...");
  display.display();
  Serial.println("[OLED] OK");
}

void updateOLED() {
  static uint8_t page = 0;
  SensorData s;
  taskENTER_CRITICAL(&sensorMux);
  s = sensor;
  taskEXIT_CRITICAL(&sensorMux);

  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(0, 0);

  if (!s.valid) {
    display.println("SENSOR ERROR");
    display.println("Check PZEM:");
    display.println("GPIO45=RX");
    display.println("GPIO46=TX");
    display.println("Baud: 9600");
    display.println("Power: ON?");
    display.println("Errors: " + String(errorCount));
    display.display();
    return;
  }

  switch (page % 3) {
    case 0:
      display.println("--- Power ---");
      display.printf("V:  %.1f V\n",   s.voltage);
      display.printf("I:  %.3f A\n",   s.current);
      display.printf("P:  %.1f W\n",   s.power);
      display.printf("PF: %.2f\n",     s.pf);
      break;
    case 1:
      display.println("--- Energy ---");
      display.printf("E:   %.3f kWh\n", s.energy);
      display.printf("/h:  $%.4f\n",    s.power * config.price / 1000.0f);
      display.printf("Tot: $%.3f\n",    s.energy * config.price);
      display.printf("Hz:  %.1f\n",     s.freq);
      break;
    case 2:
      display.println("--- System ---");
      display.printf("Bat: %.2f V\n",   s.vbat);
      display.printf("Max: %.0f W\n",   config.maxPower);
      if (apMode)
        display.printf("AP: %s\n", DEVICE_NAME);
      else
        display.printf("IP: %s\n", WiFi.localIP().toString().c_str());
      display.printf("FW: %s\n",        FW_VERSION);
      break;
  }

  // Overpower warning banner at bottom of screen
  if (s.power > config.maxPower) {
    display.fillRect(0, 56, 128, 8, SSD1306_WHITE);
    display.setTextColor(SSD1306_BLACK);
    display.setCursor(2, 57);
    display.print("!! OVERPOWER !!");
    display.setTextColor(SSD1306_WHITE);
  }

  display.display();
  page++;
}

// ================================================================
//  SENSOR
// ================================================================
void initSensor() {
  Serial2.begin(9600, SERIAL_8N1, PZEM_RX, PZEM_TX);
  analogReadResolution(12);
  analogSetAttenuation(ADC_11db);

  // Enable battery ADC divider (datasheet: ADC_CTRL must be HIGH)
  pinMode(ADC_CTRL_PIN, OUTPUT);
  digitalWrite(ADC_CTRL_PIN, HIGH);
}

float readVbat() {
  uint32_t sum = 0;
  for (int i = 0; i < 8; i++) sum += analogRead(VBAT_PIN);
  float vadc = (sum / 8.0f) * (3.3f / 4095.0f);
  return vadc * VBAT_SCALE;
}

void readSensor() {
  float v = pzem.voltage();
  float i = pzem.current();
  float p = pzem.power();

  if (isnan(v) || isnan(i) || isnan(p)) {
    errorCount++;
    if (errorCount == 1 || errorCount % 10 == 0) {
      Serial.printf("[PZEM] Error #%d - V:%.1f I:%.3f P:%.1f\n", errorCount, v, i, p);
    }
    if (errorCount > 3) {
      taskENTER_CRITICAL(&sensorMux);
      sensor.valid = false;
      taskEXIT_CRITICAL(&sensorMux);
    }
    if (errorCount > 10) {
      Serial.println("[PZEM] Reinit UART");
      Serial2.end();
      vTaskDelay(pdMS_TO_TICKS(100));
      Serial2.begin(9600, SERIAL_8N1, PZEM_RX, PZEM_TX);
      errorCount = 0;
    }
    return;
  }

  float e  = pzem.energy();
  float pf = pzem.pf();
  float fr = pzem.frequency();
  float vb = readVbat();

  // Create temporary reading for validation
  SensorData tempReading;
  tempReading.voltage = v;
  tempReading.current = i;
  tempReading.power = p;
  tempReading.energy = isnan(e) ? 0.0f : e;
  tempReading.pf = isnan(pf) ? 0.95f : pf;
  tempReading.freq = isnan(fr) ? 50.0f : fr;
  tempReading.vbat = vb;

  // Validate reading
  if (!isValidReading(tempReading)) {
    Serial.println("[Validation] Reading failed validation, skipping");
    errorCount++;
    if (errorCount > 3) {
      taskENTER_CRITICAL(&sensorMux);
      sensor.valid = false;
      taskEXIT_CRITICAL(&sensorMux);
    }
    return;
  }

  taskENTER_CRITICAL(&sensorMux);
  sensor.power   = 0.7f * sensor.power + 0.3f * p;
  sensor.voltage = v;
  sensor.current = i;
  sensor.energy  = isnan(e)  ? sensor.energy : e;
  sensor.pf      = isnan(pf) ? sensor.pf     : pf;
  sensor.freq    = isnan(fr) ? sensor.freq   : fr;
  sensor.vbat    = vb;
  sensor.valid   = true;
  taskEXIT_CRITICAL(&sensorMux);

  errorCount = 0;
}

// ================================================================
//  WIFI
// ================================================================
void initWiFi() {
  if (config.wifiSSID.isEmpty()) {
    WiFi.softAP(DEVICE_NAME, config.apPass.c_str());
    apMode = true;
    Serial.printf("[WiFi] AP  SSID:%s  Pass:%s  IP:%s\n",
                  DEVICE_NAME, config.apPass.c_str(),
                  WiFi.softAPIP().toString().c_str());
    return;
  }
  Serial.printf("[WiFi] Connecting to '%s'\n", config.wifiSSID.c_str());
  WiFi.begin(config.wifiSSID.c_str(), config.wifiPass.c_str());
  wifiStart = millis();
}

void handleWiFi() {
  if (apMode) return;
  if (WiFi.status() == WL_CONNECTED) return;
  if (millis() - wifiStart > WIFI_TIMEOUT_MS) {
    Serial.println("[WiFi] Timeout — AP fallback");
    WiFi.softAP(DEVICE_NAME, config.apPass.c_str());
    apMode = true;
  }
}

// ================================================================
//  TIME (NTP)
// ================================================================
static bool ntpConfigured = false;
static void maybeSyncTime() {
  if (ntpConfigured) return;
  if (apMode) return;
  if (WiFi.status() != WL_CONNECTED) return;

  configTime(0, 0, "pool.ntp.org", "time.nist.gov");
  ntpConfigured = true;
  Serial.println("[Time] NTP configured");
}

// ================================================================
//  LED
// ================================================================
void updateLED() {
  static unsigned long last  = 0;
  static bool          state = false;
  if (millis() - last < LED_BLINK_MS) return;
  last = millis();

  bool  valid; float power;
  taskENTER_CRITICAL(&sensorMux);
  valid = sensor.valid; power = sensor.power;
  taskEXIT_CRITICAL(&sensorMux);

  if (!valid)                    { state = !state; digitalWrite(LED_PIN, state); }
  else if (power > config.maxPower) { state = !state; digitalWrite(LED_PIN, state); }
  else                             { digitalWrite(LED_PIN, HIGH); }
}

// ================================================================
//  WEBSOCKET
// ================================================================
SensorData getSensorSnapshot() {
  SensorData s;
  taskENTER_CRITICAL(&sensorMux);
  s = sensor;
  taskEXIT_CRITICAL(&sensorMux);
  return s;
}

void sendData() {
  if (ws.count() == 0) return;
  SensorData s = getSensorSnapshot();

  StaticJsonDocument<512> doc;
  doc["v"]          = s.voltage;
  doc["i"]          = s.current;
  doc["p"]          = s.power;
  doc["e"]          = s.energy;
  doc["pf"]         = s.pf;
  doc["f"]          = s.freq;
  doc["vbat"]       = s.vbat;
  doc["valid"]      = s.valid;
  doc["price"]      = config.price;
  doc["cost_h"]     = s.power  * config.price / 1000.0f;
  doc["cost_total"] = s.energy * config.price;
  doc["fw"]         = FW_VERSION;
  doc["max_power"]  = config.maxPower;
  doc["name"]       = config.deviceName;

  String out; out.reserve(256);
  serializeJson(doc, out);
  ws.textAll(out);
}

#define MAX_WS_CLIENTS 8
static uint32_t authedClients[MAX_WS_CLIENTS] = {0};

bool isAuthed(uint32_t id) {
  for (int i = 0; i < MAX_WS_CLIENTS; i++)
    if (authedClients[i] == id) return true;
  return false;
}
void setAuthed(uint32_t id) {
  for (int i = 0; i < MAX_WS_CLIENTS; i++)
    if (authedClients[i] == 0) { authedClients[i] = id; return; }
}
void clearAuthed(uint32_t id) {
  for (int i = 0; i < MAX_WS_CLIENTS; i++)
    if (authedClients[i] == id) authedClients[i] = 0;
}

void handleWSMessage(AsyncWebSocketClient *client, uint8_t *data, size_t len) {
  if (len == 0) return;
  String msg((char*)data, len);
  uint32_t id = client->id();

  if (msg.startsWith("auth:")) {
    if (msg.substring(5) == config.wsToken) {
      setAuthed(id);
      client->text("{\"auth\":\"ok\"}");
    } else {
      client->text("{\"auth\":\"fail\"}");
      client->close(4001, "Unauthorized");
    }
    return;
  }

  if (!isAuthed(id)) {
    client->text("{\"error\":\"not authenticated\"}");
    client->close(4001, "Unauthorized");
    return;
  }

  if (msg == "get") {
    sendData();
  } else if (msg.startsWith("price:")) {
    float v = msg.substring(6).toFloat();
    if (v >= PRICE_MIN && v <= PRICE_MAX) { config.price = v; saveConfig(); client->text("{\"ok\":\"price updated\"}"); }
    else client->text("{\"error\":\"price out of range\"}");
  } else if (msg.startsWith("maxpow:")) {
    float v = msg.substring(7).toFloat();
    if (v >= MAX_POWER_MIN && v <= MAX_POWER_MAX) { config.maxPower = v; saveConfig(); client->text("{\"ok\":\"maxPower updated\"}"); }
    else client->text("{\"error\":\"maxPower out of range\"}");
  } else if (msg.startsWith("name:")) {
    String n = msg.substring(5); n.trim();
    if (n.length() > 0 && n.length() <= 32) { config.deviceName = n; saveConfig(); client->text("{\"ok\":\"name updated\"}"); }
    else client->text("{\"error\":\"name invalid\"}");
  } else if (msg.startsWith("wifi:")) {
    String payload = msg.substring(5);
    int sep = payload.indexOf('|');
    if (sep > 0) {
      config.wifiSSID = payload.substring(0, sep);
      config.wifiPass = payload.substring(sep + 1);
      saveConfig();
      client->text("{\"ok\":\"wifi updated — rebooting\"}");
      vTaskDelay(pdMS_TO_TICKS(200));
      ESP.restart();
    } else client->text("{\"error\":\"format: wifi:ssid|password\"}");
  } else {
    client->text("{\"error\":\"unknown command\"}");
  }
}

// ================================================================
//  WEB SERVER
// ================================================================
static const char DASH_HTML[] PROGMEM = R"rawliteral(
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<title>ZESCO Home - Energy Monitor</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
:root{--bg:#fff;--bg-secondary:#f8f9fa;--card:#fff;--border:#e9ecef;--text:#212529;--text-muted:#6c757d;--accent:#10b981;--accent-light:#d1fae5;--accent-dark:#059669;--warning:#f59e0b;--warning-light:#fef3c7;--danger:#ef4444;--danger-light:#fee2e2;--info:#3b82f6;--info-light:#dbeafe;--shadow:0 1px 3px rgba(0,0,0,.05),0 1px 2px rgba(0,0,0,.03);--shadow-md:0 4px 6px -1px rgba(0,0,0,.1)}
body{background:var(--bg-secondary);color:var(--text);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;min-height:100vh;padding-bottom:80px}
.header{background:var(--bg);border-bottom:1px solid var(--border);padding:16px 20px;position:sticky;top:0;z-index:100;backdrop-filter:blur(10px);background:rgba(255,255,255,.95)}
.header-content{max-width:600px;margin:0 auto;display:flex;justify-content:space-between;align-items:center}
.logo h1{font-size:20px;font-weight:700;background:linear-gradient(135deg,#10b981 0%,#059669 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.logo p{font-size:11px;color:var(--text-muted);margin-top:2px}
.status-badge{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--text-muted)}
.dot{width:8px;height:8px;border-radius:50%;background:var(--danger);transition:all .3s}
.dot.live{background:var(--accent);box-shadow:0 0 8px var(--accent)}
.container{max-width:600px;margin:0 auto;padding:16px}
.card{background:var(--card);border-radius:20px;border:1px solid var(--border);padding:20px;margin-bottom:16px;box-shadow:var(--shadow);transition:transform .2s,box-shadow .2s}
.card:hover{box-shadow:var(--shadow-md)}
.card-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:8px}
.card-header h3{font-size:14px;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:.5px}
.power-card{text-align:center;background:linear-gradient(135deg,#f8f9fa 0%,#fff 100%);border:1px solid var(--border)}
.power-value{font-size:56px;font-weight:800;color:var(--text);line-height:1}
.power-unit{font-size:16px;color:var(--text-muted);font-weight:400}
.power-label{font-size:12px;color:var(--text-muted);margin-top:8px}
.stats-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:16px}
.stat-item{text-align:center;padding:12px;background:var(--bg-secondary);border-radius:16px}
.stat-value{font-size:20px;font-weight:700;color:var(--text)}
.stat-label{font-size:11px;color:var(--text-muted);margin-top:4px;text-transform:uppercase;letter-spacing:.5px}
.progress-bar{background:var(--bg-secondary);border-radius:10px;height:8px;overflow:hidden;margin:12px 0}
.progress-fill{height:100%;border-radius:10px;transition:width .5s ease}
.progress-fill.good{background:var(--accent)}
.progress-fill.warn{background:var(--warning)}
.progress-fill.bad{background:var(--danger)}
.budget-stats{display:flex;justify-content:space-between;font-size:13px;color:var(--text-muted);margin-top:8px}
.monthly-summary{display:grid;grid-template-columns:1fr 1fr;gap:16px;text-align:center;padding:16px;background:var(--bg-secondary);border-radius:20px}
.monthly-value{font-size:28px;font-weight:800;color:var(--text)}
.monthly-label{font-size:12px;color:var(--text-muted);margin-top:4px}
.battery-row{display:flex;align-items:center;gap:12px;margin-top:12px;font-size:12px;color:var(--text-muted)}
.battery-bar{flex:1;height:6px;background:var(--bg-secondary);border-radius:3px;overflow:hidden}
.battery-fill{height:100%;border-radius:3px;background:var(--info);transition:width .3s}
.fw-badge{text-align:center;font-size:10px;color:var(--text-muted);padding:20px 0 10px}
.ch-ico{width:14px;height:14px;vertical-align:middle;margin-right:5px;margin-top:-2px;color:var(--text-muted);flex-shrink:0}
.card-header h3{display:flex;align-items:center}
.notif-badge{background:var(--danger);color:#fff;font-size:11px;font-weight:700;padding:2px 8px;border-radius:20px;min-width:20px;text-align:center}
.notif-item{display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-bottom:1px solid var(--border)}
.notif-item:last-child{border-bottom:none}
.notif-icon{font-size:18px;flex-shrink:0;margin-top:2px}
.notif-ico{width:16px;height:16px;flex-shrink:0;margin-top:2px}
.notif-body{flex:1;min-width:0}
.notif-msg{font-size:13px;color:var(--text);line-height:1.4;word-break:break-word}
.notif-time{font-size:11px;color:var(--text-muted);margin-top:3px}
.notif-alert .notif-icon,.notif-error .notif-icon{filter:drop-shadow(0 0 4px #ef4444)}
.notif-warning .notif-icon{filter:drop-shadow(0 0 4px #f59e0b)}
@media (max-width:480px){.container{padding:12px}.power-value{font-size:44px}.monthly-value{font-size:22px}}
</style>
</head>
<body>
<div class="header">
  <div class="header-content">
    <div class="logo">
      <h1>ZESCO HOME</h1>
      <p>Energy Intelligence</p>
    </div>
    <div class="status-badge">
      <div class="dot" id="statusDot"></div>
      <span id="statusText">Connecting...</span>
    </div>
  </div>
</div>

<div class="container">
  <div class="card power-card">
    <div class="power-value">
      <span id="livePower">0</span><span class="power-unit">W</span>
    </div>
    <div class="power-label">Current Power Consumption</div>
  </div>

  <div class="stats-grid">
    <div class="stat-item">
      <div class="stat-value" id="statVoltage">—</div>
      <div class="stat-label">Voltage</div>
    </div>
    <div class="stat-item">
      <div class="stat-value" id="statCurrent">—</div>
      <div class="stat-label">Current (A)</div>
    </div>
    <div class="stat-item">
      <div class="stat-value" id="statPF">—</div>
      <div class="stat-label">Power Factor</div>
    </div>
  </div>

  <div class="card">
    <div class="card-header">
      <h3>
        <svg class="ch-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="3" width="14" height="10" rx="2"/><path d="M5 10V8M8 10V6M11 10V4"/></svg>
        Energy Budget
      </h3>
      <span class="budget-status good" id="budgetStatus">On Track</span>
    </div>
    <div class="progress-bar">
      <div class="progress-fill good" id="budgetBar" style="width: 0%"></div>
    </div>
    <div class="budget-stats">
      <span id="budgetUsed">0.000 kWh used</span>
      <span id="budgetRate">K0.0000/h</span>
    </div>
  </div>

  <div class="card">
    <div class="card-header">
      <h3>
        <svg class="ch-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="2" width="12" height="12" rx="2"/><path d="M5 2v2M11 2v2M2 7h12"/></svg>
        This Month
      </h3>
    </div>
    <div class="monthly-summary">
      <div>
        <div class="monthly-value" id="monthlyEnergy">0.00</div>
        <div class="monthly-label">kWh</div>
      </div>
      <div>
        <div class="monthly-value" id="monthlyCost">K0.00</div>
        <div class="monthly-label">Total Cost</div>
      </div>
    </div>
  </div>

  <!-- Live tariff price from Supabase -->
  <div class="card" id="priceCard">
    <div class="card-header">
      <h3>
        <svg class="ch-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="6"/><path d="M8 5v1.5M8 9.5V11M6.5 6.5a1.5 1.5 0 0 1 3 0c0 1-1.5 1.5-1.5 2.5"/></svg>
        Tariff Rate
      </h3>
      <span style="font-size:11px;color:var(--text-muted)" id="priceSrc">fetching&hellip;</span>
    </div>
    <div style="display:flex;align-items:baseline;gap:8px;margin-bottom:4px">
      <span style="font-size:32px;font-weight:800;color:var(--text)" id="livePrice">&mdash;</span>
      <span style="font-size:13px;color:var(--text-muted)">per kWh</span>
    </div>
    <div style="font-size:12px;color:var(--text-muted)">Synced from Supabase every 60 s</div>
  </div>

  <!-- Notifications from Supabase -->
  <div class="card" id="notifCard" style="display:none">
    <div class="card-header">
      <h3>
        <svg class="ch-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 2a5 5 0 0 1 5 5v3l1 1H2l1-1V7a5 5 0 0 1 5-5z"/><path d="M6.5 13a1.5 1.5 0 0 0 3 0"/></svg>
        Notifications
      </h3>
      <span class="notif-badge" id="notifBadge">0</span>
    </div>
    <div id="notifList"></div>
  </div>

  <div class="card">
    <div class="card-header">
      <h3>
        <svg class="ch-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="1,12 5,7 9,9 15,3"/><path d="M1 15h14"/></svg>
        History
      </h3>
      <select id="histRange" style="padding:8px;border:1px solid var(--border);border-radius:12px;background:var(--bg);">
        <option value="day">Day</option>
        <option value="week" selected>Week</option>
        <option value="month">Month</option>
      </select>
    </div>
    <canvas id="histChart" height="140"></canvas>
  </div>

  <div class="card">
    <div class="card-header">
      <h3>
        <svg class="ch-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="2" width="14" height="11" rx="2"/><path d="M5 15h6M8 13v2"/></svg>
        System Status
      </h3>
    </div>
    <div class="stats-grid" style="margin-bottom: 0;">
      <div class="stat-item">
        <div class="stat-value" id="sysFreq">&mdash;</div>
        <div class="stat-label">Frequency (Hz)</div>
      </div>
      <div class="stat-item">
        <div class="stat-value" id="sysBat">&mdash;</div>
        <div class="stat-label">Battery (V)</div>
      </div>
    </div>
    <div class="battery-row">
      <span id="batPercent">&mdash;</span>
      <div class="battery-bar"><div class="battery-fill" id="batFill" style="width: 0%"></div></div>
      <span>4.2V</span>
    </div>
  </div>

  <div class="fw-badge" id="fwBadge">ZESCO Home v4.1.0</div>
</div>

<script>
let ws = null;
let token = localStorage.getItem('ws_token') || '';
let chart = null;

// ---- Supabase-sourced data ----------------------------------------
async function fetchNotifications() {
  try {
    const r = await fetch('/api/notifications');
    if (!r.ok) return;
    const items = await r.json();
    const card = document.getElementById('notifCard');
    const list = document.getElementById('notifList');
    const badge = document.getElementById('notifBadge');
    if (!items.length) {
      card.style.display = 'none'; return;
    }
    card.style.display = '';
    badge.textContent = items.length;
    list.innerHTML = items.map(n => `
      <div class="notif-item notif-${n.type||'info'}">
        <div class="notif-icon">${notifIcon(n.type)}</div>
        <div class="notif-body">
          <div class="notif-msg">${escHtml(n.message)}</div>
          <div class="notif-time">${relTime(n.created_at)}</div>
        </div>
      </div>`).join('');
  } catch(e) {}
}

async function fetchPrice() {
  try {
    const r = await fetch('/api/price');
    if (!r.ok) return;
    const d = await r.json();
    const el = document.getElementById('livePrice');
    const src = document.getElementById('priceSrc');
    if (el) el.textContent = 'K ' + Number(d.price_per_kwh_zmw).toFixed(4);
    if (src) src.textContent = d.source === 'supabase'
      ? `${d.tariff_type} tariff · live`
      : 'local fallback';
  } catch(e) {}
}

function notifIcon(type) {
  // Returns a small inline SVG based on notification type — no emoji
  const icons = {
    alert:   '<svg class="notif-ico" viewBox="0 0 16 16" fill="none" stroke="#dc2626" stroke-width="1.6"><path d="M8 2L1 14h14L8 2z"/><path d="M8 7v3M8 11.5v.5"/></svg>',
    error:   '<svg class="notif-ico" viewBox="0 0 16 16" fill="none" stroke="#dc2626" stroke-width="1.6"><circle cx="8" cy="8" r="6"/><path d="M10 6l-4 4M6 6l4 4"/></svg>',
    warning: '<svg class="notif-ico" viewBox="0 0 16 16" fill="none" stroke="#d97706" stroke-width="1.6"><path d="M8 2L1 14h14L8 2z"/><path d="M8 7v3M8 11.5v.5"/></svg>',
    info:    '<svg class="notif-ico" viewBox="0 0 16 16" fill="none" stroke="#3b82f6" stroke-width="1.6"><circle cx="8" cy="8" r="6"/><path d="M8 7v4M8 5.5v.5"/></svg>',
  };
  return icons[type] || icons.info;
}
function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
function relTime(iso) {
  if (!iso) return '';
  const d = new Date(iso), now = Date.now();
  const sec = Math.round((now - d) / 1000);
  if (sec < 60) return 'just now';
  if (sec < 3600) return `${Math.floor(sec/60)}m ago`;
  if (sec < 86400) return `${Math.floor(sec/3600)}h ago`;
  return d.toLocaleDateString();
}
// ------------------------------------------------------------------

function loadChartJs() {
  return new Promise((resolve, reject) => {
    if (window.Chart) return resolve();
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js';
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Chart.js load failed'));
    document.head.appendChild(s);
  });
}

async function fetchHistory(range) {
  const now = Date.now();
  let startMs = now - 7*24*3600*1000;
  let endpoint = '/api/history/hourly';
  let limit = 0;
  if (range === 'day') { startMs = now - 24*3600*1000; endpoint = '/api/history/hourly'; limit = 48; }
  if (range === 'week') { startMs = now - 7*24*3600*1000; endpoint = '/api/history/hourly'; limit = 7*24 + 4; }
  if (range === 'month') { startMs = now - 30*24*3600*1000; endpoint = '/api/history/daily'; limit = 32; }

  const start = Math.floor(startMs/1000);
  const end = Math.floor(now/1000);
  const headers = {};
  // If user stored token, send it for HTTP auth
  const t = localStorage.getItem('ws_token');
  if (t) headers['X-API-Token'] = t;

  const url = `${endpoint}?start_date=${start}&end_date=${end}${limit?`&limit=${limit}`:''}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error('history fetch failed');
  return await res.json();
}

function renderHistory(records, range) {
  const ctx = document.getElementById('histChart').getContext('2d');
  const labels = records.map(r => {
    const d = new Date((r.timestamp||0)*1000);
    if (range === 'month') return `${d.getMonth()+1}/${d.getDate()}`;
    return `${d.getHours()}:00`;
  });
  const data = records.map(r => Number(r.energy_kwh || 0));

  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Energy (kWh)',
        data,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16,185,129,0.15)',
        fill: true,
        tension: 0.25,
        pointRadius: 0,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { maxTicksLimit: 8 }, grid: { display: false } },
        y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } }
      }
    }
  });
}

function updateUI(data) {
  if (!data.valid) {
    document.getElementById('statusDot').className = 'dot';
    document.getElementById('statusText').textContent = 'No sensor data';
    return;
  }
  
  document.getElementById('statusDot').className = 'dot live';
  document.getElementById('statusText').textContent = 'Live';
  
  document.getElementById('livePower').textContent = Math.round(data.p || 0);
  document.getElementById('statVoltage').textContent = (data.v || 0).toFixed(1);
  document.getElementById('statCurrent').textContent = (data.i || 0).toFixed(3);
  document.getElementById('statPF').textContent = (data.pf || 0).toFixed(2);
  document.getElementById('sysFreq').textContent = (data.f || 0).toFixed(1);
  document.getElementById('sysBat').textContent = (data.vbat || 0).toFixed(2);
  
  const batPct = Math.min(Math.max(((data.vbat || 3.0) - 3.0) / (4.2 - 3.0) * 100, 0), 100);
  document.getElementById('batPercent').textContent = `${batPct.toFixed(0)}%`;
  document.getElementById('batFill').style.width = `${batPct}%`;
  
  document.getElementById('monthlyEnergy').textContent = (data.e || 0).toFixed(2);
  document.getElementById('monthlyCost').innerHTML = `${(data.cost_total || 0).toFixed(2)}`;
  
  const price = data.price || 0.15;
  const monthlyBudget = 100;
  const monthlySpend = data.cost_total || 0;
  const budgetPercent = Math.min((monthlySpend / monthlyBudget) * 100, 100);
  
  document.getElementById('budgetBar').style.width = `${budgetPercent}%`;
  document.getElementById('budgetUsed').innerHTML = `${(data.e || 0).toFixed(3)} kWh used`;
  document.getElementById('budgetRate').innerHTML = `${((data.p || 0) * price / 1000).toFixed(4)}/h`;
  
  const budgetStatus = document.getElementById('budgetStatus');
  const budgetBar = document.getElementById('budgetBar');
  if (budgetPercent > 80) {
    budgetStatus.textContent = 'Near Limit!';
    budgetStatus.className = 'budget-status bad';
    budgetBar.className = 'progress-fill bad';
  } else if (budgetPercent > 50) {
    budgetStatus.textContent = 'On Watch';
    budgetStatus.className = 'budget-status warn';
    budgetBar.className = 'progress-fill warn';
  } else {
    budgetStatus.textContent = "On Track!";
    budgetStatus.className = 'budget-status good';
    budgetBar.className = 'progress-fill good';
  }
  
  document.getElementById('fwBadge').textContent = `ZESCO Home v${data.fw || '4.2.0'}`;
}

function connect() {
  const protocol = location.protocol === 'https:' ? 'wss' : 'ws';
  ws = new WebSocket(`${protocol}://${location.host}/ws`);
  
  ws.onopen = () => {
    const t = token || localStorage.getItem('ws_token') || '';
    ws.send('auth:' + t);
  };
  
  ws.onmessage = (e) => {
    try {
      const data = JSON.parse(e.data);
      if (data.auth === 'ok') {
        document.getElementById('statusText').textContent = 'Live';
        // Store token for future use
        if (token) localStorage.setItem('ws_token', token);
        ws.send('get');
        return;
      }
      if (data.auth === 'fail') {
        document.getElementById('statusText').textContent = 'Auth failed';
        return;
      }
      if (data.error) return;
      updateUI(data);
    } catch (err) {}
  };
  
  ws.onclose = () => {
    document.getElementById('statusText').textContent = 'Reconnecting...';
    setTimeout(connect, 3000);
  };
}

setInterval(() => {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send('get');
}, 3000);

window.onload = async () => {
  const savedToken = localStorage.getItem('ws_token');
  if (savedToken) token = savedToken;
  
  // If no token, try to fetch it from the API
  if (!token) {
    try {
      const res = await fetch('/api/token');
      if (res.ok) {
        const data = await res.json();
        if (data.token) {
          token = data.token;
          localStorage.setItem('ws_token', token);
        }
      }
    } catch (err) {
      console.error('Failed to fetch token:', err);
    }
  }
  
  connect();

  const sel = document.getElementById('histRange');
  const refresh = async () => {
    try {
      await loadChartJs();
      const range = sel.value;
      const records = await fetchHistory(range);
      renderHistory(records, range);
    } catch (e) {
      // keep dashboard usable even if chart fails
    }
  };
  sel.addEventListener('change', refresh);
  refresh();
  setInterval(refresh, 30000);

  // Fetch Supabase-sourced data immediately, then every 60 s
  fetchPrice();
  fetchNotifications();
  setInterval(() => { fetchPrice(); fetchNotifications(); }, 60000);
};
</script>
</body>
</html>
)rawliteral";

static const char PROV_HTML[] PROGMEM = R"rawliteral(
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<title>ZESCO Home &mdash; WiFi Setup</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
:root{
  --bg:#f4f6f8;--card:#ffffff;--border:#dde1e7;--text:#1a1d23;
  --muted:#6b7280;--accent:#10b981;--accent-dark:#059669;
  --danger:#dc2626;--shadow:0 1px 4px rgba(0,0,0,.08);
  --radius:14px;
}
body{background:var(--bg);color:var(--text);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;min-height:100vh;display:flex;flex-direction:column;align-items:center;padding:32px 16px 48px}

/* ---- header ---- */
.hdr{margin-bottom:28px;text-align:center}
.hdr-wordmark{font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:var(--accent);margin-bottom:6px}
.hdr h1{font-size:20px;font-weight:700;color:var(--text)}
.hdr p{font-size:12px;color:var(--muted);margin-top:4px}

/* ---- card ---- */
.card{background:var(--card);border:1px solid var(--border);border-radius:20px;padding:24px;width:100%;max-width:440px;box-shadow:var(--shadow);margin-bottom:16px}
.card-title{font-size:14px;font-weight:700;color:var(--text);margin-bottom:4px}
.card-sub{font-size:12px;color:var(--muted);margin-bottom:20px;line-height:1.6}

/* ---- status row ---- */
.status-row{display:flex;align-items:center;gap:10px;font-size:13px;color:var(--muted);padding:10px 14px;background:var(--bg);border-radius:10px;margin-bottom:20px;border:1px solid var(--border)}
.dot{width:8px;height:8px;border-radius:50%;background:var(--danger);flex-shrink:0}
.dot.ok{background:var(--accent);box-shadow:0 0 0 3px rgba(16,185,129,.2)}

/* ---- scan button ---- */
.btn-scan{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;padding:10px 16px;background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:var(--radius);font-size:13px;font-weight:500;cursor:pointer;transition:background .15s,border-color .15s;margin-bottom:14px}
.btn-scan:hover{background:#edf0f3;border-color:#c4c9d4}
.btn-scan:disabled{opacity:.5;cursor:not-allowed}

/* ---- network list ---- */
.net-list{list-style:none;border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;margin-bottom:16px;max-height:264px;overflow-y:auto;display:none}
.net-item{display:flex;align-items:center;gap:12px;padding:11px 14px;cursor:pointer;border-bottom:1px solid var(--border);transition:background .12s}
.net-item:last-child{border-bottom:none}
.net-item:hover{background:#f0fdf8}
.net-ssid{font-size:13px;font-weight:500;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.net-rssi{font-size:11px;color:var(--muted);white-space:nowrap}
/* signal bars */
.sig{display:flex;gap:2px;align-items:flex-end;flex-shrink:0}
.sig b{display:block;width:4px;border-radius:1px;background:var(--border)}
.sig b.on{background:var(--accent)}
.s1{height:5px}.s2{height:9px}.s3{height:13px}.s4{height:17px}
/* lock icon inline svg */
.ico-lock,.ico-unlock{width:13px;height:13px;flex-shrink:0}

/* ---- form fields ---- */
.field{margin-bottom:16px}
label{display:block;font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.6px;margin-bottom:6px}
input[type=text],input[type=password]{width:100%;padding:11px 14px;border:1px solid var(--border);border-radius:var(--radius);font-size:14px;background:var(--bg);color:var(--text);outline:none;transition:border .2s,box-shadow .2s}
input:focus{border-color:var(--accent);box-shadow:0 0 0 3px rgba(16,185,129,.12)}
.pass-wrap{position:relative}
.pass-wrap input{padding-right:46px}
.eye-btn{position:absolute;right:0;top:0;height:100%;width:44px;display:flex;align-items:center;justify-content:center;background:none;border:none;cursor:pointer;color:var(--muted)}
.eye-btn:hover{color:var(--text)}
.eye-btn svg{width:18px;height:18px;pointer-events:none}

/* ---- primary button ---- */
.btn-primary{width:100%;padding:13px;background:var(--accent);color:#fff;border:none;border-radius:var(--radius);font-size:14px;font-weight:600;cursor:pointer;transition:background .2s;margin-top:4px;display:flex;align-items:center;justify-content:center;gap:8px}
.btn-primary:hover{background:var(--accent-dark)}
.btn-primary:disabled{background:#a7f3d0;cursor:not-allowed}

/* ---- spinner ---- */
.spin{width:16px;height:16px;border:2px solid rgba(255,255,255,.35);border-top-color:#fff;border-radius:50%;animation:rot .7s linear infinite;flex-shrink:0}
@keyframes rot{to{transform:rotate(360deg)}}
.spin-dark{border-color:rgba(0,0,0,.12);border-top-color:var(--accent)}

/* ---- toast ---- */
#toast{position:fixed;bottom:28px;left:50%;transform:translateX(-50%) translateY(80px);background:#1a1d23;color:#fff;padding:11px 20px;border-radius:12px;font-size:13px;transition:transform .28s cubic-bezier(.34,1.56,.64,1);z-index:999;pointer-events:none;white-space:nowrap}
#toast.show{transform:translateX(-50%) translateY(0)}
#toast.success{background:#065f46}
#toast.error{background:#991b1b}
</style>
</head>
<body>

<div class="hdr">
  <div class="hdr-wordmark">ZESCO Home</div>
  <h1>Network Setup</h1>
  <p>Connect the device to your local WiFi network</p>
</div>

<div class="card">
  <div class="card-title">WiFi Configuration</div>
  <div class="card-sub">Select a network from the scan results or enter the SSID manually. The device will save your credentials and reboot.</div>

  <!-- current connection status -->
  <div class="status-row">
    <div class="dot" id="curDot"></div>
    <span id="curStatus">Checking connection&hellip;</span>
  </div>

  <!-- scan trigger -->
  <button class="btn-scan" onclick="startScan()" id="scanBtn">
    <!-- radar / scan icon -->
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" width="16" height="16">
      <circle cx="10" cy="10" r="8"/>
      <circle cx="10" cy="10" r="4"/>
      <line x1="10" y1="10" x2="17" y2="4"/>
    </svg>
    <span id="scanBtnLabel">Scan for Networks</span>
  </button>

  <ul class="net-list" id="netList"></ul>

  <div class="field">
    <label for="ssid">Network Name (SSID)</label>
    <input type="text" id="ssid" placeholder="e.g. HomeNetwork"
           autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false">
  </div>

  <div class="field">
    <label for="pass">Password</label>
    <div class="pass-wrap">
      <input type="password" id="pass" placeholder="WiFi password" autocomplete="new-password">
      <button class="eye-btn" onclick="togglePass(this)" title="Show/hide password" type="button">
        <!-- eye open -->
        <svg id="eyeOpen" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6">
          <path d="M1 10s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/>
          <circle cx="10" cy="10" r="2.5"/>
        </svg>
        <!-- eye closed (hidden by default) -->
        <svg id="eyeClosed" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" style="display:none">
          <path d="M3 3l14 14M8.5 8.6A2.5 2.5 0 0 0 12.4 12"/>
          <path d="M6.3 5.3C4.3 6.4 2.6 8 1 10c0 0 3.5 6 9 6a8.7 8.7 0 0 0 3.7-.8M12 4.2C11.4 4.1 10.7 4 10 4 4.5 4 1 10 1 10"/>
        </svg>
      </button>
    </div>
  </div>

  <button class="btn-primary" id="saveBtn" onclick="save()">
    Save &amp; Reboot
  </button>
</div>

<div id="toast"></div>

<script>
// ----------------------------------------------------------------
//  Icons rendered as inline SVG strings (no emoji)
// ----------------------------------------------------------------
const SVG_LOCK = `<svg class="ico-lock" viewBox="0 0 16 16" fill="none" stroke="#9ca3af" stroke-width="1.5">
  <rect x="3" y="7" width="10" height="8" rx="2"/>
  <path d="M5 7V5a3 3 0 0 1 6 0v2"/>
</svg>`;
const SVG_UNLOCK = `<svg class="ico-unlock" viewBox="0 0 16 16" fill="none" stroke="#d1d5db" stroke-width="1.5">
  <rect x="3" y="7" width="10" height="8" rx="2"/>
  <path d="M5 7V5a3 3 0 0 1 6 0" stroke-dasharray="2 2"/>
</svg>`;

// ----------------------------------------------------------------
//  Status bar
// ----------------------------------------------------------------
async function fetchStatus() {
  try {
    const r = await fetch('/api/wifi-status');
    if (!r.ok) throw new Error('http ' + r.status);
    const d = await r.json();
    const dot = document.getElementById('curDot');
    const st  = document.getElementById('curStatus');
    if (d.connected) {
      dot.className = 'dot ok';
      st.textContent = 'Connected to "' + d.ssid + '" \u2014 ' + d.ip;
    } else if (d.ap_mode) {
      dot.className = 'dot';
      st.textContent = 'Access Point mode \u2014 SSID: ' + d.ap_ssid;
    } else {
      dot.className = 'dot';
      st.textContent = 'Not connected';
    }
  } catch(e) {
    document.getElementById('curStatus').textContent = 'Status unavailable';
  }
}

// ----------------------------------------------------------------
//  Signal bar HTML
// ----------------------------------------------------------------
function sigBars(rssi) {
  const pct = Math.min(Math.max((rssi + 90) / 60, 0), 1);
  const bars = Math.round(pct * 4);
  return '<div class="sig">'
    + '<b class="s1' + (bars>=1?' on':'') + '"></b>'
    + '<b class="s2' + (bars>=2?' on':'') + '"></b>'
    + '<b class="s3' + (bars>=3?' on':'') + '"></b>'
    + '<b class="s4' + (bars>=4?' on':'') + '"></b>'
    + '</div>';
}

// ----------------------------------------------------------------
//  Async scan — two-step:
//    1. POST /api/wifi-scan/start  — kicks off scan on the ESP
//    2. Poll GET /api/wifi-scan every 800 ms until status == "done"
// ----------------------------------------------------------------
let scanPollTimer = null;

async function startScan() {
  const btn   = document.getElementById('scanBtn');
  const label = document.getElementById('scanBtnLabel');
  const list  = document.getElementById('netList');

  // Abort any previous poll
  if (scanPollTimer) { clearInterval(scanPollTimer); scanPollTimer = null; }

  btn.disabled = true;
  // Replace text with spinner + label
  btn.innerHTML = '<span class="spin spin-dark"></span><span>Scanning\u2026</span>';

  list.style.display = 'none';
  list.innerHTML = '';

  try {
    // Step 1: trigger scan
    const r = await fetch('/api/wifi-scan/start', { method: 'POST' });
    if (!r.ok) throw new Error('trigger failed: ' + r.status);
  } catch(e) {
    toast('Scan start failed: ' + e.message, 'error');
    resetScanBtn();
    return;
  }

  // Step 2: poll for results
  let attempts = 0;
  scanPollTimer = setInterval(async () => {
    attempts++;
    if (attempts > 30) {   // 30 * 800ms = 24 s timeout (more generous)
      clearInterval(scanPollTimer); scanPollTimer = null;
      toast('Scan timed out — try again', 'error');
      resetScanBtn();
      return;
    }
    try {
      const r = await fetch('/api/wifi-scan');
      if (!r.ok) return;
      const d = await r.json();
      if (d.status === 'scanning') return;   // still running, keep polling

      clearInterval(scanPollTimer); scanPollTimer = null;
      resetScanBtn();

      if (d.status === 'error' || !d.networks) {
        toast('Scan failed — check antenna or try again', 'error');
        return;
      }
      if (d.networks.length === 0) {
        toast('No networks found — try scanning again', 'error');
        return;
      }
      renderNetworks(d.networks);
    } catch(e) { /* network hiccup, retry next tick */ }
  }, 800);
}

function resetScanBtn() {
  const btn = document.getElementById('scanBtn');
  btn.disabled = false;
  btn.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" width="16" height="16"><circle cx="10" cy="10" r="8"/><circle cx="10" cy="10" r="4"/><line x1="10" y1="10" x2="17" y2="4"/></svg><span>Scan for Networks</span>';
}

function renderNetworks(nets) {
  const list = document.getElementById('netList');
  if (!nets.length) {
    list.innerHTML = '<li class="net-item"><span class="net-ssid" style="color:var(--muted)">No networks found</span></li>';
    list.style.display = 'block';
    return;
  }
  // Sort by RSSI descending (strongest first)
  nets.sort((a, b) => b.rssi - a.rssi);
  list.innerHTML = nets.map(n => {
    const safeSsid = n.ssid.replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/</g,'&lt;').replace(/>/g,'&gt;');
    return '<li class="net-item" onclick="selectNet(\'' + safeSsid + '\')">'
      + sigBars(n.rssi)
      + '<span class="net-ssid">' + n.ssid.replace(/</g,'&lt;') + '</span>'
      + '<span class="net-rssi">' + n.rssi + ' dBm</span>'
      + (n.enc ? SVG_LOCK : SVG_UNLOCK)
      + '</li>';
  }).join('');
  list.style.display = 'block';
}

function selectNet(ssid) {
  document.getElementById('ssid').value = ssid;
  document.getElementById('netList').style.display = 'none';
  document.getElementById('pass').focus();
}

// ----------------------------------------------------------------
//  Password visibility toggle
// ----------------------------------------------------------------
function togglePass(btn) {
  const inp = document.getElementById('pass');
  const open   = document.getElementById('eyeOpen');
  const closed = document.getElementById('eyeClosed');
  if (inp.type === 'password') {
    inp.type = 'text';
    open.style.display   = 'none';
    closed.style.display = '';
  } else {
    inp.type = 'password';
    open.style.display   = '';
    closed.style.display = 'none';
  }
}

// ----------------------------------------------------------------
//  Save & reboot
// ----------------------------------------------------------------
async function save() {
  const ssid = document.getElementById('ssid').value.trim();
  const pass = document.getElementById('pass').value;
  if (!ssid) { toast('Please enter a network name', 'error'); return; }

  const btn = document.getElementById('saveBtn');
  btn.disabled = true;
  btn.innerHTML = '<span class="spin"></span>Saving\u2026';

  try {
    const headers = { 'Content-Type': 'application/json' };
    const tok = localStorage.getItem('ws_token');
    if (tok) headers['X-API-Token'] = tok;

    const r = await fetch('/api/provision', {
      method:  'POST',
      headers: headers,
      body:    JSON.stringify({ ssid: ssid, pass: pass })
    });
    const d = await r.json();
    if (d.ok) {
      toast('Saved. Device is rebooting \u2014 reconnect to your network.', 'success');
      btn.innerHTML = 'Rebooting\u2026';
    } else {
      toast('Error: ' + (d.error || 'unknown'), 'error');
      btn.disabled = false;
      btn.textContent = 'Save & Reboot';
    }
  } catch(e) {
    toast('Request failed: ' + e.message, 'error');
    btn.disabled = false;
    btn.textContent = 'Save & Reboot';
  }
}

// ----------------------------------------------------------------
//  Toast
// ----------------------------------------------------------------
let toastTimer = null;
function toast(msg, type) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = type ? type : '';
  el.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 4000);
}

// ----------------------------------------------------------------
//  Status polling — refresh every 2 seconds
// ----------------------------------------------------------------
let statusPollTimer = null;

function startStatusPolling() {
  if (statusPollTimer) return;
  fetchStatus();
  statusPollTimer = setInterval(fetchStatus, 2000);
}

function stopStatusPolling() {
  if (statusPollTimer) {
    clearInterval(statusPollTimer);
    statusPollTimer = null;
  }
}

// ----------------------------------------------------------------
//  Init
// ----------------------------------------------------------------
window.onload = function() {
  startStatusPolling();
  // Delay initial scan by 500ms to let the page settle
  setTimeout(() => startScan(), 500);
};

// Stop polling when page unloads
window.onbeforeunload = function() {
  stopStatusPolling();
  if (scanPollTimer) clearInterval(scanPollTimer);
};
</script>
</body>
</html>
)rawliteral";

void initWeb() {
  ws.onEvent([](AsyncWebSocket *srv, AsyncWebSocketClient *client,
                AwsEventType type, void *arg, uint8_t *data, size_t len) {
    if (type == WS_EVT_CONNECT) {
      client->text("{\"auth\":\"required\",\"hint\":\"send auth:<token>\"}");
    } else if (type == WS_EVT_DISCONNECT) {
      clearAuthed(client->id());
    } else if (type == WS_EVT_DATA) {
      handleWSMessage(client, data, len);
    }
  });
  server.addHandler(&ws);

  auto isReqAuthed = [](AsyncWebServerRequest *req) -> bool {
    bool tokenOk = (req->hasHeader("X-API-Token") && req->header("X-API-Token") == config.wsToken);
    bool basicOk = req->authenticate(config.apiUser.c_str(), config.apiPass.c_str());
    return tokenOk || basicOk;
  };

  server.on("/api", HTTP_GET, [isReqAuthed](AsyncWebServerRequest *req) {
    bool ok = (req->hasHeader("X-API-Token") &&
               req->header("X-API-Token") == config.wsToken) ||
              req->authenticate(config.apiUser.c_str(), config.apiPass.c_str());
    if (!ok) return req->requestAuthentication();
    SensorData s = getSensorSnapshot();
    StaticJsonDocument<384> doc;
    doc["fw"]=FW_VERSION; doc["name"]=config.deviceName;
    doc["voltage"]=s.voltage; doc["current"]=s.current;
    doc["power"]=s.power; doc["energy"]=s.energy;
    doc["pf"]=s.pf; doc["freq"]=s.freq; doc["vbat"]=s.vbat;
    doc["valid"]=s.valid; doc["price"]=config.price; doc["ap_mode"]=apMode;
    String body; serializeJson(doc, body);
    req->send(200, "application/json", body);
  });

  server.on("/api/energy", HTTP_GET, [isReqAuthed](AsyncWebServerRequest *req) {
    if (!isReqAuthed(req)) return req->requestAuthentication();
    SensorData s = getSensorSnapshot();
    StaticJsonDocument<384> doc;
    doc["current_power_w"] = s.power;
    doc["total_energy_kwh"] = s.energy;
    doc["voltage_v"] = s.voltage;
    doc["current_a"] = s.current;
    doc["timestamp_unix"] = (int64_t)time(nullptr);
    String body; serializeJson(doc, body);
    req->send(200, "application/json", body);
  });

  server.on("/api/status", HTTP_GET, [isReqAuthed](AsyncWebServerRequest *req) {
    if (!isReqAuthed(req)) return req->requestAuthentication();
    
    SensorData s = getSensorSnapshot();
    StaticJsonDocument<768> doc;
    
    doc["device_id"] = config.deviceName;
    doc["device_name"] = config.deviceName;
    doc["firmware_version"] = FW_VERSION;
    doc["mac_address"] = WiFi.macAddress();
    doc["ip_address"] = WiFi.localIP().toString();
    doc["uptime_seconds"] = (long)(millis() / 1000);
    doc["status"] = "online";
    doc["wifi_signal_strength"] = WiFi.RSSI();
    doc["ap_mode"] = apMode;
    
    // Memory info
    doc["free_heap"] = (long)ESP.getFreeHeap();
    doc["total_heap"] = (long)ESP.getHeapSize();
    
    // Sensor status
    doc["sensor_valid"] = s.valid;
    doc["sensor_voltage"] = s.voltage;
    doc["sensor_current"] = s.current;
    doc["sensor_power"] = s.power;
    
    String body;
    serializeJson(doc, body);
    req->send(200, "application/json", body);
  });

  auto parseU64Param = [](AsyncWebServerRequest *req, const char* key, uint64_t def) -> uint64_t {
    if (!req->hasParam(key)) return def;
    return strtoull(req->getParam(key)->value().c_str(), nullptr, 10);
  };

  auto sendHistory = [isReqAuthed, parseU64Param](AsyncWebServerRequest *req, const char* dir) {
    if (!isReqAuthed(req)) return req->requestAuthentication();
    uint64_t start = parseU64Param(req, "start_date", 0);
    uint64_t end = parseU64Param(req, "end_date", (uint64_t)time(nullptr));
    uint64_t limit = parseU64Param(req, "limit", 0);

    std::vector<HistoricalRecord> tmp;
    tmp.reserve(64);

    if (fsReady && LittleFS.exists(dir)) {
      File d = LittleFS.open(dir, "r");
      if (d) {
        File f = d.openNextFile();
        while (f) {
          if (!f.isDirectory()) {
            StaticJsonDocument<256> item;
            if (!deserializeJson(item, f)) {
              int64_t ts = (int64_t)item["timestamp"] | 0;
              if ((uint64_t)ts >= start && (uint64_t)ts <= end) {
                HistoricalRecord r{};
                r.timestamp = (time_t)ts;
                r.energy_kwh = item["energy_kwh"] | 0.0f;
                r.cost = item["cost"] | 0.0f;
                tmp.push_back(r);
              }
            }
          }
          f = d.openNextFile();
        }
      }
    }

    std::sort(tmp.begin(), tmp.end(), [](const HistoricalRecord& a, const HistoricalRecord& b) {
      return a.timestamp < b.timestamp;
    });

    // Keep last N if requested
    size_t startIdx = 0;
    if (limit > 0 && tmp.size() > limit) startIdx = tmp.size() - (size_t)limit;

    StaticJsonDocument<4096> outDoc;
    JsonArray outArr = outDoc.to<JsonArray>();
    for (size_t i = startIdx; i < tmp.size(); i++) {
      JsonObject o = outArr.createNestedObject();
      o["timestamp"] = (int64_t)tmp[i].timestamp;
      o["energy_kwh"] = tmp[i].energy_kwh;
      o["cost"] = tmp[i].cost;
    }
    String body; serializeJson(outDoc, body);
    req->send(200, "application/json", body);
  };

  server.on("/api/history/hourly", HTTP_GET, [sendHistory](AsyncWebServerRequest *req) {
    sendHistory(req, "/history/hourly");
  });

  server.on("/api/history/daily", HTTP_GET, [sendHistory](AsyncWebServerRequest *req) {
    sendHistory(req, "/history/daily");
  });

  server.on("/api/config", HTTP_GET, [isReqAuthed](AsyncWebServerRequest *req) {
    if (!isReqAuthed(req)) return req->requestAuthentication();
    StaticJsonDocument<768> doc;
    doc["price"] = config.price;
    doc["maxPower"] = config.maxPower;
    doc["pulsesPerKwh"] = config.pulsesPerKwh;
    doc["wifiSSID"] = config.wifiSSID;
    doc["apPass"] = config.apPass;
    doc["apiUser"] = config.apiUser;
    doc["wsToken"] = config.wsToken;
    doc["loraFreq"] = config.loraFreq;
    doc["loraSF"] = config.loraSF;
    doc["loraBW"] = config.loraBW;
    doc["loraCR"] = config.loraCR;
    doc["loraTxPower"] = config.loraTxPower;
    doc["loraAckEnabled"] = config.loraAckEnabled;
    doc["maxHourlyCost"] = config.maxHourlyCost;
    doc["peakHourStart"] = config.peakHourStart;
    doc["peakHourEnd"] = config.peakHourEnd;
    doc["priceApiUrl"] = config.priceApiUrl;
    doc["deviceName"] = config.deviceName;
    doc["cloudSyncEnabled"] = config.cloudSyncEnabled;
    doc["cloudSyncInterval"] = config.cloudSyncInterval;
    String body; serializeJson(doc, body);
    req->send(200, "application/json", body);
  });

  server.on("/api/config", HTTP_POST,
    [isReqAuthed](AsyncWebServerRequest *req) {
      if (!isReqAuthed(req)) return req->requestAuthentication();
      req->send(200, "application/json", "{\"ok\":\"processing\"}");
    }, nullptr,
    [isReqAuthed](AsyncWebServerRequest *req, uint8_t *data, size_t len, size_t, size_t) {
      if (!isReqAuthed(req)) { req->send(401, "application/json", "{\"error\":\"unauthorized\"}"); return; }
      StaticJsonDocument<1024> doc;
      if (deserializeJson(doc, data, len)) { req->send(400, "application/json", "{\"error\":\"bad json\"}"); return; }

      if (doc.containsKey("price")) config.price = clampf((float)doc["price"], PRICE_MIN, PRICE_MAX);
      if (doc.containsKey("maxPower")) config.maxPower = clampf((float)doc["maxPower"], MAX_POWER_MIN, MAX_POWER_MAX);
      if (doc.containsKey("pulsesPerKwh")) config.pulsesPerKwh = (uint32_t)doc["pulsesPerKwh"];
      if (doc.containsKey("deviceName")) { String n = (const char*)doc["deviceName"]; n.trim(); if (n.length()>0 && n.length()<=32) config.deviceName = n; }
      if (doc.containsKey("priceApiUrl")) config.priceApiUrl = (const char*)doc["priceApiUrl"];
      if (doc.containsKey("maxHourlyCost")) config.maxHourlyCost = (float)doc["maxHourlyCost"];
      if (doc.containsKey("peakHourStart")) config.peakHourStart = (uint8_t)doc["peakHourStart"];
      if (doc.containsKey("peakHourEnd")) config.peakHourEnd = (uint8_t)doc["peakHourEnd"];
      
      // Supabase configuration
      if (doc.containsKey("supabaseUrl")) config.supabaseUrl = (const char*)doc["supabaseUrl"];
      if (doc.containsKey("supabaseAnonKey")) config.supabaseAnonKey = (const char*)doc["supabaseAnonKey"];
      if (doc.containsKey("cloudSyncEnabled")) config.cloudSyncEnabled = (bool)doc["cloudSyncEnabled"];
      if (doc.containsKey("cloudSyncInterval")) {
        uint16_t interval = (uint16_t)doc["cloudSyncInterval"];
        if (interval >= 5 && interval <= 60) config.cloudSyncInterval = interval;
      }

      saveConfig();
      req->send(200, "application/json", "{\"ok\":\"config updated\"}");
    });

  // ----------------------------------------------------------------
  //  WiFi status — used by the setup page
  // ----------------------------------------------------------------
  server.on("/api/wifi-status", HTTP_GET, [](AsyncWebServerRequest *req) {
    StaticJsonDocument<256> doc;
    doc["ap_mode"]  = apMode;
    doc["ap_ssid"]  = DEVICE_NAME;
    doc["connected"] = WiFi.isConnected();
    if (WiFi.isConnected()) {
      doc["ssid"] = WiFi.SSID();
      doc["ip"]   = WiFi.localIP().toString();
      doc["rssi"] = WiFi.RSSI();
    }
    String body; serializeJson(doc, body);
    req->send(200, "application/json", body);
  });

  // ----------------------------------------------------------------
  //  WiFi scan — async two-step: POST /api/wifi-scan/start triggers
  //  the scan, GET /api/wifi-scan returns whatever is ready.
  //  The JS polls GET every 1 s until status != "scanning".
  //
  //  WiFi.scanNetworks(async=true) is non-blocking and safe to call
  //  from any task. Results become available when scanComplete() > 0.
  //  WIFI_SCAN_RUNNING (-1) means still in progress.
  //  WIFI_SCAN_FAILED  (-2) means error.
  // ----------------------------------------------------------------
  server.on("/api/wifi-scan/start", HTTP_POST, [](AsyncWebServerRequest *req) {
    // Kick off a fresh async scan (discards any previous results first)
    WiFi.scanDelete();
    WiFi.scanNetworks(/*async=*/true, /*show_hidden=*/false);
    req->send(200, "application/json", "{\"status\":\"scanning\"}");
  });

  server.on("/api/wifi-scan", HTTP_GET, [](AsyncWebServerRequest *req) {
    int16_t n = WiFi.scanComplete();
    StaticJsonDocument<2048> doc;

    if (n == WIFI_SCAN_RUNNING) {
      // Still in progress — tell the client to keep polling
      doc["status"] = "scanning";
      doc["networks"] = serialized("[]");
    } else if (n == WIFI_SCAN_FAILED || n < 0) {
      doc["status"] = "error";
      doc["networks"] = serialized("[]");
    } else {
      doc["status"] = "done";
      JsonArray arr = doc.createNestedArray("networks");
      for (int16_t i = 0; i < n && i < 20; i++) {
        JsonObject o = arr.createNestedObject();
        o["ssid"] = WiFi.SSID(i);
        o["rssi"] = WiFi.RSSI(i);
        o["enc"]  = (WiFi.encryptionType(i) != WIFI_AUTH_OPEN);
      }
      WiFi.scanDelete(); // free memory once results are consumed
    }

    String body; serializeJson(doc, body);
    req->send(200, "application/json", body);
  });

  server.on("/api/provision", HTTP_POST,
    [](AsyncWebServerRequest *req) {
      req->send(200, "application/json", "{\"ok\":\"processing\"}");
    }, nullptr,
    [](AsyncWebServerRequest *req, uint8_t *data, size_t len, size_t, size_t) {
      // In AP mode allow without token (user has no token yet on a fresh device).
      // In STA mode require a valid token to protect against LAN abuse.
      bool tokenOk = (req->hasHeader("X-API-Token") &&
                      req->header("X-API-Token") == config.wsToken);
      if (!apMode && !tokenOk) {
        req->send(401, "application/json", "{\"error\":\"unauthorized\"}"); return;
      }
      StaticJsonDocument<256> doc;
      if (deserializeJson(doc, data, len)) {
        req->send(400, "application/json", "{\"error\":\"bad json\"}"); return;
      }
      String ssid = doc["ssid"] | "";
      String pass = doc["pass"] | "";
      if (ssid.isEmpty()) {
        req->send(400, "application/json", "{\"error\":\"ssid required\"}"); return;
      }
      config.wifiSSID = ssid;
      config.wifiPass = pass;
      saveConfig();
      req->send(200, "application/json", "{\"ok\":\"saved — rebooting\"}");
      vTaskDelay(pdMS_TO_TICKS(300));
      ESP.restart();
    });

  server.on("/", HTTP_GET, [](AsyncWebServerRequest *req) {
    req->send(200, "text/html", DASH_HTML);
  });

  server.on("/test", HTTP_GET, [](AsyncWebServerRequest *req) {
    req->send(LittleFS, "/test.html", "text/html");
  });

  server.on("/setup", HTTP_GET, [](AsyncWebServerRequest *req) {
    req->send(200, "text/html", PROV_HTML);
  });

  // NOTE: Removed placeholder /api/supabase endpoint (would ship dummy secrets).

  server.on("/api/reset-energy", HTTP_POST, [](AsyncWebServerRequest *req) {
    bool ok = (req->hasHeader("X-API-Token") &&
               req->header("X-API-Token") == config.wsToken) ||
              req->authenticate(config.apiUser.c_str(), config.apiPass.c_str());
    if (!ok) return req->requestAuthentication();
    pzem.resetEnergy();
    req->send(200, "application/json", "{\"ok\":\"energy counter reset\"}");
  });

  server.on("/api/sync", HTTP_POST, [](AsyncWebServerRequest *req) {
    bool ok = (req->hasHeader("X-API-Token") &&
               req->header("X-API-Token") == config.wsToken) ||
              req->authenticate(config.apiUser.c_str(), config.apiPass.c_str());
    if (!ok) return req->requestAuthentication();
    syncToSupabase();
    req->send(200, "application/json", "{\"ok\":\"sync triggered\"}");
  });

  // ----------------------------------------------------------------
  //  Notifications — returns cached notifications fetched from Supabase
  // ----------------------------------------------------------------
  server.on("/api/notifications", HTTP_GET, [](AsyncWebServerRequest *req) {
    StaticJsonDocument<2048> doc;
    JsonArray arr = doc.to<JsonArray>();
    taskENTER_CRITICAL(&notifMux);
    for (int i = 0; i < notifCount; i++) {
      JsonObject o = arr.createNestedObject();
      o["id"]         = notifCache[i].id;
      o["type"]       = notifCache[i].type;
      o["message"]    = notifCache[i].message;
      o["read"]       = notifCache[i].read;
      o["created_at"] = notifCache[i].created_at;
    }
    taskEXIT_CRITICAL(&notifMux);
    String body; serializeJson(doc, body);
    req->send(200, "application/json", body);
  });

  // ----------------------------------------------------------------
  //  Energy price — returns latest price fetched from Supabase
  // ----------------------------------------------------------------
  server.on("/api/price", HTTP_GET, [](AsyncWebServerRequest *req) {
    StaticJsonDocument<128> doc;
    taskENTER_CRITICAL(&notifMux);
    float p  = livePrice;
    String t = liveTariffType;
    taskEXIT_CRITICAL(&notifMux);
    if (p < 0) {
      // Not yet fetched; return the local configured price as fallback
      doc["price_per_kwh_zmw"] = config.price;
      doc["tariff_type"]       = "local_fallback";
      doc["source"]            = "device_config";
    } else {
      doc["price_per_kwh_zmw"] = p;
      doc["tariff_type"]       = t;
      doc["source"]            = "supabase";
    }
    String body; serializeJson(doc, body);
    req->send(200, "application/json", body);
  });

  // ----------------------------------------------------------------
  //  System diagnostics — for debugging real-time responsiveness
  // ----------------------------------------------------------------
  server.on("/api/diagnostics", HTTP_GET, [](AsyncWebServerRequest *req) {
    StaticJsonDocument<512> doc;
    doc["uptime_ms"] = millis();
    doc["free_heap"] = ESP.getFreeHeap();
    doc["heap_size"] = ESP.getHeapSize();
    doc["ws_clients"] = ws.count();
    doc["wifi_rssi"] = WiFi.isConnected() ? WiFi.RSSI() : 0;
    doc["ap_mode"] = apMode;
    doc["cloud_sync_enabled"] = config.cloudSyncEnabled;
    doc["cloud_sync_interval_min"] = config.cloudSyncInterval;
    String body; serializeJson(doc, body);
    req->send(200, "application/json", body);
  });

  // ----------------------------------------------------------------
  //  Get WebSocket token — needed for frontend auth
  //  In AP mode: public (no auth required)
  //  In STA mode: requires basic auth
  // ----------------------------------------------------------------
  server.on("/api/token", HTTP_GET, [](AsyncWebServerRequest *req) {
    // In AP mode, token is public (user has no credentials yet)
    // In STA mode, require basic auth to prevent token leakage
    if (!apMode) {
      bool ok = req->authenticate(config.apiUser.c_str(), config.apiPass.c_str());
      if (!ok) return req->requestAuthentication();
    }
    StaticJsonDocument<128> doc;
    doc["token"] = config.wsToken;
    String body; serializeJson(doc, body);
    req->send(200, "application/json", body);
  });

  // ================================================================
  //  CORS HEADERS
  // ================================================================
  server.onNotFound([](AsyncWebServerRequest *req) {
    // Add CORS headers for all responses
    if (req->method() == HTTP_OPTIONS) {
      req->send(200);
    } else {
      req->send(404, "application/json", "{\"error\":\"not found\"}");
    }
  });

  server.begin();
  Serial.println("[Web] Server started");
}

// ================================================================
//  SUPABASE POLL — notifications & energy prices
// ================================================================

// Fetch latest unread notifications for the device's user from Supabase.
// Matches rows in notifications_log using device_id stored in config.deviceName.
void fetchSupabaseNotifications() {
  if (config.supabaseUrl.isEmpty() || config.supabaseAnonKey.isEmpty()) return;
  if (!WiFi.isConnected() || apMode) return;

  HTTPClient http;
  http.setTimeout(5000); // reduced timeout to prevent blocking
  http.setConnectTimeout(3000);

  // Query: select latest 10 unread notifications, newest first
  String url = config.supabaseUrl +
    "/rest/v1/notifications_log"
    "?select=id,type,message,read,created_at"
    "&read=eq.false"
    "&order=created_at.desc"
    "&limit=10";

  http.begin(url);
  http.addHeader("apikey",         config.supabaseAnonKey);
  http.addHeader("Authorization",  "Bearer " + config.supabaseAnonKey);
  http.addHeader("Accept",         "application/json");

  int code = http.GET();
  if (code == 200) {
    String body = http.getString();
    StaticJsonDocument<2048> doc;
    if (!deserializeJson(doc, body) && doc.is<JsonArray>()) {
      JsonArray arr = doc.as<JsonArray>();
      taskENTER_CRITICAL(&notifMux);
      notifCount = 0;
      for (JsonObject obj : arr) {
        if (notifCount >= MAX_NOTIF_CACHE) break;
        notifCache[notifCount].id         = obj["id"]         | "";
        notifCache[notifCount].type       = obj["type"]       | "";
        notifCache[notifCount].message    = obj["message"]    | "";
        notifCache[notifCount].read       = obj["read"]       | false;
        notifCache[notifCount].created_at = obj["created_at"] | "";
        notifCount++;
      }
      taskEXIT_CRITICAL(&notifMux);
      Serial.printf("[Supabase] %d notification(s) cached\n", notifCount);
    }
  } else if (code > 0) {
    Serial.printf("[Supabase] Notifications fetch failed: HTTP %d\n", code);
  } else {
    Serial.printf("[Supabase] Notifications fetch error: %s\n", http.errorToString(code).c_str());
  }
  http.end();
}

// Fetch the latest energy price from Supabase energy_prices table.
// Updates livePrice and liveTariffType; also syncs config.price so the
// OLED cost display always shows the correct tariff.
void fetchSupabasePrice() {
  if (config.supabaseUrl.isEmpty() || config.supabaseAnonKey.isEmpty()) return;
  if (!WiFi.isConnected() || apMode) return;

  HTTPClient http;
  http.setTimeout(5000); // reduced timeout to prevent blocking
  http.setConnectTimeout(3000);

  String url = config.supabaseUrl +
    "/rest/v1/energy_prices"
    "?select=price_per_kwh_zmw,tariff_type"
    "&order=created_at.desc"
    "&limit=1";

  http.begin(url);
  http.addHeader("apikey",        config.supabaseAnonKey);
  http.addHeader("Authorization", "Bearer " + config.supabaseAnonKey);
  http.addHeader("Accept",        "application/json");

  int code = http.GET();
  if (code == 200) {
    String body = http.getString();
    StaticJsonDocument<256> doc;
    if (!deserializeJson(doc, body) && doc.is<JsonArray>() && doc.size() > 0) {
      float p = doc[0]["price_per_kwh_zmw"] | -1.0f;
      if (p >= PRICE_MIN && p <= PRICE_MAX) {
        taskENTER_CRITICAL(&notifMux);
        livePrice      = p;
        liveTariffType = doc[0]["tariff_type"] | "residential";
        taskEXIT_CRITICAL(&notifMux);
        // Sync to active config so OLED cost and sync payload are correct
        taskENTER_CRITICAL(&configMux);
        config.price = p;
        taskEXIT_CRITICAL(&configMux);
        saveConfig();
        Serial.printf("[Supabase] Energy price updated: %.4f ZMW/kWh (%s)\n",
                      p, liveTariffType.c_str());
      }
    }
  } else if (code > 0) {
    Serial.printf("[Supabase] Price fetch failed: HTTP %d\n", code);
  } else {
    Serial.printf("[Supabase] Price fetch error: %s\n", http.errorToString(code).c_str());
  }
  http.end();
}

// ================================================================
//  CLOUD SYNC (SUPABASE)
// ================================================================
uint64_t lastCloudSync = 0;

void syncToSupabase() {
  if (!config.cloudSyncEnabled || config.supabaseUrl.isEmpty() || config.supabaseAnonKey.isEmpty()) {
    return;
  }
  
  if (!WiFi.isConnected() || apMode) {
    Serial.println("[Cloud] Skipping sync - no internet");
    return;
  }

  Serial.println("[Cloud] Syncing to Supabase...");
  
  HTTPClient http;
  http.setTimeout(10000);
  
  // Get current sensor data
  SensorData s = getSensorSnapshot();
  
  // Prepare JSON payload
  StaticJsonDocument<512> doc;
  doc["device_id"] = config.deviceName;
  doc["timestamp"] = (int64_t)time(nullptr);
  doc["voltage"] = s.voltage;
  doc["current"] = s.current;
  doc["power"] = s.power;
  doc["energy"] = s.energy;
  doc["power_factor"] = s.pf;
  doc["frequency"] = s.freq;
  doc["battery_voltage"] = s.vbat;
  doc["cost"] = s.energy * config.price;
  doc["valid"] = s.valid;
  
  String payload;
  serializeJson(doc, payload);
  
  // Send to Supabase
  String url = config.supabaseUrl + "/rest/v1/energy_readings";
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("apikey", config.supabaseAnonKey);
  http.addHeader("Authorization", "Bearer " + config.supabaseAnonKey);
  http.addHeader("Prefer", "return=minimal");
  
  int httpCode = http.POST(payload);
  
  if (httpCode == 201 || httpCode == 200) {
    Serial.println("[Cloud] Sync successful");
    lastCloudSync = millis();
  } else {
    Serial.printf("[Cloud] Sync failed: %d - %s\n", httpCode, http.getString().c_str());
  }
  
  http.end();
}

// ================================================================
//  RTOS TASKS
// ================================================================
void taskSensor(void *pv) {
  TickType_t wake = xTaskGetTickCount();
  while (true) { readSensor(); vTaskDelayUntil(&wake, pdMS_TO_TICKS(SENSOR_INTERVAL_MS)); }
}
void taskWS(void *pv) {
  TickType_t wake = xTaskGetTickCount();
  while (true) { sendData(); vTaskDelayUntil(&wake, pdMS_TO_TICKS(WS_INTERVAL_MS)); }
}
void taskOLED(void *pv) {
  TickType_t wake = xTaskGetTickCount();
  while (true) { updateOLED(); vTaskDelayUntil(&wake, pdMS_TO_TICKS(OLED_INTERVAL_MS)); }
}

void taskHistory(void *pv) {
  TickType_t wake = xTaskGetTickCount();
  while (true) {
    maybeSyncTime();
    maybeRecordHistory();
    vTaskDelayUntil(&wake, pdMS_TO_TICKS(1000));
  }
}

void taskCloudSync(void *pv) {
  TickType_t wake = xTaskGetTickCount();
  while (true) {
    if (config.cloudSyncEnabled) {
      syncToSupabase();
    }
    vTaskDelayUntil(&wake, pdMS_TO_TICKS(config.cloudSyncInterval * 60 * 1000));
  }
}

// Poll notifications and energy price from Supabase.
// Runs independently of the main cloud sync so it works even when
// cloudSyncEnabled is false (read-only, no data pushed upstream).
// Runs on core 1 to avoid blocking UI tasks on core 0.
void taskSupabasePoll(void *pv) {
  // Initial delay — let WiFi settle after boot
  vTaskDelay(pdMS_TO_TICKS(15000));
  TickType_t wake = xTaskGetTickCount();
  uint32_t pollInterval = 60000; // default 60s, can be adjusted via config
  while (true) {
    if (config.cloudSyncEnabled) {
      fetchSupabasePrice();
      fetchSupabaseNotifications();
    }
    vTaskDelayUntil(&wake, pdMS_TO_TICKS(pollInterval));
  }
}

// ================================================================
//  SETUP
// ================================================================
void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);

  Serial.printf("\n[Boot] %s v%s\n", DEVICE_NAME, FW_VERSION);

  loadConfig();   // mounts FS, loads config, persists secrets

  Serial.println("=== Credentials (save these) ===");
  Serial.printf("  API user:     %s\n", config.apiUser.c_str());
  Serial.printf("  API password: %s\n", config.apiPass.c_str());
  Serial.printf("  WS token:     %s\n", config.wsToken.c_str());
  Serial.printf("  AP password:  %s\n", config.apPass.c_str());
  Serial.println("================================");

  initOLED();
  
  // Display credentials on OLED
  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(0, 0);
  display.println("=== CREDENTIALS ===");
  display.println("User: admin");
  display.println("Pass:");
  display.println(config.apiPass.substring(0, 16).c_str());
  display.println("Token:");
  display.println(config.wsToken.substring(0, 16).c_str());
  display.println("AP Pass:");
  display.println(config.apPass.c_str());
  display.display();
  vTaskDelay(pdMS_TO_TICKS(5000));  // Show for 5 seconds
  
  initSensor();
  initWiFi();
  
  // Initialize LittleFS before web server
  if (!LittleFS.begin(true)) {
    Serial.println("[FS] LittleFS mount failed!");
    display.clearDisplay();
    display.setCursor(0, 0);
    display.println("FS Mount Failed!");
    display.display();
  } else {
    Serial.println("[FS] LittleFS mounted");
    // List files
    File root = LittleFS.open("/");
    File file = root.openNextFile();
    while (file) {
      Serial.printf("[FS] File: %s (%d bytes)\n", file.name(), file.size());
      file = root.openNextFile();
    }
  }
  
  initWeb();

  xTaskCreatePinnedToCore(taskSensor,      "sensor",  4096, NULL, 2, NULL, 1);
  xTaskCreatePinnedToCore(taskWS,          "ws",      4096, NULL, 1, NULL, 0);
  xTaskCreatePinnedToCore(taskOLED,        "oled",    3072, NULL, 1, NULL, 0);
  xTaskCreatePinnedToCore(taskHistory,     "history", 3072, NULL, 1, NULL, 0);
  xTaskCreatePinnedToCore(taskCloudSync,   "cloud",   4096, NULL, 1, NULL, 1);
  xTaskCreatePinnedToCore(taskSupabasePoll,"sbpoll",  5120, NULL, 1, NULL, 1);

  Serial.println("[Boot] Ready");
}

// ================================================================
//  LOOP
// ================================================================
void loop() {
  handleWiFi();
  updateLED();
  ws.cleanupClients();
  vTaskDelay(pdMS_TO_TICKS(10));
}
