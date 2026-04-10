# Requirements Document

## Introduction

The ESP32 Energy Monitor Pro is a comprehensive energy monitoring system built on the Heltec WiFi LoRa 32 V4 platform. The system monitors AC power consumption using PZEM-004T sensors and pulse meters, provides real-time visualization through a web dashboard, stores historical data, transmits data via LoRa radio, and delivers intelligent notifications and energy-saving tips. The system must be robust, recovering from power loss while retaining data, and must operate reliably in embedded environments with limited resources.

## Glossary

- **Energy_Monitor**: The complete ESP32-based system including hardware and firmware
- **Pulse_Counter**: Hardware interrupt-based subsystem that counts pulses from the energy meter
- **PZEM_Reader**: Subsystem that communicates with PZEM-004T sensor via UART
- **Storage_Manager**: Subsystem managing non-volatile storage (LittleFS/SPIFFS) for configuration and historical data
- **Web_Server**: HTTP server providing dashboard and API endpoints
- **WebSocket_Handler**: Real-time bidirectional communication handler for live data updates
- **LoRa_Transmitter**: Subsystem managing LoRa radio communication
- **Price_Fetcher**: Subsystem that retrieves energy prices from external APIs
- **Notification_Engine**: Subsystem that evaluates conditions and triggers notifications
- **History_Manager**: Subsystem that stores and retrieves time-series energy data
- **Configuration**: Persistent settings including WiFi credentials, calibration values, and thresholds
- **Pulse_Constant**: User-configurable value representing pulses per kWh (e.g., 1000 pulses/kWh)
- **Energy_Accumulator**: Non-volatile counter storing total energy consumption in kWh
- **Historical_Record**: Time-stamped energy measurement stored for charting
- **LoRa_Packet**: Structured data transmission containing device_id, timestamp, energy, and status
- **Notification_Threshold**: User-configurable limit that triggers alerts
- **Energy_Tip**: Informational message providing energy-saving advice
- **Dashboard**: Web-based user interface displaying real-time and historical data
- **Settings_Page**: Web interface for configuring system parameters
- **Chart_Endpoint**: JSON API endpoint providing historical data for visualization
- **Price_Cache**: Stored energy price value used when API is unavailable
- **Acknowledgement_Protocol**: Optional LoRa handshake confirming packet receipt
- **Daily_Total**: Aggregated energy consumption for a 24-hour period
- **Hourly_Data**: Energy consumption recorded at hourly intervals
- **Instantaneous_Power**: Current power consumption calculated from pulse frequency
- **Peak_Hours**: Time periods with elevated energy prices
- **Consumption_Pattern**: Historical usage behavior used for anomaly detection
- **Status_Flags**: Bit field indicating system state (sensor valid, overpower, etc.)
- **Captive_Portal**: WiFi configuration interface presented when not connected
- **Budget_Tracker**: Subsystem monitoring energy spending against user-defined limits

## Requirements

### Requirement 1: Pulse Counting with Interrupts

**User Story:** As a user, I want the system to accurately count pulses from my energy meter using hardware interrupts, so that I can monitor energy consumption without polling overhead.

#### Acceptance Criteria

1. WHEN a pulse is detected on the configured GPIO pin, THE Pulse_Counter SHALL increment the pulse count within 10 microseconds
2. THE Pulse_Counter SHALL use hardware interrupts (not polling) to detect pulse edges
3. THE Pulse_Counter SHALL debounce pulse inputs to prevent false counts from electrical noise
4. WHEN the pulse count reaches the Pulse_Constant value, THE Pulse_Counter SHALL increment the Energy_Accumulator by 0.001 kWh
5. THE Pulse_Counter SHALL operate correctly at pulse frequencies up to 10 kHz
6. THE Pulse_Counter SHALL use atomic operations or critical sections to prevent race conditions when updating shared counters

### Requirement 2: Energy Accumulator Persistence

**User Story:** As a user, I want my total energy consumption to survive power outages and reboots, so that I don't lose historical data.

