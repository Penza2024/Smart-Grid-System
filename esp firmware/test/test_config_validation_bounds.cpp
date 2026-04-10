/**
 * @file test_config_validation_bounds.cpp
 * @brief Property-based test for P7: Configuration Validation Bounds
 * 
 * **Validates: Requirements 1.2**
 * 
 * Property: All configuration values stay within valid ranges after validation.
 * 
 * ∀ config ∈ Configs:
 *   validate(config) ⟹
 *     0.001 ≤ config.price ≤ 10.0 ∧
 *     100 ≤ config.maxPower ≤ 22000 ∧
 *     100 ≤ config.pulsesPerKwh ≤ 10000 ∧
 *     len(config.wifiSSID) ≤ 32 ∧
 *     len(config.wifiPass) ≤ 64 ∧
 *     len(config.apPass) ≥ 8 ∧
 *     7 ≤ config.loraSF ≤ 12 ∧
 *     0 ≤ config.peakHourStart ≤ 23 ∧
 *     0 ≤ config.peakHourEnd ≤ 23
 * 
 * Test Strategy: Generate random configs (including invalid ones), validate them,
 * and verify all passing configs are within bounds.
 */

#include <unity.h>
#include "../src/StorageManager.h"
#include "../src/Config.h"
#include <LittleFS.h>
#include <Arduino.h>

StorageManager storage;

// Random number generator state
static uint32_t rng_state = 54321;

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
 * Generate a random Config object with potentially invalid values
 * This includes both valid and invalid configurations to test validation
 */
Config generate_random_config_any() {
    Config config;
    
    // Energy monitoring - mix of valid and invalid values
    // Valid: 0.001 - 10.0, but we'll generate -1.0 to 15.0
    config.price = random_float(-1.0f, 15.0f);
    
    // Valid: 100 - 22000, but we'll generate 0 to 30000
    config.maxPower = random_float(0.0f, 30000.0f);
    
    // Valid: 100 - 10000, but we'll generate 0 to 15000
    config.pulsesPerKwh = random_uint32(15001);
    
    // Network configuration
    // Valid: wifiSSID max 32 chars, but we'll generate 0 to 50
    config.wifiSSID = random_string(random_uint32(51));
    
    // Valid: wifiPass max 64 chars, but we'll generate 0 to 80
    config.wifiPass = random_string(random_uint32(81));
    
    // Valid: apPass min 8 chars, but we'll generate 0 to 20
    config.apPass = random_string(random_uint32(21));
    
    // Security
    config.apiUser = random_string(5 + random_uint32(20));
    config.apiPass = random_string(8 + random_uint32(25));
    config.wsToken = random_string(20 + random_uint32(33));
    
    // LoRa configuration
    // Valid: loraSF 7-12, but we'll generate 0 to 20
    config.loraSF = random_uint32(21);
    
    // Valid: loraBW 125000, 250000, or 500000, but we'll generate random
    config.loraBW = random_uint32(1000000);
    
    // Valid: loraCR 5-8, but we'll generate 0 to 15
    config.loraCR = random_uint32(16);
    
    // Valid: loraTxPower 2-20, but we'll generate -10 to 30
    config.loraTxPower = -10 + random_uint32(41);
    
    config.loraFreq = random_float(400.0f, 1000.0f);
    config.loraAckEnabled = random_uint32(2) == 1;
    
    // Notifications
    // Valid: peakHourStart 0-23, but we'll generate 0 to 30
    config.peakHourStart = random_uint32(31);
    
    // Valid: peakHourEnd 0-23, but we'll generate 0 to 30
    config.peakHourEnd = random_uint32(31);
    
    config.maxHourlyCost = random_float(0.0f, 20.0f);
    
    // Price API
    config.priceApiUrl = random_uint32(2) == 1 ? 
        "https://api.example.com/price" : "";
    
    // Device information
    config.deviceName = random_string(random_uint32(50));
    for (int i = 0; i < 8; i++) {
        config.deviceId[i] = random_uint32(256);
    }
    
    return config;
}

/**
 * Verify that a config is within all valid bounds
 * Returns true if all fields are within valid ranges
 */
