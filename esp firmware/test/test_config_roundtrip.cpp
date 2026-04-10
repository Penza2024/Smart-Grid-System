/**
 * @file test_config_roundtrip.cpp
 * @brief Property-based test for P1: Configuration Round-Trip
 * 
 * **Validates: Requirements 1.2**
 * 
 * Property: For all valid Config objects, deserializing a serialized config 
 * produces an equivalent config.
 * 
 * ∀ config ∈ ValidConfigs:
 *   deserialize(serialize(config)) ≈ config
 * 
 * Tolerance: Floating-point values within 0.001, strings exact match, 
 * booleans exact match.
 */

#include <unity.h>
#include "../src/StorageManager.h"
#include "../src/Config.h"
#include <LittleFS.h>
#include <Arduino.h>

StorageManager storage;

// Random number generator state
static uint32_t rng_state = 12345;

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
 * Property Test: Configuration Round-Trip
 * 
 * Tests that a randomly generated valid configuration survives
 * serialization and deserialization without loss.
 */
void test_config_roundtrip_property(void) {
    // Generate 50 random valid configurations and test round-trip
    const int NUM_TESTS = 50;
    int passed = 0;
    
    for (int i = 0; i < NUM_TESTS; i++) {
        // Generate random config
        Config original = generate_random_config();
        
        // Serialize (save to storage)
        bool saveSuccess = storage.saveConfig(original);
        if (!saveSuccess) {
            char msg[100];
            sprintf(msg, "Failed to save config on iteration %d", i);
            TEST_FAIL_MESSAGE(msg);
            continue;
        }
        
        // Deserialize (load from storage)
        Config loaded;
        bool loadSuccess = storage.loadConfig(loaded);
        if (!loadSuccess) {
            char msg[100];
            sprintf(msg, "Failed to load config on iteration %d", i);
            TEST_FAIL_MESSAGE(msg);
            continue;
        }
        
        // Compare for equivalence
        if (!configs_equivalent(original, loaded)) {
            char msg[200];
            sprintf(msg, "Config mismatch on iteration %d\nOriginal price: %.3f, Loaded price: %.3f", 
                    i, original.price, loaded.price);
            TEST_FAIL_MESSAGE(msg);
            continue;
        }
        
        passed++;
    }
    
    // All tests should pass
    char result_msg[100];
    sprintf(result_msg, "Passed %d/%d round-trip tests", passed, NUM_TESTS);
    TEST_ASSERT_EQUAL_INT_MESSAGE(NUM_TESTS, passed, result_msg);
}

/**
 * Property Test: Floating-Point Precision
 * 
 * Tests that floating-point values are preserved within tolerance (0.001)
 */
void test_config_roundtrip_float_precision(void) {
    Config original;
    
    // Test edge cases for floating-point values
    float test_prices[] = {0.001f, 0.15f, 5.0f, 9.999f, 10.0f};
    float test_powers[] = {100.0f, 1000.0f, 5500.5f, 15000.0f, 22000.0f};
    
    for (int i = 0; i < 5; i++) {
        original.price = test_prices[i];
        original.maxPower = test_powers[i];
        original.pulsesPerKwh = 1000;
        original.wifiSSID = "TestNetwork";
        original.wifiPass = "password";
        original.apPass = "12345678";
        original.apiUser = "admin";
        original.apiPass = "testpass";
        original.wsToken = "token123456789012345678901234";
        original.loraFreq = 915.0f;
        original.loraSF = 9;
        original.loraBW = 125000;
        original.loraCR = 5;
        original.loraTxPower = 14;
        original.loraAckEnabled = false;
        original.maxHourlyCost = 0.5f;
        original.peakHourStart = 16;
        original.peakHourEnd = 21;
        original.priceApiUrl = "";
        original.deviceName = "TestDevice";
        for (int j = 0; j < 8; j++) {
            original.deviceId[j] = j;
        }
        
        storage.saveConfig(original);
        
        Config loaded;
        storage.loadConfig(loaded);
        
        // Verify floating-point precision
        TEST_ASSERT_FLOAT_WITHIN(0.001f, original.price, loaded.price);
        TEST_ASSERT_FLOAT_WITHIN(0.001f, original.maxPower, loaded.maxPower);
    }
}

/**
 * Property Test: String Preservation
 * 
 * Tests that strings are preserved exactly (no truncation or corruption)
 */