#### Acceptance Criteria

1. WHEN the Energy_Accumulator changes by more than 0.01 kWh, THE Storage_Manager SHALL write the updated value to non-volatile memory within 5 seconds
2. WHEN the Energy_Monitor boots, THE Storage_Manager SHALL restore the Energy_Accumulator from non-volatile memory
3. IF non-volatile memory is corrupted, THEN THE Storage_Manager SHALL initialize the Energy_Accumulator to zero and log an error
4. THE Storage_Manager SHALL use wear-leveling techniques to extend flash memory lifespan
5. THE Storage_Manager SHALL complete write operations within 100 milliseconds to prevent blocking other tasks

### Requirement 3: Pulse Constant Configuration

**User Story:** As a user, I want to configure the pulses-per-kWh constant for my specific meter, so that energy calculations are accurate for my hardware.

#### Acceptance Criteria

1. THE Settings_Page SHALL provide an input field for the Pulse_Constant value
2. THE Energy_Monitor SHALL accept Pulse_Constant values between 100 and 10000 pulses per kWh
3. WHEN the user submits a new Pulse_Constant, THE Storage_Manager SHALL validate and save the value to Configuration
4. WHEN the Pulse_Constant changes, THE Pulse_Counter SHALL apply the new value to subsequent calculations without requiring a reboot
5. THE Energy_Monitor SHALL display the current Pulse_Constant value on the Settings_Page

### Requirement 4: Energy API Endpoint

**User Story:** As a developer, I want a REST API endpoint that returns current and historical energy data in JSON format, so that I can integrate with external systems.

#### Acceptance Criteria

1. WHEN a GET request is made to /api/energy, THE Web_Server SHALL return a JSON response within 500 milliseconds
2. THE JSON response SHALL include fields: current_power_w, total_energy_kwh, voltage_v, current_a, timestamp_unix
3. WHEN a GET request is made to /api/energy/history, THE Web_Server SHALL return historical data as a JSON array
4. THE Web_Server SHALL require authentication (API token or HTTP Basic Auth) for all /api/energy endpoints
5. IF authentication fails, THEN THE Web_Server SHALL return HTTP 401 Unauthorized

### Requirement 5: Historical Data Storage

**User Story:** As a user, I want the system to store at least 30 days of daily energy totals and 7 days of hourly data, so that I can analyze my consumption patterns over time.

#### Acceptance Criteria

1. THE History_Manager SHALL store Daily_Total records for at least 30 days
2. THE History_Manager SHALL store Hourly_Data records for at least 7 days
3. WHEN storage capacity is exceeded, THE History_Manager SHALL delete the oldest records first (FIFO)
4. THE History_Manager SHALL write Historical_Records to non-volatile storage at the end of each hour
5. WHEN the Energy_Monitor boots, THE History_Manager SHALL load all Historical_Records from non-volatile storage
6. THE History_Manager SHALL store timestamps in Unix epoch format (seconds since 1970-01-01)

### Requirement 6: Historical Data API Endpoints

**User Story:** As a frontend developer, I want JSON endpoints that provide historical data in formats suitable for charting libraries, so that I can display energy usage graphs.

#### Acceptance Criteria

1. WHEN a GET request is made to /api/history/daily, THE Web_Server SHALL return an array of Daily_Total records
2. WHEN a GET request is made to /api/history/hourly, THE Web_Server SHALL return an array of Hourly_Data records
3. THE JSON response SHALL include fields: timestamp, energy_kwh, cost for each record
4. THE Web_Server SHALL support optional query parameters: start_date, end_date, limit
5. THE Web_Server SHALL return data sorted by timestamp in ascending order

### Requirement 7: Web Dashboard Auto-Refresh

**User Story:** As a user, I want the dashboard to automatically update with fresh data every 30 seconds, so that I see current information without manual refresh.

#### Acceptance Criteria

