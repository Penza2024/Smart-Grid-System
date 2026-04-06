/*
 * ESP32 Heltec V4 - PZEM-004T Energy Monitor with LoRaWAN
 * 
 * Hardware:
 *   - ESP32 Heltec V4 (WiFi + LoRa SX1276/SX1278 + OLED)
 *   - PZEM-004T v3.0 (100A CT clamp energy sensor)
 *   - LoRaWAN Class A OTAA
 * 
 * Data Flow:
 *   PZEM-004T (UART2) → ESP32 → LoRaWAN Uplink → ChirpStack → Supabase
 * 
 * Payload: Cayenne LPP (compact binary, ~20 bytes)
 * Uplink Interval: 60 seconds (or adaptive on >5% change)
 * 
 * Author: Smart Grid System
 * Date: March 2026
 */

#include <Arduino.h>
#include <Wire.h>
#include <SPI.h>
#include <LoRaWan_APP.h>
#include <U8g2lib.h>

// ============================================================================
// CONFIGURATION
// ============================================================================

// LoRaWAN Credentials (from ChirpStack console)
#define LORAWAN_DEVEUI_HEX "0011223344556677"
#define LORAWAN_APPEUI_HEX "0000000000000000"
#define LORAWAN_APPKEY_HEX "00112233445566778899aabbccddeeff"

// LoRaWAN Region (EU868, US915, etc.)
#define LORAWAN_REGION LORAMAC_REGION_EU868

// Uplink interval (seconds)
#define UPLINK_INTERVAL 60

// Change threshold for adaptive uplink (5%)
#define CHANGE_THRESHOLD 0.05

// UART pins for PZEM-004T
#define PZEM_RX_PIN 16
#define PZEM_TX_PIN 17
#define PZEM_BAUD 9600

// OLED pins (I2C)
#define OLED_SDA 21
#define OLED_SCL 22

// Battery monitoring (optional)
#define BATTERY_PIN 35

// ============================================================================
// GLOBAL VARIABLES
// ============================================================================

// OLED display
U8G2_SSD1306_128X64_NONAME_F_HW_I2C u8g2(U8G2_R0, OLED_SCL, OLED_SDA, U8X8_PIN_NONE);

// PZEM-004T readings
struct {
  float voltage;
  float current;
  float power;
  float energy;
  float pf;
  float frequency;
  uint8_t battery;
} pzem_data = {0, 0, 0, 0, 0, 0, 100};

// Previous readings for change detection
struct {
  float voltage;
  float current;
  float power;
} prev_data = {0, 0, 0};

// LoRaWAN state
uint8_t appDataSize = 20;
uint8_t appData[50];
bool joined = false;
uint32_t last_uplink = 0;

// ============================================================================
// PZEM-004T COMMUNICATION
// ============================================================================

// PZEM-004T Modbus RTU command structure
uint8_t pzem_cmd[8] = {0x01, 0x03, 0x00, 0x00, 0x00, 0x0A, 0x44, 0x09};

// Calculate CRC16 for Modbus
uint16_t crc16(uint8_t *buf, uint8_t len) {
  uint16_t crc = 0xFFFF;
  for (uint8_t i = 0; i < len; i++) {
    crc ^= buf[i];
    for (uint8_t j = 0; j < 8; j++) {
      if (crc & 1) {
        crc = (crc >> 1) ^ 0xA001;
      } else {
        crc >>= 1;
      }
    }
  }
  return crc;
}

// Read PZEM-004T via Modbus RTU
bool read_pzem() {
  HardwareSerial pzem_serial(2);
  pzem_serial.begin(PZEM_BAUD, SERIAL_8N1, PZEM_RX_PIN, PZEM_TX_PIN);
  
  // Send command
  pzem_serial.write(pzem_cmd, 8);
  pzem_serial.flush();
  
  // Wait for response
  uint32_t timeout = millis() + 1000;
  uint8_t response[25] = {0};
  uint8_t idx = 0;
  
  while (millis() < timeout && idx < 25) {
    if (pzem_serial.available()) {
      response[idx++] = pzem_serial.read();
    }
  }
  
  pzem_serial.end();
  
  // Validate response
  if (idx < 25 || response[0] != 0x01 || response[1] != 0x03) {
    return false;
  }
  
  // Parse Modbus response (big-endian)
  uint16_t voltage_raw = (response[3] << 8) | response[4];
  uint16_t current_raw = (response[5] << 8) | response[6];
  uint16_t power_raw = (response[7] << 8) | response[8];
  uint16_t energy_raw = (response[9] << 8) | response[10];
  uint16_t pf_raw = (response[11] << 8) | response[12];
  uint16_t freq_raw = (response[13] << 8) | response[14];
  
  // Convert to actual values
  pzem_data.voltage = voltage_raw / 10.0;      // 0.1V resolution
  pzem_data.current = current_raw / 100.0;     // 0.01A resolution
  pzem_data.power = power_raw;                 // 1W resolution
  pzem_data.energy = energy_raw / 1000.0;      // 0.001kWh resolution
  pzem_data.pf = pf_raw / 100.0;               // 0.01 resolution
  pzem_data.frequency = freq_raw / 10.0;       // 0.1Hz resolution
  
  return true;
}

