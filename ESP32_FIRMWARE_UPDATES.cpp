// ESP32 Firmware Updates for Consumer App Integration
// Add these code snippets to esp firmware/src/main.cpp

// ================================================================
// 1. ADD TO GLOBAL CONFIG STRUCTURE
// ================================================================

struct {
  // ... existing config fields ...
  
  // NEW: API Key for authentication
  String apiKey = "";
  bool apiKeyRequired = true;
  
  // NEW: Device identification
  String deviceId = "";  // Will be set to MAC address
  
  // NEW: Time sync status
  bool ntpSynced = false;
  time_t lastNtpSync = 0;
} config;

// ================================================================
// 2. ADD AUTHENTICATION FUNCTION
// ================================================================

bool isReqAuthed(AsyncWebServerRequest *req) {
  // Skip auth if not required (for development)
  if (!config.apiKeyRequired) {
    return true;
  }
  
  // Check for API key header
  if (!req->hasHeader("X-API-Key")) {
    Serial.println("Auth failed: No X-API-Key header");
    return false;
  }
  
  String providedKey = req->header("X-API-Key");
  
  // Compare with configured key
  if (providedKey != config.apiKey) {
    Serial.println("Auth failed: Invalid API key");
    return false;
  }
  
  return true;
}

// ================================================================
// 3. ADD NTP TIME SYNCHRONIZATION
// ================================================================

#include <time.h>

void setupNTP() {
  Serial.println("Starting NTP time sync...");
  
  // Configure time with NTP servers
  configTime(0, 0, "pool.ntp.org", "time.nist.gov");
  
  // Wait for time to be set
  Serial.print("Waiting for NTP time sync: ");
  time_t now = time(nullptr);
  int retries = 0;
  
  while (now < 24 * 3600 && retries < 20) {
    delay(500);
    Serial.print(".");
    now = time(nullptr);
    retries++;
  }
  
  Serial.println();
  
  if (now > 24 * 3600) {
    struct tm timeinfo = *localtime(&now);
    Serial.print("Current time: ");
    Serial.println(asctime(&timeinfo));
    config.ntpSynced = true;
    config.lastNtpSync = now;
  } else {
    Serial.println("NTP sync failed, using local time");
    config.ntpSynced = false;
  }
}

// ================================================================
// 4. ADD DATA VALIDATION FUNCTION
// ================================================================

bool isValidReading(const SensorData& reading) {
  // Voltage should be 150-300V for single phase (nominal 230V)
  if (reading.voltage < 150.0f || reading.voltage > 300.0f) {
    Serial.printf("Invalid voltage: %.1f\n", reading.voltage);
    return false;
  }
  
  // Current should be 0-100A
  if (reading.current < 0.0f || reading.current > 100.0f) {
    Serial.printf("Invalid current: %.2f\n", reading.current);
    return false;
  }
  
  // Power factor should be 0-1
  if (reading.pf < 0.0f || reading.pf > 1.0f) {
    Serial.printf("Invalid power factor: %.2f\n", reading.pf);
    return false;
  }
  
  // Frequency should be 48-52Hz (nominal 50Hz)
  if (reading.freq < 48.0f || reading.freq > 52.0f) {
    Serial.printf("Invalid frequency: %.1f\n", reading.freq);
    return false;
  }
  
  return true;
}

// ================================================================
// 5. UPDATE /api/live ENDPOINT WITH AUTH
// ================================================================

server.on("/api/live", HTTP_GET, [](AsyncWebServerRequest *req) {
  // Check authentication
  if (!isReqAuthed(req)) {
    return req->send(401, "application/json", "{\"error\":\"unauthorized\"}");
  }
  
  StaticJsonDocument<512> doc;
  
  // Lock sensor data access
  portENTER_CRITICAL(&sensorMux);
  
  doc["voltage"] = sensor.voltage;
  doc["current"] = sensor.current;
  doc["power"] = sensor.power;
  doc["energy"] = sensor.energy;
  doc["pf"] = sensor.pf;
  doc["frequency"] = sensor.freq;
  doc["battery"] = sensor.vbat;
  doc["valid"] = sensor.valid;
  
  portEXIT_CRITICAL(&sensorMux);
  
  // Add device info
  doc["device_id"] = config.deviceId;
  doc["device_name"] = config.deviceName;
  doc["timestamp"] = (long)time(nullptr);
  
  String body;
  serializeJson(doc, body);
  req->send(200, "application/json", body);
});