1. THE Dashboard SHALL use AJAX or WebSocket to fetch updated data every 30 seconds
2. THE Dashboard SHALL update displayed values without full page reload
3. WHEN the WebSocket connection is lost, THE Dashboard SHALL attempt to reconnect every 3 seconds
4. THE Dashboard SHALL display a visual indicator showing connection status (connected/disconnected)
5. WHEN new data arrives, THE Dashboard SHALL animate value transitions for improved user experience

### Requirement 8: Chart Visualization

**User Story:** As a user, I want to see my energy usage displayed as interactive charts, so that I can easily identify consumption trends.

#### Acceptance Criteria

1. THE Dashboard SHALL display at least one chart showing historical energy usage
2. THE Dashboard SHALL use a charting library (Chart.js or ECharts) to render visualizations
3. THE Dashboard SHALL provide selectable time periods: day, week, month
4. WHEN the user selects a time period, THE Dashboard SHALL fetch and display the corresponding data within 2 seconds
5. THE Dashboard SHALL display energy consumption in kWh on the Y-axis and time on the X-axis

### Requirement 9: Settings Page - Energy Price Configuration

**User Story:** As a user, I want to configure my energy price per kWh, so that the system can calculate accurate cost estimates.

#### Acceptance Criteria

1. THE Settings_Page SHALL provide an input field for manual energy price entry
2. THE Settings_Page SHALL provide an input field for energy price API endpoint URL
3. THE Energy_Monitor SHALL accept price values between 0.001 and 10.0 currency units per kWh
4. WHEN the user submits a new price, THE Storage_Manager SHALL save it to Configuration
5. THE Dashboard SHALL display the current energy price and use it for cost calculations

### Requirement 10: Energy Price API Integration

**User Story:** As a user, I want the system to automatically fetch current energy prices from my utility provider's API, so that cost calculations reflect real-time pricing.

#### Acceptance Criteria

1. WHEN the Price_Fetcher is configured with an API endpoint URL, THE Price_Fetcher SHALL attempt to fetch the price every 15 minutes
2. THE Price_Fetcher SHALL parse JSON responses containing a price field
3. WHEN the API request succeeds, THE Price_Fetcher SHALL update the Price_Cache with the new value
4. IF the API request fails, THEN THE Price_Fetcher SHALL use the manually configured price from Configuration
5. THE Price_Fetcher SHALL timeout API requests after 10 seconds to prevent blocking

### Requirement 11: Settings Page - LoRa Configuration

**User Story:** As a user, I want to configure LoRa radio parameters through the web interface, so that I can adapt to my network requirements without recompiling firmware.

#### Acceptance Criteria

1. THE Settings_Page SHALL provide input fields for: frequency_mhz, spreading_factor, bandwidth_khz, coding_rate, tx_power_dbm
2. THE Energy_Monitor SHALL validate LoRa parameters against hardware capabilities before saving
3. WHEN the user submits new LoRa parameters, THE Storage_Manager SHALL save them to Configuration
4. WHEN LoRa parameters change, THE LoRa_Transmitter SHALL apply the new settings before the next transmission
5. THE Settings_Page SHALL display the current LoRa configuration values

### Requirement 12: Settings Page - Notification Thresholds

**User Story:** As a user, I want to set thresholds that trigger notifications, so that I'm alerted to high consumption or unusual patterns.

#### Acceptance Criteria

1. THE Settings_Page SHALL provide input fields for: max_power_w, max_hourly_cost, peak_hour_start, peak_hour_end
2. THE Energy_Monitor SHALL accept threshold values within reasonable ranges (power: 100-22000W, cost: 0.01-1000)
3. WHEN the user submits new thresholds, THE Storage_Manager SHALL save them to Configuration
4. THE Notification_Engine SHALL use the configured thresholds to evaluate alert conditions
5. THE Settings_Page SHALL display the current threshold values

### Requirement 13: LoRa Packet Transmission

**User Story:** As a user, I want the system to transmit energy data via LoRa radio, so that I can receive measurements at a remote gateway.

#### Acceptance Criteria

