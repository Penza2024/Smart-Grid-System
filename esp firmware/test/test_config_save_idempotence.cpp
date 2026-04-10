/**
 * @file test_config_save_idempotence.cpp
 * @brief Property-based test for P10: Configuration Save Idempotence
 * 
 * **Validates: Requirements 1.2**
 * 
 * Property: Saving the same configuration twice produces the same result as saving once.
 * 
 * ∀ config ∈ ValidConfigs:
 *   save(config); save(config) ≡ save(config)
 * 
 * Test Strategy: Save config, read back, save again, read back, verify both reads are identical.
 */

#include <unity.h>
#include "../src/StorageManager.h"
#include "../src/Config.h"
#include <LittleFS.h>
#include <Arduino.h>

StorageManager storage;

// Random number generator state
static uint32_t rng_state = 98765;

/**
 * Simple pseudo-random number generator (LCG)
 * Returns a value between 0 and max-1
 */
uint32_t random_uint32(uint32_t max) {
    rng_state = (1103515245 * rng_state + 12345) & 0x7FFFFFFF;
    return rng_state % max;
}

/**
 * Generate random float in range [min, max]
 */
float random_float(float min, float max) {
    float normalized = (float)random_uint32(10000) / 10000.0f;
    return min + normalized * (max - min);
}

/**
 * Generate random string of given length
 */
String random_string(uint32_t length) {
    const char charset[] = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    String result = "";
    for (uint32_t i = 0; i < length; i++) {
        result += charset[random_uint32(sizeof(charset) - 1)];
    }
    return result;
}

/**
 * Generate a random valid Config object
 */
Config generate_random_config() {
    Config config;
    
    // Energy monitoring (within valid ranges)
    config.price = random_float(0.001f, 10.0f);
    config.maxPower = random_float(100.0f, 22000.0f);
    config.pulsesPerKwh = 100 + random_uint32(9901); // 100-10000
    
    // Network configuration
    config.wifiSSID = random_string(random_uint32(32) + 1); // 1-32 chars
    config.wifiPass = random_string(random_uint32(64) + 1); // 1-64 chars
    config.apPass = random_string(8 + random_uint32(57)); // 8-64 chars (min 8)
    
    // Security
    config.apiUser = random_string(5 + random_uint32(20)); // 5-24 chars
    config.apiPass = random_string(8 + random_uint32(25)); // 8-32 chars
    config.wsToken = random_string(20 + random_uint32(33)); // 20-52 chars
    
    // LoRa configuration
    float loraFreqs[] = {433.0f, 868.0f, 915.0f};
    config.loraFreq = loraFreqs[random_uint32(3)];
    config.loraSF = 7 + random_uint32(6); // 7-12
    uint32_t loraBWs[] = {125000, 250000, 500000};
    config.loraBW = loraBWs[random_uint32(3)];
    config.loraCR = 5 + random_uint32(4); // 5-8
    config.loraTxPower = 2 + random_uint32(19); // 2-20
    config.loraAckEnabled = random_uint32(2) == 1;
    
    // Notifications
    config.maxHourlyCost = random_float(0.01f, 10.0f);
    config.peakHourStart = random_uint32(24); // 0-23
    config.peakHourEnd = random_uint32(24); // 0-23
    
    // Price API
    config.priceApiUrl = random_uint32(2) == 1 ? 
        "https://api.example.com/price" : "";
    
    // Device information
    config.deviceName = random_string(1 + random_uint32(32)); // 1-32 chars
    for (int i = 0; i < 8; i++) {
        config.deviceId[i] = random_uint32(256);
    }
    
    return config;
}

/**
 * Compare two Config objects for equivalence
 * Returns true if they are equivalent within tolerance
 */
bool configs_equivalent(const Config& c1, const Config& c2) {
    // Energy monitoring (floating-point tolerance)
    if (fabs(c1.price - c2.price) > 0.001f) return false;
    if (fabs(c1.maxPower - c2.maxPower) > 0.001f) return false;
    if (c1.pulsesPerKwh != c2.pulsesPerKwh) return false;
    
    // Network configuration (exact string match)
    if (c1.wifiSSID != c2.wifiSSID) return false;
    if (c1.wifiPass != c2.wifiPass) return false;
    if (c1.apPass != c2.apPass) return false;
    
    // Security (exact string match)
    if (c1.apiUser != c2.apiUser) return false;
    if (c1.apiPass != c2.apiPass) return false;
    if (c1.wsToken != c2.wsToken) return false;
    
    // LoRa configuration
    if (fabs(c1.loraFreq - c2.loraFreq) > 0.001f) return false;
    if (c1.loraSF != c2.loraSF) return false;
    if (c1.loraBW != c2.loraBW) return false;
    if (c1.loraCR != c2.loraCR) return false;
    if (c1.loraTxPower != c2.loraTxPower) return false;
    if (c1.loraAckEnabled != c2.loraAckEnabled) return false;
    
    // Notifications
    if (fabs(c1.maxHourlyCost - c2.maxHourlyCost) > 0.001f) return false;
    if (c1.peakHourStart != c2.peakHourStart) return false;
    if (c1.peakHourEnd != c2.peakHourEnd) return false;
    
    // Price API (exact string match)
    if (c1.priceApiUrl != c2.priceApiUrl) return false;
    
    // Device information
    if (c1.deviceName != c2.deviceName) return false;
    for (int i = 0; i < 8; i++) {
        if (c1.deviceId[i] != c2.deviceId[i]) return false;
    }
    
    return true;
}

