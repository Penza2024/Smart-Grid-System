# Implementation Tasks: ESP32 Energy Monitor Pro

## Task 1: Project Setup and Core Infrastructure

Set up the PlatformIO project structure and implement the foundational storage and configuration system.

- [x] 1.1 Configure PlatformIO project for Heltec WiFi LoRa 32 V4
- [x] 1.2 Add required libraries (ESPAsyncWebServer, PZEM004Tv30, RadioLib, ArduinoJson, LittleFS)
- [x] 1.3 Implement Config struct with all required fields
- [x] 1.4 Implement StorageManager class with LittleFS initialization
- [x] 1.5 Implement configuration validation with bounds checking
- [x] 1.6 Implement JSON serialization/deserialization for Config
- [x] 1.7 Implement atomic write operations (write-to-temp, rename)
- [x] 1.8 Write property test for P1 (Configuration Round-Trip)
- [x] 1.9 Write property test for P7 (Configuration Validation Bounds)
- [ ] 1.10 Write property test for P10 (Configuration Save Idempotence)

## Task 2: Pulse Counter Implementation

Implement hardware interrupt-based pulse counting with debouncing and energy accumulation.

- [ ] 2.1 Implement PulseCounter class with ISR handler
- [ ] 2.2 Configure GPIO interrupt for pulse input (PULSE_PIN)
- [ ] 2.3 Implement debouncing logic (100μs minimum pulse spacing)
- [ ] 2.4 Implement energy calculation (pulse_count / pulses_per_kwh)
- [ ] 2.5 Implement critical sections for thread-safe counter access
- [ ] 2.6 Implement energy accumulator persistence (save on 0.01 kWh change)
- [ ] 2.7 Implement energy accumulator restore on boot
- [ ] 2.8 Write property test for P4 (Pulse Counter Invariant)
- [ ] 2.9 Write property test for P5 (Pulse Count Monotonicity)
- [ ] 2.10 Write property test for P6 (Energy Accumulator Monotonicity)
- [ ] 2.11 Write property test for P16 (Pulse Debouncing)

## Task 3: PZEM Sensor Integration

Implement PZEM-004T sensor communication with error handling and retry logic.

- [ ] 3.1 Implement PZEMReader class with UART initialization
- [ ] 3.2 Configure UART2 for PZEM communication (RX: GPIO17, TX: GPIO18)
- [ ] 3.3 Implement sensor data reading with retry logic (up to 3 attempts)
- [x] 3.4 Implement error counting and invalid data marking
- [x] 3.5 Implement UART reinitialization after 10 consecutive failures
- [x] 3.6 Implement exponential moving average for power readings
- [x] 3.7 Create FreeRTOS task for periodic sensor reading (1s interval)
- [ ] 3.8 Write property test for P17 (PZEM Retry Logic)
- [ ] 3.9 Write property test for P23 (Battery Voltage Range)
- [ ] 3.10 Write property test for P24 (Power Factor Range)
- [ ] 3.11 Write property test for P25 (Frequency Range)

## Task 4: Web Server Foundation

Implement the web server with API endpoints and authentication.

- [x] 4.1 Initialize ESPAsyncWebServer on port 80
- [x] 4.2 Implement authentication middleware (HTTP Basic Auth + X-API-Token)
- [x] 4.3 Implement GET /api endpoint (current sensor data)
- [ ] 4.4 Implement GET /api/energy endpoint (energy data with authentication)
- [x] 4.5 Implement POST /api/provision endpoint (WiFi credentials)
- [x] 4.6 Implement POST /api/reset-energy endpoint (reset PZEM energy)
- [x] 4.7 Generate random API token on first boot
- [ ] 4.8 Implement request timeout handling
- [ ] 4.9 Write property test for P14 (API Response Time Bound)
- [ ] 4.10 Write property test for P21 (Authentication Token Uniqueness)

## Task 5: WebSocket Real-Time Communication

Implement WebSocket handler for real-time dashboard updates.

- [x] 5.1 Implement WebSocket handler at /ws endpoint
- [x] 5.2 Implement WebSocket authentication protocol (auth:<token>)
- [x] 5.3 Implement client connection tracking
- [x] 5.4 Create FreeRTOS task for periodic WebSocket broadcasts (1s interval)
- [x] 5.5 Implement WebSocket command handlers (get, price, maxpow, name, wifi)
- [x] 5.6 Implement connection cleanup for disconnected clients
- [x] 5.7 Implement error handling and connection close codes
- [ ] 5.8 Write property test for P15 (WebSocket Reconnection)