// ============================================================================
// CAYENNE LPP ENCODING
// ============================================================================

// Encode readings to Cayenne LPP format
uint8_t encode_cayenne_lpp(uint8_t *buffer) {
  uint8_t idx = 0;
  
  // Channel 1: Voltage (0x02 = analog input, 2 bytes, 0.01 scale)
  buffer[idx++] = 1;                                    // Channel
  buffer[idx++] = 0x02;                                 // Type: Analog Input
  int16_t voltage_int = (int16_t)(pzem_data.voltage * 100);
  buffer[idx++] = (voltage_int >> 8) & 0xFF;
  buffer[idx++] = voltage_int & 0xFF;
  
  // Channel 2: Current (0x02, 2 bytes, 0.01 scale)
  buffer[idx++] = 2;
  buffer[idx++] = 0x02;
  int16_t current_int = (int16_t)(pzem_data.current * 100);
  buffer[idx++] = (current_int >> 8) & 0xFF;
  buffer[idx++] = current_int & 0xFF;
  
  // Channel 3: Power (0x02, 2 bytes, 1 scale)
  buffer[idx++] = 3;
  buffer[idx++] = 0x02;
  int16_t power_int = (int16_t)pzem_data.power;
  buffer[idx++] = (power_int >> 8) & 0xFF;
  buffer[idx++] = power_int & 0xFF;
  
  // Channel 4: Energy (0x02, 2 bytes, 0.01 scale)
  buffer[idx++] = 4;
  buffer[idx++] = 0x02;
  int16_t energy_int = (int16_t)(pzem_data.energy * 100);
  buffer[idx++] = (energy_int >> 8) & 0xFF;
  buffer[idx++] = energy_int & 0xFF;
  
  // Channel 5: Power Factor (0x02, 2 bytes, 0.01 scale)
  buffer[idx++] = 5;
  buffer[idx++] = 0x02;
  int16_t pf_int = (int16_t)(pzem_data.pf * 100);
  buffer[idx++] = (pf_int >> 8) & 0xFF;
  buffer[idx++] = pf_int & 0xFF;
  
  // Channel 6: Frequency (0x02, 2 bytes, 0.1 scale)
  buffer[idx++] = 6;
  buffer[idx++] = 0x02;
  int16_t freq_int = (int16_t)(pzem_data.frequency * 10);
  buffer[idx++] = (freq_int >> 8) & 0xFF;
  buffer[idx++] = freq_int & 0xFF;
  
  // Channel 7: Battery (0x02, 2 bytes, 1 scale)
  buffer[idx++] = 7;
  buffer[idx++] = 0x02;
  int16_t battery_int = (int16_t)pzem_data.battery;
  buffer[idx++] = (battery_int >> 8) & 0xFF;
  buffer[idx++] = battery_int & 0xFF;
  
  return idx;  // Return payload size
}

// ============================================================================
// OLED DISPLAY
// ============================================================================

void display_init() {
  u8g2.begin();
  u8g2.setFont(u8g2_font_ncenB08_tr);
  u8g2.clearBuffer();
  u8g2.drawStr(0, 10, "Energy Monitor");
  u8g2.drawStr(0, 25, "Initializing...");
  u8g2.sendBuffer();
}

void display_readings() {
  u8g2.clearBuffer();
  u8g2.setFont(u8g2_font_ncenB08_tr);
  
  // Title
  u8g2.drawStr(0, 10, "PZEM-004T Readings");
  
  // Voltage
  char buf[32];
  snprintf(buf, sizeof(buf), "V: %.1f V", pzem_data.voltage);
  u8g2.drawStr(0, 25, buf);
  
  // Current
  snprintf(buf, sizeof(buf), "I: %.2f A", pzem_data.current);
  u8g2.drawStr(0, 35, buf);
  
  // Power
  snprintf(buf, sizeof(buf), "P: %.0f W", pzem_data.power);
  u8g2.drawStr(0, 45, buf);
  
  // Energy
  snprintf(buf, sizeof(buf), "E: %.3f kWh", pzem_data.energy);
  u8g2.drawStr(0, 55, buf);
  
  // LoRaWAN status
  snprintf(buf, sizeof(buf), "LoRa: %s", joined ? "OK" : "...");
  u8g2.drawStr(80, 55, buf);
  
  u8g2.sendBuffer();
}

void display_status(const char *msg) {
  u8g2.clearBuffer();
  u8g2.setFont(u8g2_font_ncenB08_tr);
  u8g2.drawStr(0, 30, msg);
  u8g2.sendBuffer();
}

// ============================================================================
// LORAWAN CALLBACKS
// ============================================================================

void lorawan_has_joined() {
  joined = true;
  display_status("LoRaWAN Joined!");
  Serial.println("LoRaWAN joined successfully");
}

