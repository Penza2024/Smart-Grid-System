# Design Document: ESP32 Energy Monitor Pro

## Overview

The ESP32 Energy Monitor Pro is a comprehensive embedded energy monitoring system built on the Heltec WiFi LoRa 32 V4 platform. The system combines multiple input sources (pulse counting and PZEM-004T UART sensor), provides real-time web visualization, stores historical data in flash memory, transmits data via LoRa radio, and delivers intelligent notifications based on configurable thresholds.

### Key Design Goals

1. **Reliability**: Survive power loss, crashes, and sensor failures without data loss
2. **Real-time Performance**: Respond to pulses within microseconds using hardware interrupts
3. **Resource Efficiency**: Operate within ESP32-S3 memory and flash constraints
4. **Extensibility**: Support future features through modular architecture
5. **Security**: Protect data and configuration with authentication

### System Context

The system operates in a residential or commercial electrical panel environment, monitoring AC power consumption. It interfaces with:
- Energy meters providing pulse outputs (1000-10000 pulses/kWh)
- PZEM-004T sensors providing voltage, current, power, and energy measurements
- WiFi networks for web dashboard access
- LoRa gateways for remote data collection
- External energy price APIs for cost calculations

## Architecture

### High-Level Architecture

The system follows a layered architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                     User Interfaces                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Web Dashboard│  │ OLED Display │  │  LED Status  │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
└─────────┼──────────────────┼──────────────────┼─────────────┘
          │                  │                  │
┌─────────┼──────────────────┼──────────────────┼─────────────┐
│         │    Application Layer                │              │
│  ┌──────▼───────┐  ┌──────▼───────┐  ┌───────▼──────┐      │
│  │ Web Server   │  │ Notification │  │ UI Manager   │      │
│  │ (AsyncWeb)   │  │   Engine     │  │              │      │
│  └──────┬───────┘  └──────┬───────┘  └──────────────┘      │
│         │                  │                                 │
│  ┌──────▼──────────────────▼───────┐  ┌──────────────┐     │
│  │      Business Logic Layer        │  │ Price Fetcher│     │
│  │  - Energy Calculations           │  │              │     │
│  │  - Cost Calculations             │  └──────┬───────┘     │
│  │  - Threshold Evaluation          │         │             │
│  └──────┬───────────────────────────┘         │             │
└─────────┼─────────────────────────────────────┼─────────────┘
          │                                     │
┌─────────┼─────────────────────────────────────┼─────────────┐
│         │      Data Management Layer          │              │
│  ┌──────▼───────┐  ┌──────────────┐  ┌───────▼──────┐      │
│  │   History    │  │ Configuration│  │ Price Cache  │      │
│  │   Manager    │  │   Manager    │  │              │      │
│  └──────┬───────┘  └──────┬───────┘  └──────────────┘      │
│         │                  │                                 │
│  ┌──────▼──────────────────▼───────┐                        │
│  │    Storage Manager (LittleFS)   │                        │
│  └──────┬───────────────────────────┘                        │
└─────────┼──────────────────────────────────────────────────┘
          │
┌─────────┼──────────────────────────────────────────────────┐
│         │         Hardware Abstraction Layer                │
│  ┌──────▼───────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ Pulse Counter│  │ PZEM Reader  │  │LoRa Transmit │     │
│  │  (Interrupt) │  │   (UART)     │  │              │     │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘     │
└─────────┼──────────────────┼──────────────────┼────────────┘
          │                  │                  │
┌─────────▼──────────────────▼──────────────────▼────────────┐
│                      Hardware Layer                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ GPIO (Pulse) │  │ UART2 (PZEM) │  │ SPI (LoRa)   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ I2C (OLED)   │  │ ADC (Battery)│  │ WiFi Radio   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

### Concurrency Model

The system uses FreeRTOS tasks for concurrent operation:

```
Core 0 (Protocol CPU):
  - Task: WebSocket Sender (Priority 1, 1s period)
  - Task: OLED Updater (Priority 1, 2s period)
  - Main Loop: WiFi handler, LED updater, WS cleanup

Core 1 (Application CPU):
  - Task: Sensor Reader (Priority 2, 1s period)
  - ISR: Pulse Counter (Highest priority)

Synchronization:
  - portMUX_TYPE for sensor data (critical sections)
  - Atomic operations for pulse counter
  - Queue for notifications (future enhancement)
```

### Data Flow

```
Pulse Input ──ISR──> Pulse Counter ──> Energy Accumulator ──> Storage
                                              │
                                              ├──> WebSocket
                                              ├──> OLED Display
                                              ├──> History Manager
                                              └──> Notification Engine

PZEM Sensor ──UART──> PZEM Reader ──> Sensor Data ──> Storage
                                            │
                                            ├──> WebSocket
                                            ├──> OLED Display
                                            └──> API Endpoints

Price API ──HTTP──> Price Fetcher ──> Price Cache ──> Storage
                                            │
                                            ├──> Cost Calculations
                                            └──> Notification Engine

Energy Data ──> LoRa Transmitter ──LoRa Radio──> Gateway
```