1. THE LoRa_Transmitter SHALL send a LoRa_Packet every 5 minutes
2. THE LoRa_Packet SHALL contain fields: device_id (8 bytes), timestamp (4 bytes), energy_kwh (4 bytes), status_flags (2 bytes)
3. THE LoRa_Transmitter SHALL use non-blocking transmission to avoid interfering with Web_Server operations
4. WHEN a LoRa transmission completes, THE LoRa_Transmitter SHALL log the transmission status (success/failure)
5. THE LoRa_Transmitter SHALL operate on a separate RTOS task to prevent blocking the main loop

### Requirement 14: LoRa Packet Structure

**User Story:** As a system integrator, I want LoRa packets to follow a well-defined binary structure, so that I can parse them reliably at the gateway.

#### Acceptance Criteria

1. THE LoRa_Packet SHALL use little-endian byte order for multi-byte fields
2. THE device_id field SHALL contain a unique identifier for the Energy_Monitor
3. THE timestamp field SHALL contain Unix epoch time in seconds
4. THE energy_kwh field SHALL be encoded as a 32-bit floating-point value (IEEE 754)
5. THE status_flags field SHALL use bit 0 for sensor_valid, bit 1 for overpower_alert, bits 2-15 reserved

### Requirement 15: LoRa Acknowledgement Protocol (Optional)

**User Story:** As a user, I want optional acknowledgement of LoRa transmissions, so that I can verify the gateway received my data.

#### Acceptance Criteria

1. WHERE acknowledgement is enabled in Configuration, THE LoRa_Transmitter SHALL wait up to 2 seconds for an ACK packet after transmission
2. WHEN an ACK packet is received, THE LoRa_Transmitter SHALL mark the transmission as confirmed
3. IF no ACK is received within the timeout, THEN THE LoRa_Transmitter SHALL mark the transmission as unconfirmed
4. THE Dashboard SHALL display the timestamp and status of the last LoRa transmission
5. THE LoRa_Transmitter SHALL not retry failed transmissions (to conserve power and airtime)

### Requirement 16: High Power Notification

**User Story:** As a user, I want to receive a notification when my instantaneous power consumption exceeds a threshold, so that I can take action to reduce usage.

#### Acceptance Criteria

1. WHEN Instantaneous_Power exceeds the max_power_w threshold, THE Notification_Engine SHALL generate a high_power notification
2. THE Notification_Engine SHALL not generate duplicate notifications within 5 minutes of the same condition
3. THE Dashboard SHALL display the notification in a visible notification area
4. THE Notification_Engine SHALL include the current power value and threshold in the notification message
5. WHEN power drops below 90% of the threshold, THE Notification_Engine SHALL clear the high_power notification

### Requirement 17: Price Threshold Notification

**User Story:** As a user, I want to be notified when energy prices exceed my configured threshold, so that I can defer non-essential usage.

#### Acceptance Criteria

1. WHEN the current energy price exceeds the max_hourly_cost threshold, THE Notification_Engine SHALL generate a high_price notification
2. THE Notification_Engine SHALL check price thresholds whenever the Price_Cache is updated
3. THE Dashboard SHALL display the notification with the current price and threshold
4. THE Notification_Engine SHALL not generate duplicate high_price notifications within 15 minutes
5. WHEN the price drops below the threshold, THE Notification_Engine SHALL clear the high_price notification

### Requirement 18: Peak Hour Usage Notification

**User Story:** As a user, I want to be notified when I'm consuming significant power during peak pricing hours, so that I can shift usage to off-peak times.

#### Acceptance Criteria

1. WHEN the current time is within peak_hour_start and peak_hour_end AND Instantaneous_Power exceeds 50% of max_power_w, THE Notification_Engine SHALL generate a peak_usage notification
2. THE Notification_Engine SHALL evaluate peak hour conditions every minute
3. THE Dashboard SHALL display the notification with current power and the peak hour time range
4. THE Notification_Engine SHALL not generate duplicate peak_usage notifications within 10 minutes
5. WHEN usage drops below the threshold OR peak hours end, THE Notification_Engine SHALL clear the peak_usage notification