void lorawan_join_failed() {
  Serial.println("LoRaWAN join failed, retrying...");
  display_status("Join Failed");
}

void lorawan_rx(uint8_t port, uint8_t *payload, uint16_t size) {
  Serial.printf("RX on port %d: ", port);
  for (uint16_t i = 0; i < size; i++) {
    Serial.printf("%02X ", payload[i]);
  }
  Serial.println();
}

void lorawan_tx_done() {
  Serial.println("LoRaWAN uplink sent");
  last_uplink = millis();
}

// ============================================================================
// SETUP
// ============================================================================

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  Serial.println("\n\n=== ESP32 Energy Monitor ===");
  Serial.println("Initializing...");
  
  // Initialize OLED
  display_init();
  delay(2000);
  
  // Initialize LoRaWAN
  Serial.println("Initializing LoRaWAN...");
  display_status("Init LoRaWAN");
  
  // Convert hex strings to bytes
  uint8_t devEui[8];
  uint8_t appEui[8];
  uint8_t appKey[16];
  
  // Parse DevEUI (example: "0011223344556677")
  sscanf(LORAWAN_DEVEUI_HEX, "%02hhx%02hhx%02hhx%02hhx%02hhx%02hhx%02hhx%02hhx",
         &devEui[0], &devEui[1], &devEui[2], &devEui[3],
         &devEui[4], &devEui[5], &devEui[6], &devEui[7]);
  
  // Parse AppEUI
  sscanf(LORAWAN_APPEUI_HEX, "%02hhx%02hhx%02hhx%02hhx%02hhx%02hhx%02hhx%02hhx",
         &appEui[0], &appEui[1], &appEui[2], &appEui[3],
         &appEui[4], &appEui[5], &appEui[6], &appEui[7]);
  
  // Parse AppKey
  sscanf(LORAWAN_APPKEY_HEX, 
         "%02hhx%02hhx%02hhx%02hhx%02hhx%02hhx%02hhx%02hhx"
         "%02hhx%02hhx%02hhx%02hhx%02hhx%02hhx%02hhx%02hhx",
         &appKey[0], &appKey[1], &appKey[2], &appKey[3],
         &appKey[4], &appKey[5], &appKey[6], &appKey[7],
         &appKey[8], &appKey[9], &appKey[10], &appKey[11],
         &appKey[12], &appKey[13], &appKey[14], &appKey[15]);
  
  // Initialize LoRaWAN
  LoRaWan.begin(LORAWAN_REGION);
  LoRaWan.setDevEui(devEui);
  LoRaWan.setAppEui(appEui);
  LoRaWan.setAppKey(appKey);
  LoRaWan.setDataRate(DR_0, LORAWAN_DWELL_TIME_400MS);
  LoRaWan.setPublicNetwork(true);
  LoRaWan.join();
  
  // Register callbacks
  LoRaWan.onJoinRequest(lorawan_has_joined);
  LoRaWan.onJoinFailed(lorawan_join_failed);
  LoRaWan.onReceiveData(lorawan_rx);
  LoRaWan.onTransmitData(lorawan_tx_done);
  
  Serial.println("Setup complete!");
  display_status("Ready");
  delay(2000);
}

// ============================================================================
// MAIN LOOP
// ============================================================================

void loop() {
  // Read PZEM-004T every 5 seconds
  static uint32_t last_pzem_read = 0;
  if (millis() - last_pzem_read > 5000) {
    if (read_pzem()) {
      Serial.printf("PZEM: V=%.1f V, I=%.2f A, P=%.0f W, E=%.3f kWh\n",
                    pzem_data.voltage, pzem_data.current, pzem_data.power, pzem_data.energy);
      display_readings();
    } else {
      Serial.println("PZEM read failed");
    }
    last_pzem_read = millis();
  }
  
  // Send LoRaWAN uplink every 60 seconds or on significant change
  if (millis() - last_uplink > UPLINK_INTERVAL * 1000) {
    // Check for significant change (>5%)
    bool changed = false;
    if (abs(pzem_data.voltage - prev_data.voltage) / prev_data.voltage > CHANGE_THRESHOLD) changed = true;
    if (abs(pzem_data.current - prev_data.current) / prev_data.current > CHANGE_THRESHOLD) changed = true;
    if (abs(pzem_data.power - prev_data.power) / prev_data.power > CHANGE_THRESHOLD) changed = true;
    
    if (joined && (changed || millis() - last_uplink > UPLINK_INTERVAL * 1000)) {
      // Encode payload
      appDataSize = encode_cayenne_lpp(appData);
      
      // Send uplink
      LoRaWan.sendData(appData, appDataSize, 10, true);  // Port 10, confirmed
      
      // Update previous values
      prev_data.voltage = pzem_data.voltage;
      prev_data.current = pzem_data.current;
      prev_data.power = pzem_data.power;
      
      Serial.printf("Uplink sent: %d bytes\n", appDataSize);
    }
  }
  
  // Process LoRaWAN events
  LoRaWan.process();
  
  delay(100);
}