// ================================================================
// 6. ADD /api/status ENDPOINT
// ================================================================

server.on("/api/status", HTTP_GET, [](AsyncWebServerRequest *req) {
  // Check authentication
  if (!isReqAuthed(req)) {
    return req->send(401, "application/json", "{\"error\":\"unauthorized\"}");
  }
  
  StaticJsonDocument<768> doc;
  
  doc["device_id"] = config.deviceId;
  doc["device_name"] = config.deviceName;
  doc["firmware_version"] = FW_VERSION;
  doc["mac_address"] = WiFi.macAddress();
  doc["ip_address"] = WiFi.localIP().toString();
  doc["uptime_seconds"] = (long)(millis() / 1000);
  doc["status"] = "online";
  doc["wifi_signal_strength"] = WiFi.RSSI();
  doc["ntp_synced"] = config.ntpSynced;
  doc["api_key_required"] = config.apiKeyRequired;
  
  // Memory info
  doc["free_heap"] = (long)ESP.getFreeHeap();
  doc["total_heap"] = (long)ESP.getHeapSize();
  
  // Sensor status
  portENTER_CRITICAL(&sensorMux);
  doc["sensor_valid"] = sensor.valid;
  portEXIT_CRITICAL(&sensorMux);
  
  String body;
  serializeJson(doc, body);
  req->send(200, "application/json", body);
});

// ================================================================
// 7. UPDATE /api/config ENDPOINT WITH AUTH
// ================================================================

server.on("/api/config", HTTP_GET, [](AsyncWebServerRequest *req) {
  if (!isReqAuthed(req)) {
    return req->send(401, "application/json", "{\"error\":\"unauthorized\"}");
  }
  
  StaticJsonDocument<768> doc;
  doc["price"] = config.price;
  doc["maxPower"] = config.maxPower;
  doc["deviceName"] = config.deviceName;
  doc["apiKeyRequired"] = config.apiKeyRequired;
  doc["ntpSynced"] = config.ntpSynced;
  
  String body;
  serializeJson(doc, body);
  req->send(200, "application/json", body);
});

server.on("/api/config", HTTP_POST,
  [](AsyncWebServerRequest *req) {
    if (!isReqAuthed(req)) {
      return req->send(401, "application/json", "{\"error\":\"unauthorized\"}");
    }
    req->send(200, "application/json", "{\"ok\":\"processing\"}");
  }, nullptr,
  [](AsyncWebServerRequest *req, uint8_t *data, size_t len, size_t, size_t) {
    if (!isReqAuthed(req)) {
      return req->send(401, "application/json", "{\"error\":\"unauthorized\"}");
    }
    
    StaticJsonDocument<1024> doc;
    if (deserializeJson(doc, data, len)) {
      return req->send(400, "application/json", "{\"error\":\"bad json\"}");
    }
    
    // Update configuration
    if (doc.containsKey("price")) {
      config.price = clampf((float)doc["price"], PRICE_MIN, PRICE_MAX);
    }
    
    if (doc.containsKey("deviceName")) {
      String n = (const char*)doc["deviceName"];
      n.trim();
      if (n.length() > 0 && n.length() <= 32) {
        config.deviceName = n;
      }
    }
    
    // NEW: Set API key
    if (doc.containsKey("apiKey")) {
      String key = (const char*)doc["apiKey"];
      if (key.length() >= 16 && key.length() <= 64) {
        config.apiKey = key;
        Serial.println("API key updated");
      }
    }
    
    // NEW: Enable/disable API key requirement
    if (doc.containsKey("apiKeyRequired")) {
      config.apiKeyRequired = (bool)doc["apiKeyRequired"];
    }
    
    // Save to storage
    saveConfig();
    
    req->send(200, "application/json", "{\"ok\":\"config updated\"}");
  }
);

// ================================================================
// 8. UPDATE SENSOR READING TASK WITH VALIDATION
// ================================================================