### Requirement 19: Energy Tips Display

**User Story:** As a user, I want to see rotating energy-saving tips on the dashboard, so that I can learn ways to reduce my consumption.

#### Acceptance Criteria

1. THE Dashboard SHALL display one Energy_Tip at a time in a designated area
2. THE Dashboard SHALL rotate to the next Energy_Tip every 30 seconds
3. THE Energy_Monitor SHALL store at least 10 Energy_Tips in a file on non-volatile storage
4. WHEN the Dashboard loads, THE Web_Server SHALL provide the list of Energy_Tips to the frontend
5. THE Energy_Tips SHALL be user-editable through a file in the LittleFS filesystem

### Requirement 20: Notification History

**User Story:** As a user, I want to see a list of recent notifications on the dashboard, so that I can review past alerts even if I wasn't watching the screen.

#### Acceptance Criteria

1. THE Dashboard SHALL display the 5 most recent notifications in a notification list
2. THE Notification_Engine SHALL store notifications with timestamps in memory
3. WHEN a new notification is generated, THE Notification_Engine SHALL add it to the notification history
4. THE Dashboard SHALL display each notification with its timestamp and message
5. THE Dashboard SHALL provide a visual indicator distinguishing active vs. cleared notifications

### Requirement 21: WiFi Configuration via Captive Portal

**User Story:** As a user, I want to configure WiFi credentials through a captive portal when the device is not connected, so that I can set up the device without USB serial access.

#### Acceptance Criteria

1. WHEN the Energy_Monitor cannot connect to the configured WiFi network within 10 seconds, THE Energy_Monitor SHALL start an access point
2. THE Energy_Monitor SHALL serve a Captive_Portal page at the default gateway address
3. THE Captive_Portal SHALL provide input fields for WiFi SSID and password
4. WHEN the user submits WiFi credentials, THE Storage_Manager SHALL save them to Configuration and reboot the device
5. THE Energy_Monitor SHALL display the AP SSID and password on the OLED display when in AP mode

### Requirement 22: System Robustness - Crash Recovery

**User Story:** As a user, I want the system to automatically recover from crashes and continue operating, so that my monitoring is not interrupted by transient errors.

#### Acceptance Criteria

1. WHEN the Energy_Monitor crashes, THE Energy_Monitor SHALL automatically reboot within 5 seconds
2. WHEN the Energy_Monitor reboots, THE Energy_Monitor SHALL restore Configuration and Energy_Accumulator from non-volatile storage
3. THE Energy_Monitor SHALL log crash information to non-volatile storage for debugging
4. THE Energy_Monitor SHALL use watchdog timers to detect and recover from hung tasks
5. THE Dashboard SHALL display the system uptime and last reboot reason

### Requirement 23: System Robustness - Power Loss Recovery

**User Story:** As a user, I want the system to retain all important data when power is lost, so that I don't lose energy measurements or configuration.

#### Acceptance Criteria

1. THE Storage_Manager SHALL commit Energy_Accumulator updates to non-volatile storage before acknowledging the write
2. THE Storage_Manager SHALL use atomic write operations to prevent partial writes during power loss
3. WHEN the Energy_Monitor boots after power loss, THE Energy_Monitor SHALL validate stored data using checksums
4. IF stored data is corrupted, THEN THE Storage_Manager SHALL attempt to recover from backup copies
5. THE Energy_Monitor SHALL continue normal operation within 10 seconds of power restoration

### Requirement 24: Web Server Performance

**User Story:** As a user, I want the web server to respond quickly even under load, so that the dashboard remains usable.

#### Acceptance Criteria

1. THE Web_Server SHALL respond to HTTP requests within 500 milliseconds under normal load
2. THE Web_Server SHALL handle at least 5 concurrent client connections
3. THE Web_Server SHALL use asynchronous request handling to prevent blocking
4. WHEN the Web_Server is under heavy load, THE Web_Server SHALL prioritize WebSocket messages over HTTP requests
5. THE Web_Server SHALL implement request timeouts to prevent resource exhaustion