void setUp(void) {
    // Initialize LittleFS for each test
    LittleFS.begin(true);
    storage.init();
}

void tearDown(void) {
    // Clean up after each test
    if (LittleFS.exists("/config.json")) {
        LittleFS.remove("/config.json");
    }
    LittleFS.end();
}

/**
 * Property Test: Configuration Save Idempotence
 * 
 * Tests that saving the same configuration twice produces the same result
 * as saving once. This verifies that the save operation is idempotent.
 */
void test_config_save_idempotence_property(void) {
    // Generate 50 random valid configurations and test idempotence
    const int NUM_TESTS = 50;
    int passed = 0;
    
    for (int i = 0; i < NUM_TESTS; i++) {
        // Generate random config
        Config original = generate_random_config();
        
        // Save once
        bool saveSuccess1 = storage.saveConfig(original);
        if (!saveSuccess1) {
            char msg[100];
            sprintf(msg, "Failed to save config (first save) on iteration %d", i);
            TEST_FAIL_MESSAGE(msg);
            continue;
        }
        
        // Load back after first save
        Config loaded1;
        bool loadSuccess1 = storage.loadConfig(loaded1);
        if (!loadSuccess1) {
            char msg[100];
            sprintf(msg, "Failed to load config (after first save) on iteration %d", i);
            TEST_FAIL_MESSAGE(msg);
            continue;
        }
        
        // Save again (same config)
        bool saveSuccess2 = storage.saveConfig(original);
        if (!saveSuccess2) {
            char msg[100];
            sprintf(msg, "Failed to save config (second save) on iteration %d", i);
            TEST_FAIL_MESSAGE(msg);
            continue;
        }
        
        // Load back after second save
        Config loaded2;
        bool loadSuccess2 = storage.loadConfig(loaded2);
        if (!loadSuccess2) {
            char msg[100];
            sprintf(msg, "Failed to load config (after second save) on iteration %d", i);
            TEST_FAIL_MESSAGE(msg);
            continue;
        }
        
        // Compare both loaded configs - they should be identical
        if (!configs_equivalent(loaded1, loaded2)) {
            char msg[200];
            sprintf(msg, "Config mismatch on iteration %d\nFirst load price: %.3f, Second load price: %.3f", 
                    i, loaded1.price, loaded2.price);
            TEST_FAIL_MESSAGE(msg);
            continue;
        }
        
        // Also verify both match the original
        if (!configs_equivalent(original, loaded1) || !configs_equivalent(original, loaded2)) {
            char msg[100];
            sprintf(msg, "Config doesn't match original on iteration %d", i);
            TEST_FAIL_MESSAGE(msg);
            continue;
        }
        
        passed++;
    }
    
    // All tests should pass
    char result_msg[100];
    sprintf(result_msg, "Passed %d/%d idempotence tests", passed, NUM_TESTS);
    TEST_ASSERT_EQUAL_INT_MESSAGE(NUM_TESTS, passed, result_msg);
}

/**
 * Property Test: File Content Idempotence
 * 
 * Tests that the actual file content on disk is identical after
 * saving the same config twice.
 */
void test_config_file_content_idempotence(void) {
    Config config;
    
    // Create a specific config
    config.price = 0.15f;
    config.maxPower = 2200.0f;
    config.pulsesPerKwh = 1000;
    config.wifiSSID = "TestNetwork";
    config.wifiPass = "password123";
    config.apPass = "12345678";
    config.apiUser = "admin";
    config.apiPass = "testpass";
    config.wsToken = "token123456789012345678901234";
    config.loraFreq = 915.0f;
    config.loraSF = 9;
    config.loraBW = 125000;
    config.loraCR = 5;
    config.loraTxPower = 14;
    config.loraAckEnabled = false;
    config.maxHourlyCost = 0.5f;
    config.peakHourStart = 16;
    config.peakHourEnd = 21;
    config.priceApiUrl = "";
    config.deviceName = "TestDevice";
    for (int i = 0; i < 8; i++) {
        config.deviceId[i] = i;
    }
    
    // Save once
    storage.saveConfig(config);
    
    // Read file content
    File file1 = LittleFS.open("/config.json", "r");
    TEST_ASSERT_TRUE(file1);
    String content1 = file1.readString();
    file1.close();
    
    // Save again
    storage.saveConfig(config);
    
    // Read file content again
    File file2 = LittleFS.open("/config.json", "r");
    TEST_ASSERT_TRUE(file2);
    String content2 = file2.readString();
    file2.close();
    
    // File contents should be identical
    TEST_ASSERT_EQUAL_STRING(content1.c_str(), content2.c_str());
}

