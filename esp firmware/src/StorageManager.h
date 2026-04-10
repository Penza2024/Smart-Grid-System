/**
 * @file StorageManager.h
 * @brief Storage management for ESP32 Energy Monitor Pro using LittleFS
 * 
 * This class encapsulates all filesystem operations including configuration,
 * energy accumulator, and historical data storage. It provides atomic write
 * operations and proper error handling for reliable data persistence.
 */

#ifndef STORAGE_MANAGER_H
#define STORAGE_MANAGER_H

#include <Arduino.h>
#include <LittleFS.h>
#include <ArduinoJson.h>
#include <vector>
#include <algorithm>
#include "Config.h"

/**
 * @struct HistoricalRecord
 * @brief Structure for storing time-series energy data
 */
struct HistoricalRecord {
    time_t timestamp;      // Unix epoch seconds
    float energy_kwh;      // Energy consumed in period
    float cost;            // Cost in currency units
};

/**
 * @class StorageManager
 * @brief Manages persistent storage operations using LittleFS
 * 
 * Provides methods for:
 * - Filesystem initialization with automatic formatting on failure
 * - Configuration loading and saving with validation
 * - Energy accumulator persistence
 * - Historical data storage and retrieval
 * - Atomic write operations to prevent corruption
 * - Storage space monitoring
 */
class StorageManager {
public:
    /**
     * @brief Initialize the LittleFS filesystem
     * 
     * Attempts to mount LittleFS. If mounting fails, automatically formats
     * the filesystem and retries the mount operation.
     * 
     * @return true if filesystem is ready for use, false on failure
     */
    bool init();
    
    /**
     * @brief Load configuration from storage
     * 
     * Reads configuration from /config.json and validates all fields.
     * Auto-generates missing security tokens if needed.
     * 
     * @param config Reference to Config struct to populate
     * @return true if config loaded successfully, false otherwise
     */
    bool loadConfig(Config& config);
    
    /**
     * @brief Save configuration to storage
     * 
     * Writes configuration to /config.json using atomic write operation
     * to prevent corruption on power loss.
     * 
     * @param config Reference to Config struct to save
     * @return true if config saved successfully, false otherwise
     */
    bool saveConfig(const Config& config);
    
    /**
     * @brief Load energy accumulator value from storage
     * 
     * Reads the persistent energy accumulator value with checksum validation.
     * 
     * @param energy_kwh Reference to float to populate with energy value
     * @return true if value loaded successfully, false otherwise
     */
    bool loadEnergyAccumulator(float& energy_kwh);
    
    /**
     * @brief Save energy accumulator value to storage
     * 
     * Writes the energy accumulator value with checksum for integrity.
     * 
     * @param energy_kwh Energy value in kilowatt-hours to save
     * @return true if value saved successfully, false otherwise
     */
    bool saveEnergyAccumulator(float energy_kwh);
    
    /**
     * @brief Append a historical record to storage
     * 
     * Stores a time-stamped energy record for historical analysis.
     * Records are organized by time period (hourly/daily).
     * 
     * @param record Historical record to append
     * @return true if record saved successfully, false otherwise
     */
    bool appendHistoricalRecord(const HistoricalRecord& record);
    
    /**
     * @brief Load historical records within a time range
     * 
     * Retrieves all historical records between start and end timestamps.
     * Records are returned in chronological order.
     * 
     * @param records Vector to populate with historical records
     * @param start Start timestamp (Unix epoch seconds)
     * @param end End timestamp (Unix epoch seconds)
     * @return true if records loaded successfully, false otherwise
     */
    bool loadHistoricalRecords(std::vector<HistoricalRecord>& records, 
                                time_t start, time_t end);
    
    /**
     * @brief Get available storage space
     * 
     * Returns the number of bytes available in the filesystem.
     * 
     * @return Available space in bytes, 0 on error
     */
    uint32_t getAvailableSpace();
    
private:
    bool fs_ready = false;  // Filesystem initialization status
    
    /**
     * @brief Validate configuration values
     * 
     * Checks that all configuration fields are within valid ranges
     * as specified in Config.h documentation.
     * 
     * @param config Configuration to validate
     * @return true if all fields are valid, false otherwise
     */
    bool validateConfig(const Config& config);
    
    /**
     * @brief Perform atomic write operation
     * 
     * Writes data to a temporary file, syncs to flash, then renames
     * to target path. This ensures data integrity on power loss.
     * 
     * @param path Target file path
     * @param data Data buffer to write
     * @param len Length of data in bytes
     * @return true if write successful, false otherwise
     */
    bool writeAtomic(const char* path, const char* data, size_t len);
    
    /**
     * @brief Serialize Config to JSON document
     * 
     * Converts Config struct to ArduinoJson document with proper
     * formatting and field names matching the design specification.
     * 
     * @param config Configuration to serialize
     * @param doc JSON document to populate
     */
    void serializeConfig(const Config& config, StaticJsonDocument<2048>& doc);
    
    /**
     * @brief Deserialize JSON document to Config
     * 
     * Parses JSON document and populates Config struct with values.
     * Missing fields are filled with sensible defaults.
     * 
     * @param doc JSON document to parse
     * @param config Configuration to populate
     */
    void deserializeConfig(const StaticJsonDocument<2048>& doc, Config& config);
};

#endif // STORAGE_MANAGER_H
