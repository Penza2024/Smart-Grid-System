/**
 * @file StorageManager.cpp
 * @brief Implementation of StorageManager class
 */

#include "StorageManager.h"

namespace {
static uint32_t crc32_ieee(const uint8_t* data, size_t len) {
    // IEEE 802.3 polynomial 0xEDB88320
    uint32_t crc = 0xFFFFFFFFu;
    for (size_t i = 0; i < len; i++) {
        crc ^= data[i];
        for (int b = 0; b < 8; b++) {
            uint32_t mask = -(crc & 1u);
            crc = (crc >> 1) ^ (0xEDB88320u & mask);
        }
    }
    return ~crc;
}

static bool ensureDir(const char* path) {
    if (LittleFS.exists(path)) return true;
    return LittleFS.mkdir(path);
}

static String formatHourlyPath(time_t ts) {
    // UTC-based filename: /history/hourly/YYYYMMDDHH.json
    struct tm t {};
    gmtime_r(&ts, &t);
    char buf[48];
    snprintf(buf, sizeof(buf), "/history/hourly/%04d%02d%02d%02d.json",
             t.tm_year + 1900, t.tm_mon + 1, t.tm_mday, t.tm_hour);
    return String(buf);
}

static String formatDailyPath(time_t ts) {
    // UTC-based filename: /history/daily/YYYYMMDD.json
    struct tm t {};
    gmtime_r(&ts, &t);
    char buf[48];
    snprintf(buf, sizeof(buf), "/history/daily/%04d%02d%02d.json",
             t.tm_year + 1900, t.tm_mon + 1, t.tm_mday);
    return String(buf);
}
} // namespace

bool StorageManager::init() {
    // Attempt to mount LittleFS
    // The 'true' parameter enables formatting on mount failure
    if (!LittleFS.begin(true)) {
        Serial.println("[StorageManager] Failed to mount LittleFS");
        fs_ready = false;
        return false;
    }
    
    fs_ready = true;
    Serial.println("[StorageManager] LittleFS mounted successfully");
    
    // Log filesystem information
    uint32_t total = LittleFS.totalBytes();
    uint32_t used = LittleFS.usedBytes();
    uint32_t free = total - used;
    
    Serial.printf("[StorageManager] Total: %u bytes, Used: %u bytes, Free: %u bytes\n", 
                  total, used, free);
    
    return true;
}

bool StorageManager::validateConfig(const Config& config) {
    // Validate energy monitoring parameters
    if (config.price < 0.001f || config.price > 10.0f) {
        Serial.println("[StorageManager] Invalid price: must be 0.001 - 10.0");
        return false;
    }
    
    if (config.maxPower < 100.0f || config.maxPower > 22000.0f) {
        Serial.println("[StorageManager] Invalid maxPower: must be 100 - 22000");
        return false;
    }
    
    if (config.pulsesPerKwh < 100 || config.pulsesPerKwh > 10000) {
        Serial.println("[StorageManager] Invalid pulsesPerKwh: must be 100 - 10000");
        return false;
    }
    
    // Validate network configuration
    if (config.wifiSSID.length() > 32) {
        Serial.println("[StorageManager] Invalid wifiSSID: max 32 characters");
        return false;
    }
    
    if (config.wifiPass.length() > 64) {
        Serial.println("[StorageManager] Invalid wifiPass: max 64 characters");
        return false;
    }
    
    if (config.apPass.length() < 8) {
        Serial.println("[StorageManager] Invalid apPass: min 8 characters");
        return false;
    }
    
    // Validate LoRa configuration
    if (config.loraSF < 7 || config.loraSF > 12) {
        Serial.println("[StorageManager] Invalid loraSF: must be 7-12");
        return false;
    }
    
    if (config.loraBW != 125000 && config.loraBW != 250000 && config.loraBW != 500000) {
        Serial.println("[StorageManager] Invalid loraBW: must be 125000, 250000, or 500000");
        return false;
    }
    
    if (config.loraCR < 5 || config.loraCR > 8) {
        Serial.println("[StorageManager] Invalid loraCR: must be 5-8");
        return false;
    }
    
    if (config.loraTxPower < 2 || config.loraTxPower > 20) {
        Serial.println("[StorageManager] Invalid loraTxPower: must be 2-20");
        return false;
    }
    
    // Validate notification parameters
    if (config.peakHourStart > 23) {
        Serial.println("[StorageManager] Invalid peakHourStart: must be 0-23");
        return false;
    }
    
    if (config.peakHourEnd > 23) {
        Serial.println("[StorageManager] Invalid peakHourEnd: must be 0-23");
        return false;
    }
    
    // Validate device information
    if (config.deviceName.length() > 32) {
        Serial.println("[StorageManager] Invalid deviceName: max 32 characters");
        return false;
    }
    
    return true;
}