## Task 6: Web Dashboard UI

Create the HTML/CSS/JavaScript dashboard for real-time monitoring.

- [x] 6.1 Create dashboard HTML structure (index.html)
- [x] 6.2 Implement CSS styling for responsive layout
- [x] 6.3 Implement WebSocket client connection logic
- [x] 6.4 Implement auto-reconnection with 3s retry interval
- [x] 6.5 Implement connection status indicator
- [x] 6.6 Implement real-time data display (voltage, current, power, energy)
- [x] 6.7 Implement animated value transitions
- [x] 6.8 Implement cost calculations and display
- [ ] 6.9 Serve dashboard HTML from SPIFFS/LittleFS
- [ ] 6.10 Test dashboard on multiple browsers

## Task 7: Historical Data Storage

Implement time-series data storage and retrieval.

- [ ] 7.1 Implement HistoryManager class
- [ ] 7.2 Implement hourly data recording (triggered at end of each hour)
- [ ] 7.3 Implement daily data recording (triggered at midnight)
- [ ] 7.4 Implement historical record file naming (YYYYMMDDHH.json, YYYYMMDD.json)
- [ ] 7.5 Implement data pruning (delete records older than retention period)
- [ ] 7.6 Implement circular buffer in RAM for last 24 hours
- [ ] 7.7 Implement GET /api/history/hourly endpoint
- [ ] 7.8 Implement GET /api/history/daily endpoint
- [ ] 7.9 Implement query parameter support (start_date, end_date, limit)
- [ ] 7.10 Write property test for P3 (Historical Data Round-Trip)
- [ ] 7.11 Write property test for P8 (Historical Records Ordering)
- [ ] 7.12 Write property test for P12 (Historical Data Filtering)
- [ ] 7.13 Write property test for P20 (Timestamp Validity)

## Task 8: Chart Visualization

Add interactive charts to the dashboard for historical data visualization.

- [ ] 8.1 Add Chart.js library to dashboard
- [ ] 8.2 Implement chart container and controls
- [ ] 8.3 Implement time period selector (day, week, month)
- [ ] 8.4 Implement data fetching for selected time period
- [ ] 8.5 Implement chart rendering with energy on Y-axis, time on X-axis
- [ ] 8.6 Implement chart updates when time period changes
- [ ] 8.7 Implement loading indicator during data fetch
- [ ] 8.8 Implement error handling for failed data fetches

## Task 9: Settings Page

Create settings page for configuration management.

- [ ] 9.1 Create settings page HTML structure (settings.html)
- [ ] 9.2 Implement CSS styling for settings form
- [ ] 9.3 Implement input fields for pulse constant
- [ ] 9.4 Implement input fields for energy price (manual and API URL)
- [ ] 9.5 Implement input fields for notification thresholds
- [ ] 9.6 Implement input fields for LoRa configuration
- [ ] 9.7 Implement form submission via AJAX
- [ ] 9.8 Implement POST /api/config endpoint for saving settings
- [ ] 9.9 Implement GET /api/config endpoint for loading current settings
- [ ] 9.10 Implement client-side validation with error messages
- [ ] 9.11 Implement success/error feedback after save

## Task 10: LoRa Communication

Implement LoRa radio transmission for remote data collection.

- [ ] 10.1 Initialize RadioLib with SX1262 configuration
- [ ] 10.2 Implement LoRaTransmitter class
- [ ] 10.3 Implement LoRa packet serialization (18-byte format)
- [ ] 10.4 Implement LoRa packet deserialization (for ACK)
- [ ] 10.5 Create FreeRTOS task for periodic transmission (5 minute interval)
- [ ] 10.6 Implement optional acknowledgement protocol (2s timeout)
- [ ] 10.7 Implement transmission status logging
- [ ] 10.8 Implement LoRa configuration update without reboot
- [ ] 11.9 Implement notification clearing logic
- [ ] 11.10 Implement GET /api/notifications endpoint
- [ ] 11.11 Add notification display area to dashboard
- [ ] 11.12 Implement notification history (last 5 notifications)
- [ ] 11.13 Write property test for P13 (Notification Deduplication)
- [ ] 11.14 Write property test for P22 (Notification Cooldown)

## Task 12: Price Fetcher

Implement automatic energy price fetching from external API.