## Components and Interfaces

### 1. Pulse Counter (Hardware Interrupt)

**Purpose**: Accurately count pulses from energy meter with microsecond-level response time.

**Interface**:
```cpp
class PulseCounter {
public:
    void init(uint8_t gpio_pin, uint32_t pulses_per_kwh);
    void reset();
    uint64_t getPulseCount();
    float getEnergyKwh();
    void setPulsesPerKwh(uint32_t value);
    
private:
    static void IRAM_ATTR pulseISR();
    static volatile uint64_t pulse_count;
    static uint32_t pulses_per_kwh;
    static uint32_t last_pulse_time;  // for debouncing
};
```

**Implementation Notes**:
- ISR must be in IRAM for fast execution
- Use `portENTER_CRITICAL_ISR()` for atomic updates
- Debounce: ignore pulses within 100μs of previous pulse
- Energy calculation: `energy_kwh = pulse_count / pulses_per_kwh`

**Research**: ESP32 interrupt handling best practices
- ESP32 supports edge-triggered interrupts on any GPIO
- ISR execution time should be < 10μs for reliable operation
- Use `gpio_install_isr_service()` for efficient interrupt handling
- Critical sections in ISR use `portENTER_CRITICAL_ISR()` instead of `portENTER_CRITICAL()`

### 2. PZEM Reader (UART Communication)

**Purpose**: Read voltage, current, power, energy, power factor, and frequency from PZEM-004T sensor.

**Interface**:
```cpp
class PZEMReader {
public:
    void init(uint8_t rx_pin, uint8_t tx_pin);
    bool readSensor(SensorData& data);
    void resetEnergy();
    bool isValid();
    
private:
    PZEM004Tv30 pzem;
    uint8_t error_count;
    void reinitUART();
};
```

**Error Handling Strategy**:
1. Retry failed reads up to 3 times
2. After 3 consecutive failures, mark data as invalid
3. After 10 consecutive failures, reinitialize UART
4. Apply exponential moving average to power readings for stability

### 3. Storage Manager (LittleFS)

**Purpose**: Manage persistent storage of configuration, energy accumulator, and historical data.

**Interface**:
```cpp
class StorageManager {
public:
    bool init();
    bool loadConfig(Config& config);
    bool saveConfig(const Config& config);
    bool loadEnergyAccumulator(float& energy_kwh);
    bool saveEnergyAccumulator(float energy_kwh);
    bool appendHistoricalRecord(const HistoricalRecord& record);
    bool loadHistoricalRecords(std::vector<HistoricalRecord>& records, 
                                time_t start, time_t end);
    uint32_t getAvailableSpace();
    
private:
    bool validateConfig(const Config& config);
    bool writeAtomic(const char* path, const char* data, size_t len);
};
```

**Storage Layout**:
```
/config.json          - System configuration (1-2 KB)
/energy.dat           - Energy accumulator with checksum (16 bytes)
/history/daily/       - Daily totals (30 files × 100 bytes = 3 KB)
/history/hourly/      - Hourly data (168 files × 50 bytes = 8.4 KB)
/tips.json            - Energy saving tips (2-5 KB)
/crash.log            - Crash information (1 KB)
```

**Atomic Write Strategy**:
1. Write to temporary file (e.g., `/config.json.tmp`)
2. Sync to ensure data is on flash
3. Rename temporary file to target file (atomic operation)
4. This prevents corruption if power is lost during write

### 4. History Manager

**Purpose**: Store and retrieve time-series energy data for charting.

**Interface**:
```cpp
struct HistoricalRecord {
    time_t timestamp;      // Unix epoch seconds
    float energy_kwh;      // Energy consumed in period
    float cost;            // Cost in currency units
};

class HistoryManager {
public:
    void init(StorageManager* storage);
    void recordHourly(float energy_kwh, float price);
    void recordDaily(float energy_kwh, float price);
    std::vector<HistoricalRecord> getHourlyData(time_t start, time_t end);
    std::vector<HistoricalRecord> getDailyData(time_t start, time_t end);
    void pruneOldRecords();
    
private:
    StorageManager* storage;
    time_t last_hourly_record;
    time_t last_daily_record;
};
```

**Storage Strategy**:
- Hourly records: Store in files named `/history/hourly/YYYYMMDDHH.json`
- Daily records: Store in files named `/history/daily/YYYYMMDD.json`
- Prune records older than retention period on startup and daily
- Use circular buffer in RAM for last 24 hours (fast access)

### 5. Web Server (ESPAsyncWebServer)

**Purpose**: Serve dashboard, handle API requests, and manage WebSocket connections.

**API Endpoints**:

```
GET  /                      - Dashboard HTML
GET  /setup                 - WiFi configuration page (captive portal)
GET  /api                   - Current sensor data (JSON)
GET  /api/energy            - Current energy data (JSON)
GET  /api/energy/history    - Historical energy data (JSON)
GET  /api/history/daily     - Daily totals (JSON)
GET  /api/history/hourly    - Hourly data (JSON)
POST /api/provision         - WiFi credentials (requires token)
POST /api/reset-energy      - Reset PZEM energy counter (requires auth)
GET  /api/supabase          - Fetch data from Supabase (placeholder)

WebSocket /ws               - Real-time data stream
```

**Authentication**:
- API endpoints: HTTP Basic Auth OR X-API-Token header
- WebSocket: Send `auth:<token>` message after connection
- Token generated on first boot and stored in config
- Provision endpoint requires token (printed on serial/OLED)

**WebSocket Protocol**:
```
Client -> Server:
  "auth:<token>"           - Authenticate
  "get"                    - Request current data
  "price:<value>"          - Update energy price
  "maxpow:<value>"         - Update max power threshold
  "name:<value>"           - Update device name
  "wifi:<ssid>|<password>" - Update WiFi credentials (reboots)

Server -> Client:
  {"auth":"ok"}            - Authentication successful
  {"auth":"fail"}          - Authentication failed
  {"error":"message"}      - Error occurred
  {"ok":"message"}         - Command successful
  {sensor data}            - Current readings (sent every 1s)
```

### 6. LoRa Transmitter

**Purpose**: Transmit energy data to remote gateway via LoRa radio.

**Interface**:
```cpp
struct LoRaPacket {
    uint8_t device_id[8];   // Unique device identifier
    uint32_t timestamp;     // Unix epoch seconds
    float energy_kwh;       // Total energy consumed
    uint16_t status_flags;  // Bit 0: sensor_valid, Bit 1: overpower
};

class LoRaTransmitter {
public:
    void init(const LoRaConfig& config);
    bool sendPacket(const LoRaPacket& packet);
    bool waitForAck(uint32_t timeout_ms);
    void updateConfig(const LoRaConfig& config);
    
private:
    void serializePacket(const LoRaPacket& packet, uint8_t* buffer);
    bool deserializeAck(const uint8_t* buffer, size_t len);
};
```

**Packet Format** (18 bytes total):
```
Offset | Size | Field         | Type    | Endianness
-------|------|---------------|---------|------------
0      | 8    | device_id     | uint8[] | N/A
8      | 4    | timestamp     | uint32  | Little
12     | 4    | energy_kwh    | float   | Little (IEEE 754)
16     | 2    | status_flags  | uint16  | Little
```

**Transmission Strategy**:
- Send packet every 5 minutes
- Use separate RTOS task to avoid blocking main loop
- Optional ACK: wait up to 2 seconds for acknowledgement
- Log transmission status (success/failure) to serial
- Do not retry failed transmissions (conserve airtime)

**Research**: LoRa configuration for ESP32
- Heltec WiFi LoRa 32 V4 uses SX1262 LoRa chip
- Typical configuration: 915 MHz (US), SF7-SF12, BW 125 kHz
- Higher spreading factor = longer range but slower data rate
- Recommended for energy monitoring: SF9, BW 125 kHz, CR 4/5
- Expected range: 2-5 km line-of-sight, 500m-1km urban

### 7. Notification Engine

**Purpose**: Evaluate conditions and generate notifications based on thresholds.

**Interface**:
```cpp
enum NotificationType {
    HIGH_POWER,
    HIGH_PRICE,
    PEAK_USAGE,
    LOW_BATTERY,
    SENSOR_ERROR
};

struct Notification {
    NotificationType type;
    time_t timestamp;
    String message;
    bool active;
};

class NotificationEngine {
public:
    void init();
    void evaluate(const SensorData& sensor, const Config& config, float price);
    std::vector<Notification> getActiveNotifications();
    std::vector<Notification> getRecentNotifications(size_t count);
    
private:
    std::vector<Notification> notifications;
    time_t last_notification_time[5];  // One per type
    void addNotification(NotificationType type, const String& message);
    void clearNotification(NotificationType type);
    bool shouldNotify(NotificationType type, uint32_t cooldown_seconds);
};
```

**Notification Logic**:

1. **High Power**: 
   - Trigger: `power > max_power_w`
   - Cooldown: 5 minutes
   - Clear: `power < 0.9 * max_power_w`

2. **High Price**:
   - Trigger: `price > max_hourly_cost`
   - Cooldown: 15 minutes
   - Clear: `price <= max_hourly_cost`

3. **Peak Usage**:
   - Trigger: `current_time in [peak_start, peak_end] AND power > 0.5 * max_power_w`
   - Cooldown: 10 minutes
   - Clear: `power < 0.5 * max_power_w OR current_time not in peak hours`