### Requirement 25: PZEM Sensor Communication Reliability

**User Story:** As a user, I want the system to handle PZEM sensor communication errors gracefully, so that temporary glitches don't cause system failures.

#### Acceptance Criteria

1. WHEN the PZEM_Reader receives invalid data (NaN values), THE PZEM_Reader SHALL retry the read operation up to 3 times
2. IF 3 consecutive reads fail, THEN THE PZEM_Reader SHALL mark sensor data as invalid and log an error
3. WHEN sensor data is invalid for more than 10 seconds, THE PZEM_Reader SHALL reinitialize the UART connection
4. THE Dashboard SHALL display a clear error message when sensor data is invalid
5. THE OLED display SHALL show diagnostic information (GPIO pins, baud rate) when sensor errors occur

### Requirement 26: OLED Display Information

**User Story:** As a user, I want the OLED display to show key system information, so that I can monitor the device without accessing the web dashboard.

#### Acceptance Criteria

1. THE OLED display SHALL rotate between 3 pages: Power, Energy, System
2. THE OLED display SHALL update every 2 seconds
3. THE Power page SHALL display: voltage, current, power, power_factor
4. THE Energy page SHALL display: total_energy_kwh, hourly_cost, total_cost, frequency
5. THE System page SHALL display: battery_voltage, max_power_threshold, IP_address_or_AP_name, firmware_version

### Requirement 27: Battery Voltage Monitoring

**User Story:** As a user, I want to monitor the battery voltage, so that I know when the backup battery needs charging or replacement.

#### Acceptance Criteria

1. THE Energy_Monitor SHALL read battery voltage from the ADC every 1 second
2. THE Energy_Monitor SHALL apply the voltage divider scaling factor (4.9x) to calculate actual battery voltage
3. THE Dashboard SHALL display battery voltage with 0.01V precision
4. THE Dashboard SHALL display a battery percentage estimate based on voltage (3.0V = 0%, 4.2V = 100%)
5. WHEN battery voltage drops below 3.2V, THE Notification_Engine SHALL generate a low_battery notification

### Requirement 28: Security - API Authentication

**User Story:** As a user, I want API endpoints to require authentication, so that unauthorized users cannot access my energy data or change settings.

#### Acceptance Criteria

1. THE Web_Server SHALL require authentication for all /api endpoints except /api/provision
2. THE Web_Server SHALL support two authentication methods: HTTP Basic Auth and X-API-Token header
3. WHEN authentication fails, THE Web_Server SHALL return HTTP 401 Unauthorized
4. THE Web_Server SHALL generate a random API token on first boot and store it in Configuration
5. THE Energy_Monitor SHALL display the API token on the serial console and OLED display at boot

### Requirement 29: Security - WebSocket Authentication

**User Story:** As a user, I want WebSocket connections to require authentication, so that unauthorized clients cannot receive real-time data.

#### Acceptance Criteria

1. WHEN a WebSocket client connects, THE WebSocket_Handler SHALL require an authentication message before sending data
2. THE authentication message SHALL have the format: "auth:<token>"
3. WHEN authentication succeeds, THE WebSocket_Handler SHALL mark the client as authenticated
4. WHEN authentication fails, THE WebSocket_Handler SHALL close the connection with code 4001
5. THE WebSocket_Handler SHALL only send data to authenticated clients

### Requirement 30: Configuration Validation

**User Story:** As a developer, I want all configuration values to be validated before being saved, so that invalid settings don't cause system instability.

#### Acceptance Criteria

1. THE Storage_Manager SHALL validate all Configuration fields before writing to non-volatile storage
2. THE Storage_Manager SHALL clamp numeric values to valid ranges (e.g., price: 0.001-10.0)
3. THE Storage_Manager SHALL reject string fields exceeding maximum lengths (e.g., SSID: 32 chars)
4. WHEN validation fails, THE Storage_Manager SHALL return an error message describing the validation failure
5. THE Storage_Manager SHALL not modify Configuration if any field fails validation

