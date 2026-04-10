/**
 * @file test_storage_atomic.cpp
 * @brief Unit tests for StorageManager atomic write operations
 */

#include <unity.h>
#include "../src/StorageManager.h"
#include <LittleFS.h>

StorageManager storage;

void setUp(void) {
    // Initialize LittleFS for each test
    LittleFS.begin(true);
    storage.init();
}

void tearDown(void) {
    // Clean up after each test
    LittleFS.end();
}

/**
 * Test that atomic write creates the target file
 */
void test_atomic_write_creates_file(void) {
    const char* testPath = "/test_atomic.txt";
    const char* testData = "Hello, atomic world!";
    
    // Remove file if it exists
    if (LittleFS.exists(testPath)) {
        LittleFS.remove(testPath);
    }
    
    // Perform atomic write via saveConfig (which uses writeAtomic internally)
    Config config;
    config.price = 0.15f;
    config.maxPower = 2200.0f;
    config.pulsesPerKwh = 1000;
    config.wifiSSID = "TestNetwork";
    config.wifiPass = "password123";
    config.apPass = "12345678";
    config.apiUser = "admin";
    config.apiPass = "testpass";
    config.wsToken = "testtoken123456789012345678901";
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
    config.deviceName = "TestDevice";
    for (int i = 0; i < 8; i++) {
        config.deviceId[i] = i;
    }
    
    bool success = storage.saveConfig(config);
    TEST_ASSERT_TRUE(success);
    
    // Verify file exists
    TEST_ASSERT_TRUE(LittleFS.exists("/config.json"));
    
    // Verify temp file was cleaned up
    TEST_ASSERT_FALSE(LittleFS.exists("/config.json.tmp"));
}

/**
 * Test that atomic write preserves data integrity
 */
void test_atomic_write_data_integrity(void) {
    Config originalConfig;
    originalConfig.price = 0.25f;
    originalConfig.maxPower = 3000.0f;
    originalConfig.pulsesPerKwh = 2000;
    originalConfig.wifiSSID = "IntegrityTest";
    originalConfig.wifiPass = "secure_password";
    originalConfig.apPass = "ap_password_123";
    originalConfig.apiUser = "testuser";
    originalConfig.apiPass = "testpass123";
    originalConfig.wsToken = "token_abcdefghijklmnopqrstuvwxyz";
    originalConfig.loraFreq = 868.0f;
    originalConfig.loraSF = 10;
    originalConfig.loraBW = 250000;
    originalConfig.loraCR = 6;
    originalConfig.loraTxPower = 17;
    originalConfig.loraAckEnabled = true;
    originalConfig.maxHourlyCost = 0.75f;
    originalConfig.peakHourStart = 18;
    originalConfig.peakHourEnd = 22;
    originalConfig.priceApiUrl = "https://api.test.com/price";
    originalConfig.deviceName = "IntegrityDevice";
    for (int i = 0; i < 8; i++) {
        originalConfig.deviceId[i] = 255 - i;
    }
    
    // Save config
    bool saveSuccess = storage.saveConfig(originalConfig);
    TEST_ASSERT_TRUE(saveSuccess);
    
    // Load config back
    Config loadedConfig;
    bool loadSuccess = storage.loadConfig(loadedConfig);
    TEST_ASSERT_TRUE(loadSuccess);
    
    // Verify all fields match
    TEST_ASSERT_FLOAT_WITHIN(0.001f, originalConfig.price, loadedConfig.price);
    TEST_ASSERT_FLOAT_WITHIN(0.1f, originalConfig.maxPower, loadedConfig.maxPower);
    TEST_ASSERT_EQUAL_UINT32(originalConfig.pulsesPerKwh, loadedConfig.pulsesPerKwh);
    TEST_ASSERT_EQUAL_STRING(originalConfig.wifiSSID.c_str(), loadedConfig.wifiSSID.c_str());
    TEST_ASSERT_EQUAL_STRING(originalConfig.deviceName.c_str(), loadedConfig.deviceName.c_str());
    TEST_ASSERT_EQUAL_UINT8(originalConfig.loraSF, loadedConfig.loraSF);
}

/**
 * Test that atomic write is idempotent (saving twice produces same result)
 */
void test_atomic_write_idempotent(void) {
    Config config;
    config.price = 0.18f;
    config.maxPower = 2500.0f;
    config.pulsesPerKwh = 1500;
    config.wifiSSID = "IdempotentTest";
    config.wifiPass = "password";
    config.apPass = "appassword";
    config.apiUser = "admin";
    config.apiPass = "pass";
    config.wsToken = "token123456789012345678901234";
    config.loraFreq = 915.0f;
    config.loraSF = 9;
    config.loraBW = 125000;
    config.loraCR = 5;
    config.loraTxPower = 14;
    config.loraAckEnabled = false;
    config.maxHourlyCost = 0.60f;
    config.peakHourStart = 17;
    config.peakHourEnd = 20;
    config.priceApiUrl = "";
    config.deviceName = "IdempotentDevice";
    for (int i = 0; i < 8; i++) {
        config.deviceId[i] = i * 2;
    }
    
    // Save once
    bool success1 = storage.saveConfig(config);
    TEST_ASSERT_TRUE(success1);
    
    // Load back
    Config loaded1;
    storage.loadConfig(loaded1);
    
    // Save again
    bool success2 = storage.saveConfig(config);
    TEST_ASSERT_TRUE(success2);
    
    // Load back again
    Config loaded2;
    storage.loadConfig(loaded2);
    
    // Both loaded configs should be identical
    TEST_ASSERT_FLOAT_WITHIN(0.001f, loaded1.price, loaded2.price);
    TEST_ASSERT_FLOAT_WITHIN(0.1f, loaded1.maxPower, loaded2.maxPower);
    TEST_ASSERT_EQUAL_STRING(loaded1.deviceName.c_str(), loaded2.deviceName.c_str());
}

void setup() {
    delay(2000);  // Wait for serial
    UNITY_BEGIN();
    
    RUN_TEST(test_atomic_write_creates_file);
    RUN_TEST(test_atomic_write_data_integrity);
    RUN_TEST(test_atomic_write_idempotent);
    
    UNITY_END();
}

void loop() {
    // Tests run once in setup()
}