4. **Low Battery**:
   - Trigger: `battery_voltage < 3.2V`
   - Cooldown: 30 minutes
   - Clear: `battery_voltage > 3.4V`

5. **Sensor Error**:
   - Trigger: `sensor.valid == false for > 10 seconds`
   - Cooldown: 5 minutes
   - Clear: `sensor.valid == true`

### 8. Price Fetcher

**Purpose**: Retrieve current energy prices from external API.

**Interface**:
```cpp
class PriceFetcher {
public:
    void init(const String& api_url);
    void fetch();
    float getCurrentPrice();
    bool isValid();
    time_t getLastUpdate();
    
private:
    String api_url;
    float cached_price;
    time_t last_update;
    bool valid;
    void parseResponse(const String& json);
};
```

**Fetch Strategy**:
- Attempt fetch every 15 minutes
- Timeout after 10 seconds
- On success: update price cache and save to storage
- On failure: use manually configured price from config
- Parse JSON response looking for "price" field

## Data Models

### Configuration Structure

```cpp
struct Config {
    // Energy monitoring
    float price;                    // Currency per kWh (0.001 - 10.0)
    float maxPower;                 // Watts (100 - 22000)
    uint32_t pulsesPerKwh;          // Pulses per kWh (100 - 10000)
    
    // Network
    String wifiSSID;                // WiFi network name (max 32 chars)
    String wifiPass;                // WiFi password (max 64 chars)
    String apPass;                  // AP mode password (min 8 chars)
    
    // Security
    String apiUser;                 // API username (default: "admin")
    String apiPass;                 // API password (auto-generated)
    String wsToken;                 // WebSocket token (auto-generated)
    
    // LoRa
    float loraFreq;                 // MHz (e.g., 915.0)
    uint8_t loraSF;                 // Spreading factor (7-12)
    uint32_t loraBW;                // Bandwidth in Hz (125000, 250000, 500000)
    uint8_t loraCR;                 // Coding rate (5-8)
    int8_t loraTxPower;             // TX power in dBm (2-20)
    bool loraAckEnabled;            // Wait for acknowledgement
    
    // Notifications
    float maxHourlyCost;            // Currency per hour
    uint8_t peakHourStart;          // Hour (0-23)
    uint8_t peakHourEnd;            // Hour (0-23)
    
    // Price API
    String priceApiUrl;             // URL for price fetching
    
    // Device
    String deviceName;              // Display name (max 32 chars)
    uint8_t deviceId[8];            // Unique identifier
};
```

### Sensor Data Structure

```cpp
struct SensorData {
    float voltage;      // Volts (V)
    float current;      // Amperes (A)
    float power;        // Watts (W)
    float energy;       // Kilowatt-hours (kWh)
    float pf;           // Power factor (0.0 - 1.0)
    float freq;         // Frequency (Hz)
    float vbat;         // Battery voltage (V)
    bool valid;         // Data validity flag
};
```

### Historical Record Structure

```cpp
struct HistoricalRecord {
    time_t timestamp;   // Unix epoch seconds
    float energy_kwh;   // Energy consumed in period
    float cost;         // Cost in currency units
};
```

### JSON Serialization Formats

**Configuration** (`/config.json`):
```json
{
  "price": 0.15,
  "maxPower": 2200.0,
  "pulsesPerKwh": 1000,
  "name": "EnergyMonitor",
  "wifiSSID": "MyNetwork",
  "wifiPass": "password123",
  "apPass": "12345678",
  "apiUser": "admin",
  "apiPass": "generated_password",
  "wsToken": "generated_token_32_chars",
  "loraFreq": 915.0,
  "loraSF": 9,
  "loraBW": 125000,
  "loraCR": 5,
  "loraTxPower": 14,
  "loraAckEnabled": false,
  "maxHourlyCost": 0.50,
  "peakHourStart": 16,
  "peakHourEnd": 21,
  "priceApiUrl": "https://api.example.com/price",
  "deviceName": "Home Monitor",
  "deviceId": "0123456789ABCDEF"
}
```

**API Response** (`/api` and `/api/energy`):
```json
{
  "fw": "4.1.0",
  "name": "EnergyMonitor",
  "voltage": 120.5,
  "current": 8.234,
  "power": 992.3,
  "energy": 145.678,
  "pf": 0.98,
  "freq": 60.0,
  "vbat": 3.85,
  "valid": true,
  "price": 0.15,
  "cost_h": 0.1488,
  "cost_total": 21.85,
  "max_power": 2200.0,
  "ap_mode": false
}
```