/**
 * Property Test: File Size Idempotence
 * 
 * Tests that the file size remains the same after saving
 * the same config twice.
 */
void test_config_file_size_idempotence(void) {
    Config config;
    
    // Create a specific config
    config.price = 0.25f;
    config.maxPower = 3000.0f;
    config.pulsesPerKwh = 2000;
    config.wifiSSID = "MyNetwork";
    config.wifiPass = "securepass";
    config.apPass = "appass123";
    config.apiUser = "user";
    config.apiPass = "pass";
    config.wsToken = "token_abcdefghijklmnopqrstuvwxyz";
    config.loraFreq = 868.0f;
    config.loraSF = 10;
    config.loraBW = 250000;
    config.loraCR = 6;
    config.loraTxPower = 17;
    config.loraAckEnabled = true;
    config.maxHourlyCost = 0.75f;
    config.peakHourStart = 18;
    config.peakHourEnd = 22;
    config.priceApiUrl = "https://api.test.com/price";
    config.deviceName = "SizeTestDevice";
    for (int i = 0; i < 8; i++) {
        config.deviceId[i] = 255 - i;
    }
    
    // Save once
    storage.saveConfig(config);
    
    // Get file size
    File file1 = LittleFS.open("/config.json", "r");
    TEST_ASSERT_TRUE(file1);
    size_t size1 = file1.size();
    file1.close();
    
    // Save again
    storage.saveConfig(config);
    
    // Get file size again
    File file2 = LittleFS.open("/config.json", "r");
    TEST_ASSERT_TRUE(file2);
    size_t size2 = file2.size();
    file2.close();
    
    // File sizes should be identical
    TEST_ASSERT_EQUAL_UINT32(size1, size2);
}

/**
 * Property Test: Timestamp Independence
 * 
 * Tests that saving the same config at different times produces
 * the same result (config data doesn't include timestamps).
 */
void test_config_save_timestamp_independence(void) {
    Config config;
    
    // Create a specific config
    config.price = 0.18f;
    config.maxPower = 2500.0f;
    config.pulsesPerKwh = 1500;
    config.wifiSSID = "TimestampTest";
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
    config.deviceName = "TimestampDevice";
    for (int i = 0; i < 8; i++) {
        config.deviceId[i] = i * 2;
    }
    
    // Save once
    storage.saveConfig(config);
    Config loaded1;
    storage.loadConfig(loaded1);
    
    // Wait a bit (simulate time passing)
    delay(100);
    
    // Save again
    storage.saveConfig(config);
    Config loaded2;
    storage.loadConfig(loaded2);
    
    // Both loaded configs should be identical despite time difference
    TEST_ASSERT_TRUE(configs_equivalent(loaded1, loaded2));
}

/**
 * Property Test: Multiple Save Cycles
 * 
 * Tests that multiple save-load cycles produce consistent results.
 */
void test_config_multiple_save_cycles(void) {
    Config original = generate_random_config();
    
    // Perform 10 save-load cycles
    Config loaded;
    for (int cycle = 0; cycle < 10; cycle++) {
        bool saveSuccess = storage.saveConfig(original);
        TEST_ASSERT_TRUE_MESSAGE(saveSuccess, "Save failed during cycle");
        
        bool loadSuccess = storage.loadConfig(loaded);
        TEST_ASSERT_TRUE_MESSAGE(loadSuccess, "Load failed during cycle");
        
        // Each cycle should produce identical results
        TEST_ASSERT_TRUE_MESSAGE(configs_equivalent(original, loaded), 
                                 "Config mismatch during cycle");
    }
}

void setup() {
    delay(2000);  // Wait for serial
    UNITY_BEGIN();
    
    RUN_TEST(test_config_save_idempotence_property);
    RUN_TEST(test_config_file_content_idempotence);
    RUN_TEST(test_config_file_size_idempotence);
    RUN_TEST(test_config_save_timestamp_independence);
    RUN_TEST(test_config_multiple_save_cycles);
    
    UNITY_END();
}

void loop() {
    // Tests run once in setup()
}
