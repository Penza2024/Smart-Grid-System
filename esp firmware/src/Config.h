/**
 * @file Config.h
 * @brief Configuration structure for ESP32 Energy Monitor Pro
 * 
 * This file defines the Config struct that holds all system configuration
 * parameters including energy monitoring, network, security, LoRa, 
 * notifications, price API, and device information.
 */

#ifndef CONFIG_H
#define CONFIG_H

#include <Arduino.h>

/**
 * @struct Config
 * @brief Main configuration structure for the energy monitor system
 * 
 * Contains all configurable parameters organized by functional category.
 * All fields should be validated against their documented constraints
 * before use.
 */
struct Config {
    // ================================================================
    // Energy Monitoring
    // ================================================================
    
    /** 
     * @brief Energy price in currency per kWh
     * @constraint 0.001 - 10.0
     */
    float price;
    
    /** 
     * @brief Maximum power threshold in Watts
     * @constraint 100 - 22000
     */
    float maxPower;
    
    /** 
     * @brief Pulses per kilowatt-hour for pulse counter
     * @constraint 100 - 10000
     */
    uint32_t pulsesPerKwh;
    
    // ================================================================
    // Network Configuration
    // ================================================================
    
    /** 
     * @brief WiFi network SSID
     * @constraint max 32 characters
     */
    String wifiSSID;
    
    /** 
     * @brief WiFi network password
     * @constraint max 64 characters
     */
    String wifiPass;
    
    /** 
     * @brief Access Point mode password
     * @constraint min 8 characters
     */
    String apPass;
    
    // ================================================================
    // Security
    // ================================================================
    
    /** 
     * @brief API username for authentication
     * @default "admin"
     */
    String apiUser;
    
    /** 
     * @brief API password (auto-generated if not set)
     */
    String apiPass;
    
    /** 
     * @brief WebSocket authentication token (auto-generated if not set)
     */
    String wsToken;
    
    // ================================================================
    // LoRa Configuration
    // ================================================================
    
    /** 
     * @brief LoRa frequency in MHz
     * @example 915.0, 868.0, 433.0
     */
    float loraFreq;
    
    /** 
     * @brief LoRa spreading factor
     * @constraint 7-12
     */
    uint8_t loraSF;
    
    /** 
     * @brief LoRa bandwidth in Hz
     * @constraint 125000, 250000, or 500000
     */
    uint32_t loraBW;
    
    /** 
     * @brief LoRa coding rate
     * @constraint 5-8 (represents 4/5, 4/6, 4/7, 4/8)
     */
    uint8_t loraCR;
    
    /** 
     * @brief LoRa transmit power in dBm
     * @constraint 2-20
     */
    int8_t loraTxPower;
    
    /** 
     * @brief Enable LoRa acknowledgement waiting
     */
    bool loraAckEnabled;
    
    // ================================================================
    // Notifications
    // ================================================================
    
    /** 
     * @brief Maximum hourly cost threshold for notifications
     * @unit Currency per hour
     */
    float maxHourlyCost;
    
    /** 
     * @brief Peak hour start time
     * @constraint 0-23 (hour of day)
     */
    uint8_t peakHourStart;
    
    /** 
     * @brief Peak hour end time
     * @constraint 0-23 (hour of day)
     */
    uint8_t peakHourEnd;
    
    // ================================================================
    // Price API
    // ================================================================
    
    /** 
     * @brief URL for fetching dynamic energy prices
     */
    String priceApiUrl;
    
    // ================================================================
    // Device Information
    // ================================================================
    
    /** 
     * @brief Device display name
     * @constraint max 32 characters
     */
    String deviceName;
    
    /** 
     * @brief Unique device identifier (8 bytes)
     */
    uint8_t deviceId[8];
    
    // ================================================================
    // Cloud Sync (Supabase)
    // ================================================================
    
    /** 
     * @brief Supabase project URL
     * @example "https://xxxxx.supabase.co"
     */
    String supabaseUrl;
    
    /** 
     * @brief Supabase anonymous key
     */
    String supabaseAnonKey;
    
    /** 
     * @brief Enable/disable cloud sync
     */
    bool cloudSyncEnabled;
    
    /** 
     * @brief Cloud sync interval in minutes
     * @constraint 5-60
     */
    uint16_t cloudSyncInterval;
};

#endif // CONFIG_H