**Historical Data** (`/api/history/hourly` and `/api/history/daily`):
```json
[
  {
    "timestamp": 1704067200,
    "energy_kwh": 1.234,
    "cost": 0.185
  },
  {
    "timestamp": 1704070800,
    "energy_kwh": 0.987,
    "cost": 0.148
  }
]
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Categories

The correctness properties are organized into categories based on the type of guarantee they provide:

1. **Round-Trip Properties**: Data survives serialization/deserialization
2. **Invariants**: Relationships that always hold
3. **Idempotence**: Operations produce same result when repeated
4. **Monotonicity**: Values only change in one direction
5. **Bounds**: Values stay within valid ranges
6. **Ordering**: Data maintains correct sequence
7. **Error Handling**: System handles failures gracefully

### P1: Configuration Round-Trip Property

**Property**: For all valid Config objects, deserializing a serialized config produces an equivalent config.

```
∀ config ∈ ValidConfigs:
  deserialize(serialize(config)) ≈ config
```

**Test Strategy**: Generate random valid configurations, serialize to JSON, deserialize, and compare.

**Tolerance**: Floating-point values within 0.001, strings exact match, booleans exact match.

**Testability**: HIGH - Pure function, no side effects, easy to generate test cases.

### P2: LoRa Packet Round-Trip Property

**Property**: For all valid LoRa packets, deserializing a serialized packet produces an equivalent packet.

```
∀ packet ∈ ValidLoRaPackets:
  deserialize(serialize(packet)) == packet
```

**Test Strategy**: Generate random valid packets, serialize to binary, deserialize, and compare byte-by-byte.

**Tolerance**: Exact match for all fields (binary format).

**Testability**: HIGH - Pure function, deterministic, easy to verify.

### P3: Historical Data Round-Trip Property

**Property**: For all valid historical record arrays, parsing a stringified JSON response produces equivalent data.

```
∀ records ∈ ValidHistoricalRecords:
  parseJSON(stringifyJSON(records)) ≈ records
```

**Test Strategy**: Generate random record arrays, stringify to JSON, parse, and compare.

**Tolerance**: Timestamps exact match, energy/cost within 0.001.

**Testability**: HIGH - Pure function, no external dependencies.

### P4: Pulse Counter Invariant

**Property**: The energy accumulator always equals pulse count divided by pulse constant (within tolerance).

```
∀ t ∈ Time:
  |energy_kwh(t) - pulse_count(t) / pulse_constant(t)| ≤ 0.001
```

**Test Strategy**: Monitor pulse counter and energy accumulator over time, verify invariant holds after each pulse.

**Tolerance**: 0.001 kWh (accounts for rounding).

**Testability**: MEDIUM - Requires hardware simulation or mock pulse generator.

### P5: Pulse Count Monotonicity

**Property**: Pulse count never decreases except when explicitly reset.

```
∀ t1, t2 ∈ Time where t1 < t2 ∧ ¬reset_occurred(t1, t2):
  pulse_count(t2) ≥ pulse_count(t1)
```

**Test Strategy**: Monitor pulse count over time, verify it never decreases without reset.

**Testability**: MEDIUM - Requires time-series monitoring.

### P6: Energy Accumulator Monotonicity

**Property**: Energy accumulator never decreases except when explicitly reset.

```
∀ t1, t2 ∈ Time where t1 < t2 ∧ ¬reset_occurred(t1, t2):
  energy_kwh(t2) ≥ energy_kwh(t1)
```

**Test Strategy**: Monitor energy accumulator over time, verify it never decreases without reset.

**Testability**: MEDIUM - Requires time-series monitoring.

### P7: Configuration Validation Bounds

**Property**: All configuration values stay within valid ranges after validation.

```
∀ config ∈ Configs:
  validate(config) ⟹
    0.001 ≤ config.price ≤ 10.0 ∧
    100 ≤ config.maxPower ≤ 22000 ∧
    100 ≤ config.pulsesPerKwh ≤ 10000 ∧
    len(config.wifiSSID) ≤ 32 ∧
    len(config.wifiPass) ≤ 64 ∧
    len(config.apPass) ≥ 8 ∧
    7 ≤ config.loraSF ≤ 12 ∧
    0 ≤ config.peakHourStart ≤ 23 ∧
    0 ≤ config.peakHourEnd ≤ 23
```

**Test Strategy**: Generate random configs (including invalid ones), validate, verify all pass validation are within bounds.

**Testability**: HIGH - Pure validation function.

### P8: Historical Records Ordering

**Property**: Historical records are always sorted by timestamp in ascending order.

```
∀ records ∈ HistoricalRecords:
  ∀ i, j where 0 ≤ i < j < len(records):
    records[i].timestamp ≤ records[j].timestamp
```

**Test Strategy**: Retrieve historical data from API, verify timestamps are sorted.

**Testability**: HIGH - Easy to verify from API responses.

### P9: Storage Space Conservation

**Property**: Used space plus free space equals total space (within filesystem overhead).

```
∀ t ∈ Time:
  |used_space(t) + free_space(t) - total_space| ≤ overhead