- [ ] 12.1 Implement PriceFetcher class
- [ ] 12.2 Implement HTTP client for API requests
- [ ] 12.3 Implement JSON response parsing (extract "price" field)
- [ ] 12.4 Create FreeRTOS task for periodic fetching (15 minute interval)
- [ ] 12.5 Implement 10-second timeout for API requests
- [ ] 12.6 Implement price cache update on successful fetch
- [ ] 12.7 Implement fallback to manual price on API failure
- [ ] 12.8 Implement price cache persistence to storage

## Task 13: OLED Display

Implement OLED display with rotating pages showing system information.

- [x] 13.1 Initialize OLED display (I2C, 128x64)
- [x] 13.2 Implement page rotation logic (3 pages: Power, Energy, System)
- [x] 13.3 Implement Power page display (voltage, current, power, pf)
- [x] 13.4 Implement Energy page display (total_kwh, hourly_cost, total_cost, freq)
- [x] 13.5 Implement System page display (vbat, max_power, IP/AP, firmware)
- [x] 13.6 Create FreeRTOS task for OLED updates (2s interval)
- [x] 13.7 Implement error display mode (show diagnostic info on sensor errors)
- [x] 13.8 Implement AP mode display (show SSID and password)

## Task 14: Battery Voltage Monitoring

Implement battery voltage reading and monitoring.

- [x] 14.1 Configure ADC for battery voltage reading (VBAT_PIN)
- [x] 14.2 Implement voltage divider scaling (4.9x factor)
- [x] 14.3 Implement periodic voltage reading (1s interval)
- [x] 14.4 Implement battery percentage calculation (3.0V=0%, 4.2V=100%)
- [x] 14.5 Add battery voltage to API responses
- [x] 14.6 Add battery voltage to dashboard display

## Task 15: LED Status Indication

Implement LED status indication for quick system assessment.

- [x] 15.1 Configure LED GPIO pin (LED_PIN)
- [x] 15.2 Implement LED state machine (solid, blink 1Hz, blink 5Hz)
- [x] 15.3 Implement LED update logic (200ms interval)
- [x] 15.4 Implement status-based LED control (normal, AP mode, error, overpower)
- [x] 15.5 Add LED update to main loop

## Task 16: WiFi Captive Portal

Implement WiFi configuration via captive portal for initial setup.

- [x] 16.1 Implement WiFi connection logic with 10s timeout
- [x] 16.2 Implement AP mode activation on connection failure
- [x] 16.3 Create captive portal HTML page (setup.html)

- [x] 16.5 Implement WiFi credential submission handler
- [x] 16.6 Implement device reboot after credential save
- [x] 16.7 Display AP SSID and password on OLED in AP mode
- [x] 16.8 Display provision token on serial console and OLED

## Task 17: Time Synchronization

Implement NTP time synchronization for accurate timestamps.

-- [~] 18.1 Create tips.json file with at least 10 energy-saving tips
- [ ] 18.2 Implement tips loading from LittleFS
- [ ] 18.3 Implement GET /api/tips endpoint
- [ ] 18.4 Add tips display area to dashboard
- [ ] 18.5 Implement tip rotation logic (30s interval)
- [ ] 18.6 Implement tips file editing via web interface 
- [ ] 19.4 Reserve 50KB for configuration and system files
- [ ] 19.5 Add storage space display to dashboard
- [ ] 19.6 Implement storage warning logging
- [ ] 19.7 Write property test for P9 (Storage Space Conservation)

## Task 20: Crash Recovery and Watchdog

Implement crash recovery and watchdog timer for system reliability.

- [ ] 20.1 Enable ESP32 watchdog timer
- [ ] 20.2 Implement watchdog feeding in main loop and tasks
- [ ] 20.3 Implement crash logging to /crash.log
- [ ] 20.4 Implement crash info display on boot (serial console)
- [ ] 20.5 Add uptime tracking
- [ ] 20.6 Add last reboot reason to system info
- [ ] 20.7 Display uptime and reboot reason on dashboard

## Task 21: System Integration and Testing

Integrate all components and perform comprehensive testing.

- [ ] 21.1 Integrate all subsystems in main.cpp
- [x] 21.2 Implement FreeRTOS task creation for all periodic tasks
- [x] 21.3 Implement task priority assignment (Sensor: P2, WebSocket: P1, OLED: P1)
- [x] 21.4 Implement core affinity (Core 0: WebSocket/OLED, Core 1: Sensor/ISR)