void StorageManager::serializeConfig(const Config& config, StaticJsonDocument<2048>& doc) {
    // Energy monitoring
    doc["price"] = config.price;
    doc["maxPower"] = config.maxPower;
    doc["pulsesPerKwh"] = config.pulsesPerKwh;
    
    // Network configuration
    doc["wifiSSID"] = config.wifiSSID;
    doc["wifiPass"] = config.wifiPass;
    doc["apPass"] = config.apPass;
    
    // Security
    doc["apiUser"] = config.apiUser;
    doc["apiPass"] = config.apiPass;
    doc["wsToken"] = config.wsToken;
    
    // LoRa configuration
    doc["loraFreq"] = config.loraFreq;
    doc["loraSF"] = config.loraSF;
    doc["loraBW"] = config.loraBW;
    doc["loraCR"] = config.loraCR;
    doc["loraTxPower"] = config.loraTxPower;
    doc["loraAckEnabled"] = config.loraAckEnabled;
    
    // Notifications
    doc["maxHourlyCost"] = config.maxHourlyCost;
    doc["peakHourStart"] = config.peakHourStart;
    doc["peakHourEnd"] = config.peakHourEnd;
    
    // Price API
    doc["priceApiUrl"] = config.priceApiUrl;
    
    // Device information
    doc["deviceName"] = config.deviceName;
    
    // Convert deviceId byte array to hex string
    char deviceIdHex[17];
    for (int i = 0; i < 8; i++) {
        sprintf(&deviceIdHex[i * 2], "%02X", config.deviceId[i]);
    }
    deviceIdHex[16] = '\0';
    doc["deviceId"] = deviceIdHex;
    
    // Cloud sync (Supabase)
    doc["supabaseUrl"] = config.supabaseUrl;
    doc["supabaseAnonKey"] = config.supabaseAnonKey;
    doc["cloudSyncEnabled"] = config.cloudSyncEnabled;
    doc["cloudSyncInterval"] = config.cloudSyncInterval;
}

void StorageManager::deserializeConfig(const StaticJsonDocument<2048>& doc, Config& config) {
    // Energy monitoring with defaults
    config.price = doc["price"] | 0.15f;
    config.maxPower = doc["maxPower"] | 2200.0f;
    config.pulsesPerKwh = doc["pulsesPerKwh"] | 1000;
    
    // Network configuration with defaults
    config.wifiSSID = doc["wifiSSID"] | "";
    config.wifiPass = doc["wifiPass"] | "";
    config.apPass = doc["apPass"] | "12345678";
    
    // Security with defaults
    config.apiUser = doc["apiUser"] | "admin";
    config.apiPass = doc["apiPass"] | "";
    config.wsToken = doc["wsToken"] | "";
    
    // LoRa configuration with defaults
    config.loraFreq = doc["loraFreq"] | 915.0f;
    config.loraSF = doc["loraSF"] | 9;
    config.loraBW = doc["loraBW"] | 125000;
    config.loraCR = doc["loraCR"] | 5;
    config.loraTxPower = doc["loraTxPower"] | 14;
    config.loraAckEnabled = doc["loraAckEnabled"] | false;
    
    // Notifications with defaults
    config.maxHourlyCost = doc["maxHourlyCost"] | 0.50f;
    config.peakHourStart = doc["peakHourStart"] | 16;
    config.peakHourEnd = doc["peakHourEnd"] | 21;
    
    // Price API with default
    config.priceApiUrl = doc["priceApiUrl"] | "";
    
    // Device information with defaults
    config.deviceName = doc["deviceName"] | "EnergyMonitor";
    
    // Parse deviceId hex string to byte array
    const char* deviceIdHex = doc["deviceId"] | "0000000000000000";
    for (int i = 0; i < 8; i++) {
        char byteStr[3] = {deviceIdHex[i * 2], deviceIdHex[i * 2 + 1], '\0'};
        config.deviceId[i] = (uint8_t)strtol(byteStr, NULL, 16);
    }
    
    // Cloud sync (Supabase) with defaults
    config.supabaseUrl = doc["supabaseUrl"] | "";
    config.supabaseAnonKey = doc["supabaseAnonKey"] | "";
    config.cloudSyncEnabled = doc["cloudSyncEnabled"] | false;
    config.cloudSyncInterval = doc["cloudSyncInterval"] | 15;
}