### Requirement 31: JSON Configuration Parsing

**User Story:** As a developer, I want configuration to be stored in JSON format, so that it's human-readable and easy to debug.

#### Acceptance Criteria

1. THE Storage_Manager SHALL serialize Configuration to JSON format before writing to /config.json
2. THE Storage_Manager SHALL deserialize Configuration from JSON format when reading /config.json
3. WHEN JSON parsing fails, THE Storage_Manager SHALL log the error and use default Configuration values
4. THE JSON configuration SHALL be formatted with indentation for readability
5. THE Storage_Manager SHALL handle missing fields gracefully by using default values

### Requirement 32: JSON Configuration Round-Trip

**User Story:** As a developer, I want to ensure that configuration data survives serialization and deserialization without loss, so that settings are preserved accurately.

#### Acceptance Criteria

1. FOR ALL valid Configuration objects, THE Storage_Manager SHALL produce equivalent Configuration after save-load cycle
2. THE Storage_Manager SHALL preserve numeric precision to at least 3 decimal places for floating-point values
3. THE Storage_Manager SHALL preserve string values exactly (no truncation or encoding changes)
4. THE Storage_Manager SHALL preserve boolean values exactly
5. THE Storage_Manager SHALL handle special characters in string fields (quotes, backslashes) correctly

### Requirement 33: LoRa Packet Serialization

**User Story:** As a system integrator, I want LoRa packets to be serialized correctly, so that the gateway can parse them reliably.

#### Acceptance Criteria

1. THE LoRa_Transmitter SHALL serialize LoRa_Packet fields in the specified byte order
2. THE LoRa_Transmitter SHALL produce packets of exactly 18 bytes (8+4+4+2)
3. THE LoRa_Transmitter SHALL use IEEE 754 single-precision format for floating-point fields
4. THE LoRa_Transmitter SHALL use little-endian byte order for all multi-byte fields
5. FOR ALL valid LoRa_Packet objects, deserializing a serialized packet SHALL produce an equivalent packet

### Requirement 34: Historical Data JSON Serialization

**User Story:** As a frontend developer, I want historical data API responses to be valid JSON, so that I can parse them reliably in JavaScript.

#### Acceptance Criteria

1. THE Web_Server SHALL produce valid JSON for all /api/history endpoints
2. THE Web_Server SHALL escape special characters in string fields according to JSON specification
3. THE Web_Server SHALL represent timestamps as integers (Unix epoch seconds)
4. THE Web_Server SHALL represent energy and cost values as numbers with at least 3 decimal places
5. FOR ALL Historical_Record arrays, parsing the JSON response SHALL produce an equivalent data structure

### Requirement 35: Pulse Counter Invariants

**User Story:** As a developer, I want the pulse counter to maintain mathematical invariants, so that energy calculations are always consistent.

#### Acceptance Criteria

1. THE Pulse_Counter SHALL maintain the invariant: Energy_Accumulator = pulse_count / Pulse_Constant (within 0.001 kWh)
2. THE Pulse_Counter SHALL ensure pulse_count never decreases except when explicitly reset
3. THE Pulse_Counter SHALL ensure Energy_Accumulator never decreases except when explicitly reset
4. WHEN Pulse_Constant changes, THE Pulse_Counter SHALL recalculate Energy_Accumulator to maintain consistency
5. THE Pulse_Counter SHALL use atomic operations to ensure invariants hold even under concurrent access

### Requirement 36: Storage Space Management

**User Story:** As a user, I want the system to manage storage space efficiently, so that it doesn't run out of space and crash.

#### Acceptance Criteria