```

**Test Strategy**: Query filesystem stats, verify sum equals total capacity.

**Tolerance**: Allow 5% overhead for filesystem metadata.

**Testability**: MEDIUM - Requires filesystem access.

### P10: Configuration Save Idempotence

**Property**: Saving the same configuration twice produces the same result as saving once.

```
∀ config ∈ ValidConfigs:
  save(config); save(config) ≡ save(config)
```

**Test Strategy**: Save config, read back, save again, read back, verify both reads are identical.

**Testability**: HIGH - Easy to test with filesystem.

### P11: Energy Reset Idempotence

**Property**: Resetting energy twice produces the same result as resetting once.

```
reset(); reset() ≡ reset()
```

**Test Strategy**: Reset energy, verify it's zero, reset again, verify still zero.

**Testability**: HIGH - Simple state check.

### P12: Historical Data Filtering

**Property**: Filtering historical records never increases the count.

```
∀ records, start, end:
  len(filter(records, start, end)) ≤ len(records)
```

**Test Strategy**: Generate record arrays, apply various filters, verify count never increases.

**Testability**: HIGH - Pure function.

### P13: Notification Deduplication

**Property**: Number of notifications never exceeds number of triggering events.

```
∀ events ∈ Events:
  count(notifications(events)) ≤ count(events)
```

**Test Strategy**: Generate event sequences, verify notification count respects cooldown periods.

**Testability**: MEDIUM - Requires time simulation.

### P14: API Response Time Bound

**Property**: API endpoints respond within 500ms under normal load.

```
∀ request ∈ APIRequests:
  response_time(request) ≤ 500ms
```

**Test Strategy**: Send API requests, measure response time, verify within bound.

**Testability**: MEDIUM - Requires performance testing.

### P15: WebSocket Reconnection

**Property**: Dashboard reconnects within 3 seconds after connection loss.

```
∀ disconnect_event:
  reconnect_time(disconnect_event) ≤ 3000ms
```

**Test Strategy**: Simulate connection loss, measure time to reconnection.

**Testability**: MEDIUM - Requires network simulation.

### P16: Pulse Debouncing

**Property**: Pulses within 100μs of previous pulse are ignored.

```
∀ pulse1, pulse2:
  time(pulse2) - time(pulse1) < 100μs ⟹ ¬counted(pulse2)
```

**Test Strategy**: Generate rapid pulse sequences, verify only properly spaced pulses are counted.

**Testability**: MEDIUM - Requires high-precision timing.

### P17: PZEM Retry Logic

**Property**: PZEM reader retries up to 3 times before marking data invalid.

```
∀ read_attempt:
  failures < 3 ⟹ retry(read_attempt) ∧
  failures ≥ 3 ⟹ mark_invalid()
```

**Test Strategy**: Simulate PZEM failures, verify retry count and invalid marking.

**Testability**: HIGH - Easy to mock PZEM responses.

### P18: Atomic Write Safety

**Property**: Power loss during write never corrupts existing data.

```
∀ write_operation, power_loss_time:
  power_loss_during(write_operation, power_loss_time) ⟹
    data_after_reboot ∈ {data_before_write, data_after_write}
```

**Test Strategy**: Simulate power loss at various points during write, verify data integrity.

**Testability**: LOW - Difficult to simulate power loss reliably.

### P19: LoRa Packet Size

**Property**: All LoRa packets are exactly 18 bytes.

```
∀ packet ∈ LoRaPackets:
  len(serialize(packet)) == 18
```

**Test Strategy**: Generate random packets, serialize, verify length.

**Testability**: HIGH - Simple length check.

### P20: Timestamp Validity

**Property**: All timestamps are valid Unix epoch values (positive integers).

```
∀ record ∈ HistoricalRecords:
  record.timestamp > 0 ∧ record.timestamp < 2^31
```

**Test Strategy**: Retrieve historical data, verify all timestamps are valid.

**Testability**: HIGH - Simple range check.

### P21: Authentication Token Uniqueness

**Property**: Generated authentication tokens are unique across boots.

```
∀ boot1, boot2 where boot1 ≠ boot2:
  token(boot1) ≠ token(boot2) (with high probability)
```

**Test Strategy**: Generate multiple tokens, verify uniqueness.

**Testability**: HIGH - Statistical test for randomness.

### P22: Notification Cooldown

**Property**: Notifications of the same type respect cooldown periods.

```
∀ notification1, notification2 of same type:
  time(notification2) - time(notification1) ≥ cooldown(type)
```

**Test Strategy**: Generate rapid threshold violations, verify cooldown is respected.

**Testability**: MEDIUM - Requires time simulation.

### P23: Battery Voltage Range

**Property**: Battery voltage readings are within physical limits.

```
∀ t ∈ Time:
  0.0 ≤ battery_voltage(t) ≤ 5.0