bool verify_config_bounds(const Config& config) {
    // Energy monitoring bounds
    if (config.price < 0.001f || config.price > 10.0f) {
        return false;
    }
    
    if (config.maxPower < 100.0f || config.maxPower > 22000.0f) {
        return false;
    }
    
    if (config.pulsesPerKwh < 100 || config.pulsesPerKwh > 10000) {
        return false;
    }
    
    // Network configuration bounds
    if (config.wifiSSID.length() > 32) {
        return false;
    }
    
    if (config.wifiPass.length() > 64) {
        return false;
    }
    
    if (config.apPass.length() < 8) {
        return false;
    }
    
    // LoRa configuration bounds
    if (config.loraSF < 7 || config.loraSF > 12) {
        return false;
    }
    
    if (config.loraBW != 125000 && config.loraBW != 250000 && config.loraBW != 500000) {
        return false;
    }
    
    if (config.loraCR < 5 || config.loraCR > 8) {
        return false;
    }
    
    if (config.loraTxPower < 2 || config.loraTxPower > 20) {
        return false;
    }
    
    // Notification bounds
    if (config.peakHourStart > 23) {
        return false;
    }
    
    if (config.peakHourEnd > 23) {
        return false;
    }
    
    // Device information bounds
    if (config.deviceName.length() > 32) {
        return false;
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
 * Property Test: Configuration Validation Bounds
 * 
 * Tests that all configurations that pass validation are within valid bounds.
 * Generates random configs (including invalid ones), validates them, and
 * verifies all passing configs are within bounds.
 */
void test_config_validation_bounds_property(void) {
    const int NUM_TESTS = 100;
    int valid_count = 0;
    int invalid_count = 0;
    int bounds_violations = 0;
    
    for (int i = 0; i < NUM_TESTS; i++) {
        // Generate random config (may be valid or invalid)
        Config config = generate_random_config_any();
        
        // Try to save config (which validates internally)
        bool saveSuccess = storage.saveConfig(config);
        
        if (saveSuccess) {
            valid_count++;
            
            // If validation passed, verify all bounds are satisfied
            if (!verify_config_bounds(config)) {
                bounds_violations++;
                char msg[200];
                snprintf(msg, sizeof(msg), 
                        "Bounds violation on iteration %d: price=%.3f, maxPower=%.1f, pulsesPerKwh=%u, loraSF=%u, peakHourStart=%u",
                        i, config.price, config.maxPower, config.pulsesPerKwh, 
                        config.loraSF, config.peakHourStart);
                TEST_FAIL_MESSAGE(msg);
            }
        } else {
            invalid_count++;
        }
    }
    
    // Report statistics
    char result_msg[150];
    snprintf(result_msg, sizeof(result_msg), 
            "Tested %d configs: %d valid, %d invalid, %d bounds violations",
            NUM_TESTS, valid_count, invalid_count, bounds_violations);
    
    // All valid configs should have zero bounds violations
    TEST_ASSERT_EQUAL_INT_MESSAGE(0, bounds_violations, result_msg);
    
    // We should have at least some valid and some invalid configs
    // (statistical check - with random generation we expect both)
    TEST_ASSERT_GREATER_THAN_MESSAGE(0, valid_count, "Expected at least some valid configs");
    TEST_ASSERT_GREATER_THAN_MESSAGE(0, invalid_count, "Expected at least some invalid configs");
}

/**
 * Property Test: Price Bounds
 * 
 * Tests that price validation correctly enforces 0.001 - 10.0 range
 */
void test_price_bounds(void) {
    Config config;
    
    // Set all other fields to valid values
    config.maxPower = 2200.0f;
    config.pulsesPerKwh = 1000;
    config.wifiSSID = "TestNetwork";
    config.wifiPass = "password";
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
    
    // Test valid prices (should pass)
    float valid_prices[] = {0.001f, 0.15f, 5.0f, 9.999f, 10.0f};
    for (int i = 0; i < 5; i++) {
        config.price = valid_prices[i];
        bool success = storage.saveConfig(config);
        TEST_ASSERT_TRUE_MESSAGE(success, "Valid price should pass validation");
    }
    
    // Test invalid prices (should fail)
    float invalid_prices[] = {0.0f, 0.0009f, 10.001f, 15.0f, -1.0f};
    for (int i = 0; i < 5; i++) {
        config.price = invalid_prices[i];
        bool success = storage.saveConfig(config);
        TEST_ASSERT_FALSE_MESSAGE(success, "Invalid price should fail validation");
    }
}

/**
 * Property Test: Max Power Bounds
 * 
 * Tests that maxPower validation correctly enforces 100 - 22000 range
 */
void test_maxpower_bounds(void) {
    Config config;
    
    // Set all other fields to valid values
    config.price = 0.15f;
    config.pulsesPerKwh = 1000;
    config.wifiSSID = "TestNetwork";
    config.wifiPass = "password";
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
    
    // Test valid maxPower values (should pass)
    float valid_powers[] = {100.0f, 1000.0f, 5500.0f, 15000.0f, 22000.0f};
    for (int i = 0; i < 5; i++) {
        config.maxPower = valid_powers[i];
        bool success = storage.saveConfig(config);
        TEST_ASSERT_TRUE_MESSAGE(success, "Valid maxPower should pass validation");
    }
    
    // Test invalid maxPower values (should fail)
    float invalid_powers[] = {0.0f, 99.9f, 22000.1f, 30000.0f, -100.0f};
    for (int i = 0; i < 5; i++) {
        config.maxPower = invalid_powers[i];
        bool success = storage.saveConfig(config);
        TEST_ASSERT_FALSE_MESSAGE(success, "Invalid maxPower should fail validation");
    }
}

/**
 * Property Test: Pulses Per kWh Bounds
 * 
 * Tests that pulsesPerKwh validation correctly enforces 100 - 10000 range
 */
void test_pulsesperkwh_bounds(void) {
    Config config;
    
    // Set all other fields to valid values
    config.price = 0.15f;
    config.maxPower = 2200.0f;
    config.wifiSSID = "TestNetwork";
    config.wifiPass = "password";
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
    
    // Test valid pulsesPerKwh values (should pass)
    uint32_t valid_pulses[] = {100, 500, 1000, 5000, 10000};
    for (int i = 0; i < 5; i++) {
        config.pulsesPerKwh = valid_pulses[i];
        bool success = storage.saveConfig(config);
        TEST_ASSERT_TRUE_MESSAGE(success, "Valid pulsesPerKwh should pass validation");
    }
    
    // Test invalid pulsesPerKwh values (should fail)
    uint32_t invalid_pulses[] = {0, 99, 10001, 15000, 50000};
    for (int i = 0; i < 5; i++) {
        config.pulsesPerKwh = invalid_pulses[i];
        bool success = storage.saveConfig(config);
        TEST_ASSERT_FALSE_MESSAGE(success, "Invalid pulsesPerKwh should fail validation");
    }
}

/**
 * Property Test: String Length Bounds
 * 
 * Tests that string validation correctly enforces length constraints
 */
void test_string_length_bounds(void) {
    Config config;
    
    // Set all other fields to valid values
    config.price = 0.15f;
    config.maxPower = 2200.0f;
    config.pulsesPerKwh = 1000;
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
    for (int i = 0; i < 8; i++) {
        config.deviceId[i] = i;
    }
    
    // Test wifiSSID length (max 32)
    config.wifiSSID = random_string(32);
    config.wifiPass = "password";
    config.apPass = "12345678";
    config.deviceName = "TestDevice";
    TEST_ASSERT_TRUE(storage.saveConfig(config));
    
    config.wifiSSID = random_string(33);
    TEST_ASSERT_FALSE(storage.saveConfig(config));
    
    // Test wifiPass length (max 64)
    config.wifiSSID = "TestNetwork";
    config.wifiPass = random_string(64);
    config.apPass = "12345678";
    config.deviceName = "TestDevice";
    TEST_ASSERT_TRUE(storage.saveConfig(config));
    
    config.wifiPass = random_string(65);
    TEST_ASSERT_FALSE(storage.saveConfig(config));
    
    // Test apPass length (min 8)
    config.wifiSSID = "TestNetwork";
    config.wifiPass = "password";
    config.apPass = random_string(8);
    config.deviceName = "TestDevice";
    TEST_ASSERT_TRUE(storage.saveConfig(config));
    
    config.apPass = random_string(7);
    TEST_ASSERT_FALSE(storage.saveConfig(config));
    
    // Test deviceName length (max 32)
    config.wifiSSID = "TestNetwork";
    config.wifiPass = "password";
    config.apPass = "12345678";
    config.deviceName = random_string(32);
    TEST_ASSERT_TRUE(storage.saveConfig(config));
    
    config.deviceName = random_string(33);
    TEST_ASSERT_FALSE(storage.saveConfig(config));
}

/**
 * Property Test: LoRa Parameter Bounds
 * 
 * Tests that LoRa parameter validation correctly enforces constraints
 */
void test_lora_parameter_bounds(void) {
    Config config;
    
    // Set all other fields to valid values
    config.price = 0.15f;
    config.maxPower = 2200.0f;
    config.pulsesPerKwh = 1000;
    config.wifiSSID = "TestNetwork";
    config.wifiPass = "password";
    config.apPass = "12345678";
    config.apiUser = "admin";
    config.apiPass = "testpass";
    config.wsToken = "token123456789012345678901234";
    config.loraFreq = 915.0f;
    config.loraAckEnabled = false;
    config.maxHourlyCost = 0.5f;
    config.peakHourStart = 16;
    config.peakHourEnd = 21;
    config.priceApiUrl = "";
    config.deviceName = "TestDevice";
    for (int i = 0; i < 8; i++) {
        config.deviceId[i] = i;
    }
    
    // Test loraSF (7-12)
    config.loraBW = 125000;
    config.loraCR = 5;
    config.loraTxPower = 14;
    
    for (uint8_t sf = 7; sf <= 12; sf++) {
        config.loraSF = sf;
        TEST_ASSERT_TRUE(storage.saveConfig(config));
    }
    
    uint8_t invalid_sf[] = {0, 6, 13, 20};
    for (int i = 0; i < 4; i++) {
        config.loraSF = invalid_sf[i];
        TEST_ASSERT_FALSE(storage.saveConfig(config));
    }
    
    // Test loraBW (125000, 250000, 500000)
    config.loraSF = 9;
    config.loraCR = 5;
    config.loraTxPower = 14;
    
    uint32_t valid_bw[] = {125000, 250000, 500000};
    for (int i = 0; i < 3; i++) {
        config.loraBW = valid_bw[i];
        TEST_ASSERT_TRUE(storage.saveConfig(config));
    }
    
    uint32_t invalid_bw[] = {0, 100000, 200000, 1000000};
    for (int i = 0; i < 4; i++) {
        config.loraBW = invalid_bw[i];
        TEST_ASSERT_FALSE(storage.saveConfig(config));
    }
    
    // Test loraCR (5-8)
    config.loraSF = 9;
    config.loraBW = 125000;
    config.loraTxPower = 14;
    
    for (uint8_t cr = 5; cr <= 8; cr++) {
        config.loraCR = cr;
        TEST_ASSERT_TRUE(storage.saveConfig(config));
    }
    
    uint8_t invalid_cr[] = {0, 4, 9, 15};
    for (int i = 0; i < 4; i++) {
        config.loraCR = invalid_cr[i];
        TEST_ASSERT_FALSE(storage.saveConfig(config));
    }
    
    // Test loraTxPower (2-20)
    config.loraSF = 9;
    config.loraBW = 125000;
    config.loraCR = 5;
    
    for (int8_t power = 2; power <= 20; power++) {
        config.loraTxPower = power;
        TEST_ASSERT_TRUE(storage.saveConfig(config));
    }
    
    int8_t invalid_power[] = {-10, 0, 1, 21, 30};
    for (int i = 0; i < 5; i++) {
        config.loraTxPower = invalid_power[i];
        TEST_ASSERT_FALSE(storage.saveConfig(config));
    }
}

/**
 * Property Test: Peak Hour Bounds
 * 
 * Tests that peak hour validation correctly enforces 0-23 range
 */
void test_peak_hour_bounds(void) {
    Config config;
    
    // Set all other fields to valid values
    config.price = 0.15f;
    config.maxPower = 2200.0f;
    config.pulsesPerKwh = 1000;
    config.wifiSSID = "TestNetwork";
    config.wifiPass = "password";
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
    config.priceApiUrl = "";
    config.deviceName = "TestDevice";
    for (int i = 0; i < 8; i++) {
        config.deviceId[i] = i;
    }
    
    // Test valid peak hours (0-23)
    for (uint8_t hour = 0; hour <= 23; hour++) {
        config.peakHourStart = hour;
        config.peakHourEnd = hour;
        TEST_ASSERT_TRUE(storage.saveConfig(config));
    }
    
    // Test invalid peak hours (>23)
    uint8_t invalid_hours[] = {24, 25, 30, 50, 255};
    for (int i = 0; i < 5; i++) {
        config.peakHourStart = invalid_hours[i];
        config.peakHourEnd = 20;
        TEST_ASSERT_FALSE(storage.saveConfig(config));
        
        config.peakHourStart = 16;
        config.peakHourEnd = invalid_hours[i];
        TEST_ASSERT_FALSE(storage.saveConfig(config));
    }
}

void setup() {
    delay(2000);  // Wait for serial
    UNITY_BEGIN();
    
    RUN_TEST(test_config_validation_bounds_property);
    RUN_TEST(test_price_bounds);
    RUN_TEST(test_maxpower_bounds);
    RUN_TEST(test_pulsesperkwh_bounds);
    RUN_TEST(test_string_length_bounds);
    RUN_TEST(test_lora_parameter_bounds);
    RUN_TEST(test_peak_hour_bounds);
    
    UNITY_END();
}

void loop() {
    // Tests run once in setup()
}