bool StorageManager::loadConfig(Config& config) {
    if (!fs_ready) {
        Serial.println("[StorageManager] Filesystem not ready");
        return false;
    }
    
    // Open config file
    File file = LittleFS.open("/config.json", "r");
    if (!file) {
        Serial.println("[StorageManager] Config file not found, using defaults");
        return false;
    }
    
    // Allocate JSON document (2048 bytes for config)
    StaticJsonDocument<2048> doc;
    
    // Parse JSON
    DeserializationError error = deserializeJson(doc, file);
    file.close();
    
    if (error) {
        Serial.printf("[StorageManager] Failed to parse config: %s\n", error.c_str());
        return false;
    }
    
    // Deserialize to Config struct
    deserializeConfig(doc, config);
    
    // Validate configuration
    if (!validateConfig(config)) {
        Serial.println("[StorageManager] Config validation failed");
        return false;
    }
    
    Serial.println("[StorageManager] Config loaded successfully");
    return true;
}

bool StorageManager::saveConfig(const Config& config) {
    if (!fs_ready) {
        Serial.println("[StorageManager] Filesystem not ready");
        return false;
    }
    
    // Validate configuration before saving
    if (!validateConfig(config)) {
        Serial.println("[StorageManager] Config validation failed, not saving");
        return false;
    }
    
    // Allocate JSON document (2048 bytes for config)
    StaticJsonDocument<2048> doc;
    
    // Serialize Config to JSON
    serializeConfig(config, doc);
    
    // Serialize to string with indentation for readability
    String jsonString;
    serializeJsonPretty(doc, jsonString);
    
    // Write atomically to prevent corruption
    bool success = writeAtomic("/config.json", jsonString.c_str(), jsonString.length());
    
    if (success) {
        Serial.println("[StorageManager] Config saved successfully");
    } else {
        Serial.println("[StorageManager] Failed to save config");
    }
    
    return success;
}

bool StorageManager::writeAtomic(const char* path, const char* data, size_t len) {
    // Create temporary file path
    String tempPath = String(path) + ".tmp";
    
    // Step 1: Write to temporary file
    File file = LittleFS.open(tempPath.c_str(), "w");
    if (!file) {
        Serial.printf("[StorageManager] Failed to open temp file: %s\n", tempPath.c_str());
        return false;
    }
    
    size_t written = file.write((const uint8_t*)data, len);
    
    if (written != len) {
        file.close();
        Serial.printf("[StorageManager] Write size mismatch: %d != %d\n", written, len);
        LittleFS.remove(tempPath.c_str());
        return false;
    }
    
    // Step 2: Sync to ensure data is on flash before rename
    // This is critical for data integrity on power loss
    file.flush();
    file.close();
    
    // Step 3: Rename temporary file to target path (atomic operation)
    // Remove old file if it exists
    if (LittleFS.exists(path)) {
        if (!LittleFS.remove(path)) {
            Serial.printf("[StorageManager] Failed to remove old file: %s\n", path);
            LittleFS.remove(tempPath.c_str());
            return false;
        }
    }
    
    // Perform atomic rename
    if (!LittleFS.rename(tempPath.c_str(), path)) {
        Serial.printf("[StorageManager] Failed to rename %s to %s\n", tempPath.c_str(), path);
        LittleFS.remove(tempPath.c_str());
        return false;
    }
    
    return true;
}