```

**Test Strategy**: Monitor battery voltage readings, verify within range.

**Testability**: HIGH - Simple range check.

### P24: Power Factor Range

**Property**: Power factor readings are between 0.0 and 1.0.

```
∀ t ∈ Time:
  0.0 ≤ power_factor(t) ≤ 1.0
```

**Test Strategy**: Monitor power factor readings, verify within range.

**Testability**: HIGH - Simple range check.

### P25: Frequency Range

**Property**: Frequency readings are within expected AC range.

```
∀ t ∈ Time:
  45.0 ≤ frequency(t) ≤ 65.0
```

**Test Strategy**: Monitor frequency readings, verify within range.

**Testability**: HIGH - Simple range check.

## Implementation Plan

### Phase 1: Core Infrastructure (Week 1-2)

**Goal**: Establish basic system operation with pulse counting and storage.

**Tasks**:
1. Set up PlatformIO project with ESP32-S3 configuration
2. Implement Pulse Counter with hardware interrupts
3. Implement Storage Manager with LittleFS
4. Implement Configuration loading/saving with validation
5. Implement Energy Accumulator persistence
6. Write property tests for P1, P4, P5, P6, P7

**Deliverables**:
- Pulse counting works reliably at 10 kHz
- Configuration survives reboots
- Energy accumulator persists across power cycles

### Phase 2: Sensor Integration (Week 3)

**Goal**: Add PZEM sensor reading with error handling.

**Tasks**:
1. Implement PZEM Reader with UART communication
2. Implement retry logic and error handling
3. Implement exponential moving average for stability
4. Add sensor data to storage
5. Write property tests for P17, P23, P24, P25

**Deliverables**:
- PZEM sensor data reads reliably
- System handles sensor errors gracefully
- Sensor data is validated and within bounds

### Phase 3: Web Interface (Week 4-5)

**Goal**: Create web dashboard with real-time updates.

**Tasks**:
1. Implement Web Server with ESPAsyncWebServer
2. Create dashboard HTML/CSS/JavaScript
3. Implement WebSocket handler for real-time data
4. Implement API endpoints for current and historical data
5. Implement authentication for API and WebSocket
6. Write property tests for P14, P15

**Deliverables**:
- Dashboard displays real-time sensor data
- WebSocket updates every second
- API endpoints respond within 500ms
- Authentication works correctly

### Phase 4: Historical Data (Week 6)

**Goal**: Store and visualize historical energy data.

**Tasks**:
1. Implement History Manager with hourly/daily recording
2. Implement historical data API endpoints
3. Add charting library (Chart.js) to dashboard
4. Implement data pruning for storage management
5. Write property tests for P3, P8, P9, P12

**Deliverables**:
- Historical data stored for 30 days (daily) and 7 days (hourly)
- Charts display energy usage trends
- Storage space managed automatically

### Phase 5: LoRa Communication (Week 7)

**Goal**: Transmit energy data via LoRa radio.

**Tasks**:
1. Implement LoRa Transmitter with SX1262 driver
2. Implement packet serialization/deserialization
3. Implement optional acknowledgement protocol
4. Add LoRa configuration to settings page
5. Write property tests for P2, P19

**Deliverables**:
- LoRa packets transmitted every 5 minutes
- Packet format matches specification
- Optional ACK works correctly

### Phase 6: Notifications (Week 8)

**Goal**: Implement intelligent notifications and alerts.

**Tasks**:
1. Implement Notification Engine with threshold evaluation
2. Implement notification cooldown logic
3. Add notification display to dashboard
4. Implement notification history
5. Write property tests for P13, P22

**Deliverables**:
- Notifications trigger on threshold violations
- Cooldown prevents notification spam
- Notification history displays recent alerts

### Phase 7: Advanced Features (Week 9)

**Goal**: Add price fetching, energy tips, and OLED display.

**Tasks**:
1. Implement Price Fetcher with HTTP client
2. Add energy tips storage and rotation
3. Implement OLED display with page rotation
4. Implement battery voltage monitoring
5. Implement LED status indication

**Deliverables**:
- Energy prices fetched from API
- Energy tips rotate on dashboard
- OLED displays system information
- Battery voltage monitored

### Phase 8: Robustness (Week 10)

**Goal**: Ensure system reliability and crash recovery.

**Tasks**:
1. Implement watchdog timer
2. Implement crash logging
3. Implement atomic write operations
4. Implement WiFi captive portal
5. Write property tests for P10, P11, P18

**Deliverables**:
- System recovers from crashes automatically
- Data survives power loss
- WiFi configuration via captive portal

### Phase 9: Testing and Optimization (Week 11-12)

**Goal**: Comprehensive testing and performance optimization.

**Tasks**:
1. Run all property-based tests
2. Perform load testing on web server
3. Optimize memory usage
4. Optimize flash wear leveling
5. Document code and architecture

**Deliverables**:
- All property tests pass
- Web server handles 5+ concurrent connections
- Memory usage within ESP32-S3 limits
- Code fully documented

## Hardware Configuration

### GPIO Pin Assignments

```cpp
// Pulse Counter
#define PULSE_PIN           GPIO_NUM_1