1. THE Storage_Manager SHALL monitor available filesystem space
2. WHEN available space drops below 10%, THE Storage_Manager SHALL delete the oldest Historical_Records
3. THE Storage_Manager SHALL reserve at least 50KB for Configuration and system files
4. THE Storage_Manager SHALL log a warning when storage space is low
5. THE Dashboard SHALL display available storage space as a percentage

### Requirement 37: Time Synchronization

**User Story:** As a user, I want the system to maintain accurate time, so that timestamps in historical data are correct.

#### Acceptance Criteria

1. WHEN the Energy_Monitor connects to WiFi, THE Energy_Monitor SHALL synchronize time using NTP
2. THE Energy_Monitor SHALL retry NTP synchronization every hour if the initial attempt fails
3. THE Energy_Monitor SHALL use UTC timezone for all internal timestamps
4. THE Dashboard SHALL display timestamps in the user's local timezone
5. WHEN NTP synchronization fails, THE Energy_Monitor SHALL log a warning and continue using the RTC

### Requirement 38: Firmware Version Display

**User Story:** As a user, I want to see the firmware version on the dashboard and OLED display, so that I know which version is running.

#### Acceptance Criteria

1. THE Dashboard SHALL display the firmware version in the format "vX.Y.Z"
2. THE OLED System page SHALL display the firmware version
3. THE /api endpoint SHALL include a "fw" field with the firmware version
4. THE firmware version SHALL be defined as a compile-time constant
5. THE Energy_Monitor SHALL log the firmware version to the serial console at boot

### Requirement 39: LED Status Indication

**User Story:** As a user, I want the LED to indicate system status, so that I can quickly assess the device state without the dashboard.

#### Acceptance Criteria

1. WHEN sensor data is invalid, THE LED SHALL blink at 5 Hz
2. WHEN power exceeds max_power_w threshold, THE LED SHALL blink at 5 Hz
3. WHEN the system is operating normally, THE LED SHALL remain solid on
4. WHEN the Energy_Monitor is in AP mode, THE LED SHALL blink at 1 Hz
5. THE LED SHALL update its state every 200 milliseconds

### Requirement 40: Documentation and Code Comments

**User Story:** As a developer, I want the code to include clear comments explaining key sections, so that I can understand and maintain the system.

#### Acceptance Criteria

1. THE source code SHALL include header comments for each major subsystem explaining its purpose
2. THE source code SHALL include inline comments for complex algorithms (e.g., pulse counting, LoRa packet serialization)
3. THE source code SHALL include comments explaining hardware-specific constants (GPIO pins, timing values)
4. THE source code SHALL include a README file explaining the overall architecture
5. THE source code SHALL include comments referencing the datasheet for hardware-specific code

## Property-Based Testing Considerations

The following properties should be tested using property-based testing frameworks:

1. **Round-Trip Properties**:
   - Configuration serialization: `deserialize(serialize(config)) == config`
   - LoRa packet serialization: `deserialize(serialize(packet)) == packet`
   - JSON API responses: `parse(stringify(data)) == data`

2. **Invariants**:
   - Pulse counter: `energy_kwh == pulse_count / pulse_constant` (within tolerance)
   - Storage space: `used_space + free_space == total_space`
   - Historical records: `records are sorted by timestamp in ascending order`

3. **Idempotence**:
   - Configuration save: `save(config); save(config)` produces same result as `save(config)`
   - Energy reset: `reset(); reset()` produces same result as `reset()`

4. **Metamorphic Properties**:
   - Historical data filtering: `len(filter(records, start, end)) <= len(records)`
   - Notification deduplication: `count(notifications) <= count(events)`

5. **Error Conditions**:
   - Invalid configuration values are rejected
   - Corrupted storage data is detected and handled
   - Network timeouts don't cause crashes
   - Sensor communication errors don't cause system failures

6. **Confluence**:
   - Configuration updates can be applied in any order and produce the same final state
   - Historical records can be inserted in any order and produce the same sorted result

7. **Model-Based Testing**:
   - Pulse counting: Compare interrupt-based implementation against simple counter model
   - Energy accumulation: Compare optimized implementation against straightforward calculation