void test_config_roundtrip_string_preservation(void) {
    Config original;
    
    // Test various string lengths and characters
    original.price = 0.15f;
    original.maxPower = 2200.0f;
    original.pulsesPerKwh = 1000;
    original.wifiSSID = "MyNetwork_123-Test";
    original.wifiPass = "P@ssw0rd!#$%^&*()_+-=[]{}|;:,.<>?";
    original.apPass = "APPassword123!@#";
    original.apiUser = "admin_user";
    original.apiPass = "SecurePass123";
    original.wsToken = "abcdefghijklmnopqrstuvwxyz0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    original.loraFreq = 915.0f;
    original.loraSF = 9;
    original.loraBW = 125000;
    original.loraCR = 5;
    original.loraTxPower = 14;
    original.loraAckEnabled = true;
    original.maxHourlyCost = 0.75f;
    original.peakHourStart = 18;
    original.peakHourEnd = 22;
    original.priceApiUrl = "https://api.example.com/v1/price?key=abc123";
    original.deviceName = "Energy Monitor Pro 2024";
    for (int i = 0; i < 8; i++) {
        original.deviceId[i] = 255 - i;
    }
    
    storage.saveConfig(original);
    
    Config loaded;
    storage.loadConfig(loaded);
    
    // Verify exact string match
    TEST_ASSERT_EQUAL_STRING(original.wifiSSID.c_str(), loaded.wifiSSID.c_str());
    TEST_ASSERT_EQUAL_STRING(original.wifiPass.c_str(), loaded.wifiPass.c_str());
    TEST_ASSERT_EQUAL_STRING(original.apPass.c_str(), loaded.apPass.c_str());
    TEST_ASSERT_EQUAL_STRING(original.apiUser.c_str(), loaded.apiUser.c_str());
    TEST_ASSERT_EQUAL_STRING(original.apiPass.c_str(), loaded.apiPass.c_str());
    TEST_ASSERT_EQUAL_STRING(original.wsToken.c_str(), loaded.wsToken.c_str());
    TEST_ASSERT_EQUAL_STRING(original.priceApiUrl.c_str(), loaded.priceApiUrl.c_str());
    TEST_ASSERT_EQUAL_STRING(original.deviceName.c_str(), loaded.deviceName.c_str());
}

/**
 * Property Test: Boolean Preservation
 * 
 * Tests that boolean values are preserved exactly
 */
void test_config_roundtrip_boolean_preservation(void) {
    Config original;
    
    // Test both boolean states
    bool test_values[] = {false, true};
    
    for (int i = 0; i < 2; i++) {
        original.price = 0.15f;
        original.maxPower = 2200.0f;
        original.pulsesPerKwh = 1000;
        original.wifiSSID = "TestNetwork";
        original.wifiPass = "password";
        original.apPass = "12345678";
        original.apiUser = "admin";
        original.apiPass = "testpass";
        original.wsToken = "token123456789012345678901234";
        original.loraFreq = 915.0f;
        original.loraSF = 9;
        original.loraBW = 125000;
        original.loraCR = 5;
        original.loraTxPower = 14;
        original.loraAckEnabled = test_values[i];
        original.maxHourlyCost = 0.5f;
        original.peakHourStart = 16;
        original.peakHourEnd = 21;
        original.priceApiUrl = "";
        original.deviceName = "TestDevice";
        for (int j = 0; j < 8; j++) {
            original.deviceId[j] = j;
        }
        
        storage.saveConfig(original);
        
        Config loaded;
        storage.loadConfig(loaded);
        
        // Verify boolean value
        TEST_ASSERT_EQUAL(original.loraAckEnabled, loaded.loraAckEnabled);
    }
}

/**
 * Property Test: Device ID Byte Array Preservation
 * 
 * Tests that the 8-byte device ID array is preserved exactly
 */
void test_config_roundtrip_deviceid_preservation(void) {
    Config original;
    
    // Test various byte patterns
    uint8_t test_patterns[][8] = {
        {0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00},
        {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF},
        {0x01, 0x23, 0x45, 0x67, 0x89, 0xAB, 0xCD, 0xEF},
        {0xAA, 0x55, 0xAA, 0x55, 0xAA, 0x55, 0xAA, 0x55}
    };
    
    for (int i = 0; i < 4; i++) {
        original.price = 0.15f;
        original.maxPower = 2200.0f;
        original.pulsesPerKwh = 1000;
        original.wifiSSID = "TestNetwork";
        original.wifiPass = "password";
        original.apPass = "12345678";
        original.apiUser = "admin";
        original.apiPass = "testpass";
        original.wsToken = "token123456789012345678901234";
        original.loraFreq = 915.0f;
        original.loraSF = 9;
        original.loraBW = 125000;
        original.loraCR = 5;
        original.loraTxPower = 14;
        original.loraAckEnabled = false;
        original.maxHourlyCost = 0.5f;
        original.peakHourStart = 16;
        original.peakHourEnd = 21;
        original.priceApiUrl = "";
        original.deviceName = "TestDevice";
        
        // Set device ID to test pattern
        for (int j = 0; j < 8; j++) {
            original.deviceId[j] = test_patterns[i][j];
        }
        
        storage.saveConfig(original);
        
        Config loaded;
        storage.loadConfig(loaded);
        
        // Verify device ID byte-by-byte
        for (int j = 0; j < 8; j++) {
            TEST_ASSERT_EQUAL_UINT8(original.deviceId[j], loaded.deviceId[j]);
        }
    }
}

void setup() {
    delay(2000);  // Wait for serial
    UNITY_BEGIN();
    
    RUN_TEST(test_config_roundtrip_property);
    RUN_TEST(test_config_roundtrip_float_precision);
    RUN_TEST(test_config_roundtrip_string_preservation);
    RUN_TEST(test_config_roundtrip_boolean_preservation);
    RUN_TEST(test_config_roundtrip_deviceid_preservation);
    
    UNITY_END();
}

void loop() {
    // Tests run once in setup()
}