// PZEM UART
#define PZEM_RX_PIN         GPIO_NUM_17
#define PZEM_TX_PIN         GPIO_NUM_18

// OLED I2C (Heltec built-in)
#define OLED_SDA_PIN        GPIO_NUM_17
#define OLED_SCL_PIN        GPIO_NUM_18
#define OLED_RST_PIN        GPIO_NUM_21

// LoRa SPI (Heltec built-in)
#define LORA_SCK_PIN        GPIO_NUM_9
#define LORA_MISO_PIN       GPIO_NUM_11
#define LORA_MOSI_PIN       GPIO_NUM_10
#define LORA_CS_PIN         GPIO_NUM_8
#define LORA_RST_PIN        GPIO_NUM_12
#define LORA_DIO1_PIN       GPIO_NUM_14

// Battery ADC
#define VBAT_PIN            GPIO_NUM_1
#define VBAT_SCALE          4.9

// LED
#define LED_PIN             GPIO_NUM_35
```

### Memory Budget

```
Flash (8 MB):
  - Firmware: ~1.5 MB
  - LittleFS: ~6 MB
  - OTA partition: ~1.5 MB (future)

RAM (512 KB SRAM):
  - Heap: ~200 KB
  - Stack: ~50 KB
  - Static: ~50 KB
  - FreeRTOS: ~20 KB
  - WiFi/BLE: ~100 KB
  - Available: ~92 KB

PSRAM (8 MB):
  - Web server buffers: ~1 MB
  - Historical data cache: ~500 KB
  - Available: ~6.5 MB
```

## Security Considerations

### Authentication

1. **API Token**: 32-character random token generated on first boot
2. **WebSocket Token**: Same as API token, sent as first message
3. **HTTP Basic Auth**: Username/password stored in config
4. **Provision Token**: Separate token for WiFi provisioning

### Data Protection

1. **No HTTPS**: ESP32 lacks resources for TLS on web server (use VPN or local network only)
2. **Token Storage**: Tokens stored in plaintext in config.json (filesystem encryption not available)
3. **WiFi Credentials**: Stored in plaintext (ESP32 limitation)

### Threat Model

**Assumptions**:
- Device operates on trusted local network
- Physical access to device implies full control
- No protection against determined attacker with physical access

**Mitigations**:
- Authentication prevents casual unauthorized access
- Captive portal requires token for provisioning
- API endpoints require authentication

## Testing Strategy

### Unit Tests

- Configuration validation
- Pulse counter calculations
- LoRa packet serialization
- JSON parsing/stringification
- Historical data filtering

### Integration Tests

- PZEM sensor communication
- Storage manager read/write
- Web server API endpoints
- WebSocket communication
- LoRa transmission

### Property-Based Tests

- All 25 correctness properties (P1-P25)
- Use custom test framework for embedded systems
- Generate random test cases for each property
- Run tests on device and in simulator

### Performance Tests

- API response time under load
- WebSocket throughput
- Pulse counting at maximum frequency
- Storage write performance
- Memory usage under load

### Reliability Tests

- Power loss during write operations
- Crash recovery
- Sensor failure handling
- Network disconnection
- Storage full scenarios

## Deployment

### Initial Setup

1. Flash firmware via USB
2. Device starts in AP mode (no WiFi configured)
3. Connect to AP (SSID: "EnergyMonitor-XXXXXX")
4. Navigate to captive portal
5. Enter WiFi credentials and provision token
6. Device reboots and connects to WiFi
7. Access dashboard at device IP address

### Configuration

1. Navigate to settings page
2. Configure pulse constant for energy meter
3. Configure energy price (manual or API)
4. Configure notification thresholds
5. Configure LoRa parameters (if using)
6. Save configuration

### Monitoring

1. Dashboard shows real-time data
2. OLED display shows key metrics
3. LED indicates system status
4. Serial console shows debug logs

### Maintenance

1. Check battery voltage periodically
2. Review notification history
3. Monitor storage space usage
4. Update firmware via OTA (future feature)

## Future Enhancements

1. **OTA Updates**: Over-the-air firmware updates
2. **MQTT Integration**: Publish data to MQTT broker
3. **Home Assistant**: Integration with Home Assistant
4. **Multiple Sensors**: Support for multiple PZEM sensors
5. **Cloud Sync**: Optional cloud backup of historical data
6. **Mobile App**: Native mobile app for iOS/Android
7. **Machine Learning**: Anomaly detection and usage prediction
8. **Solar Integration**: Monitor solar production alongside consumption
9. **Cost Optimization**: Automated load shifting based on price forecasts
10. **Multi-Device**: Support for multiple energy monitors in one dashboard