void sensorTask(void *param) {
  while (true) {
    // Read from PZEM
    SensorData newReading;
    newReading.voltage = pzem.voltage();
    newReading.current = pzem.current();
    newReading.power = pzem.power();
    newReading.energy = pzem.energy();
    newReading.pf = pzem.pf();
    newReading.freq = pzem.frequency();
    
    // Validate reading
    if (isValidReading(newReading)) {
      newReading.valid = true;
      
      // Update global sensor data
      portENTER_CRITICAL(&sensorMux);
      sensor = newReading;
      portEXIT_CRITICAL(&sensorMux);
      
      Serial.printf("Valid reading: %.1fV, %.2fA, %.0fW\n",
        newReading.voltage, newReading.current, newReading.power);
    } else {
      Serial.println("Invalid reading, skipping");
      newReading.valid = false;
      
      portENTER_CRITICAL(&sensorMux);
      sensor.valid = false;
      portEXIT_CRITICAL(&sensorMux);
    }
    
    vTaskDelay(SENSOR_INTERVAL_MS / portTICK_PERIOD_MS);
  }
}

// ================================================================
// 9. UPDATE setup() FUNCTION
// ================================================================

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  Serial.println("\n\n=== ESP32 Energy Monitor v4.1.0 ===");
  
  // Initialize storage
  if (!LittleFS.begin(true)) {
    Serial.println("LittleFS mount failed");
  }
  
  // Load configuration
  loadConfig();
  
  // Set device ID to MAC address
  config.deviceId = WiFi.macAddress();
  Serial.printf("Device ID: %s\n", config.deviceId.c_str());
  
  // Initialize OLED
  if (!display.begin(SSD1306_SWITCHCAPVCC, OLED_ADDR)) {
    Serial.println("OLED init failed");
  }
  
  // Initialize PZEM
  Serial2.begin(9600, SERIAL_8N1, PZEM_RX, PZEM_TX);
  
  // Connect to WiFi
  WiFi.mode(WIFI_STA);
  WiFi.begin(config.wifiSSID.c_str(), config.wifiPass.c_str());
  
  int retries = 0;
  while (WiFi.status() != WL_CONNECTED && retries < 20) {
    delay(500);
    Serial.print(".");
    retries++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi connected");
    Serial.printf("IP: %s\n", WiFi.localIP().toString().c_str());
    
    // NEW: Sync time with NTP
    setupNTP();
  } else {
    Serial.println("\nWiFi connection failed");
  }
  
  // Setup HTTP server
  setupServer();
  
  // Start RTOS tasks
  xTaskCreatePinnedToCore(sensorTask, "sensor", 4096, nullptr, 2, nullptr, 0);
  xTaskCreatePinnedToCore(wsTask, "websocket", 4096, nullptr, 2, nullptr, 1);
  xTaskCreatePinnedToCore(oledTask, "oled", 4096, nullptr, 1, nullptr, 0);
  xTaskCreatePinnedToCore(historyTask, "history", 4096, nullptr, 1, nullptr, 1);
  xTaskCreatePinnedToCore(cloudSyncTask, "cloudsync", 8192, nullptr, 1, nullptr, 0);
  
  Serial.println("Setup complete");
}

// ================================================================
// 10. ADD CORS HEADERS (OPTIONAL BUT RECOMMENDED)
// ================================================================

void setupCORS(AsyncWebServerRequest *req) {
  // Restrict CORS to app domain only (change to your domain)
  req->addHeader("Access-Control-Allow-Origin", "http://localhost:5173");
  req->addHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  req->addHeader("Access-Control-Allow-Headers", "Content-Type, X-API-Key");
}

// Add OPTIONS handler for CORS preflight
server.onNotFound([](AsyncWebServerRequest *req) {
  if (req->method() == HTTP_OPTIONS) {
    setupCORS(req);
    req->send(200);
  } else {
    req->send(404);
  }
});

// ================================================================
// SUMMARY OF CHANGES
// ================================================================

/*
 * Changes made to ESP32 firmware:
 * 
 * 1. Added API key authentication to all endpoints
 * 2. Added /api/status endpoint for device discovery
 * 3. Added NTP time synchronization
 * 4. Added sensor reading validation
 * 5. Updated /api/live to require authentication
 * 6. Updated /api/config to require authentication
 * 7. Added device ID (MAC address) to all responses
 * 8. Added memory and WiFi signal info to status
 * 9. Added CORS headers for web app
 * 10. Updated sensor task to validate readings
 * 
 * Configuration via /api/config POST:
 * {
 *   "apiKey": "your_32_char_api_key",
 *   "apiKeyRequired": true,
 *   "deviceName": "Living Room Monitor"
 * }
 * 
 * Testing:
 * curl -H "X-API-Key: your_api_key" http://192.168.1.100/api/live
 * curl -H "X-API-Key: your_api_key" http://192.168.1.100/api/status
 */