bool StorageManager::loadEnergyAccumulator(float& energy_kwh) {
    if (!fs_ready) return false;
    if (!LittleFS.exists("/energy.dat")) {
        energy_kwh = 0.0f;
        return true;
    }

    File f = LittleFS.open("/energy.dat", "r");
    if (!f) return false;

    struct Payload {
        float value;
        uint32_t crc;
    } p{};

    if (f.readBytes((char*)&p, sizeof(p)) != sizeof(p)) {
        f.close();
        energy_kwh = 0.0f;
        return false;
    }
    f.close();

    uint32_t calc = crc32_ieee((const uint8_t*)&p.value, sizeof(p.value));
    if (calc != p.crc || isnan(p.value) || isinf(p.value) || p.value < 0.0f) {
        Serial.println("[StorageManager] Energy accumulator corrupted, resetting");
        energy_kwh = 0.0f;
        return false;
    }

    energy_kwh = p.value;
    return true;
}

bool StorageManager::saveEnergyAccumulator(float energy_kwh) {
    if (!fs_ready) return false;
    if (isnan(energy_kwh) || isinf(energy_kwh) || energy_kwh < 0.0f) return false;

    struct Payload {
        float value;
        uint32_t crc;
    } p{};
    p.value = energy_kwh;
    p.crc = crc32_ieee((const uint8_t*)&p.value, sizeof(p.value));

    return writeAtomic("/energy.dat", (const char*)&p, sizeof(p));
}

bool StorageManager::appendHistoricalRecord(const HistoricalRecord& record) {
    if (!fs_ready) return false;
    if (record.timestamp <= 0) return false;

    // Store record into BOTH hourly and daily buckets based on timestamp.
    // Callers can use whichever endpoint they need; the payload schema is the same.
    ensureDir("/history");
    ensureDir("/history/hourly");
    ensureDir("/history/daily");

    StaticJsonDocument<256> doc;
    doc["timestamp"] = (int64_t)record.timestamp;
    doc["energy_kwh"] = record.energy_kwh;
    doc["cost"] = record.cost;

    String json;
    serializeJson(doc, json);

    // Hourly: overwrite the hour file with the latest for that bucket
    String hp = formatHourlyPath(record.timestamp);
    if (!writeAtomic(hp.c_str(), json.c_str(), json.length())) return false;

    // Daily: overwrite the day file with latest for that bucket
    String dp = formatDailyPath(record.timestamp);
    if (!writeAtomic(dp.c_str(), json.c_str(), json.length())) return false;

    return true;
}

bool StorageManager::loadHistoricalRecords(std::vector<HistoricalRecord>& records, 
                                            time_t start, time_t end) {
    if (!fs_ready) return false;
    records.clear();
    if (end <= start) return true;

    // Default: read hourly directory and filter by timestamp (works for daily too,
    // but callers should prefer separate endpoints; we keep this generic).
    if (!LittleFS.exists("/history/hourly")) return true;

    File dir = LittleFS.open("/history/hourly", "r");
    if (!dir) return false;

    File f = dir.openNextFile();
    while (f) {
        if (!f.isDirectory()) {
            StaticJsonDocument<256> doc;
            DeserializationError err = deserializeJson(doc, f);
            if (!err) {
                HistoricalRecord r{};
                r.timestamp = (time_t)((int64_t)doc["timestamp"] | 0);
                r.energy_kwh = (float)(doc["energy_kwh"] | 0.0f);
                r.cost = (float)(doc["cost"] | 0.0f);
                if (r.timestamp >= start && r.timestamp <= end) {
                    records.push_back(r);
                }
            }
        }
        f = dir.openNextFile();
    }

    // Sort ascending by timestamp
    std::sort(records.begin(), records.end(),
              [](const HistoricalRecord& a, const HistoricalRecord& b) { return a.timestamp < b.timestamp; });
    return true;
}

uint32_t StorageManager::getAvailableSpace() {
    if (!fs_ready) {
        return 0;
    }
    return LittleFS.totalBytes() - LittleFS.usedBytes();
}
