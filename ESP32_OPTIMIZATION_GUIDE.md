# ESP32 Integration with Optimized Consumer App

## Overview

The optimized consumer app is designed to work seamlessly with your WiFi LoRa 32 V4 ESP32 device. This guide explains how the ESP32 data flows through the app and how to optimize it for the new features.

## ESP32 Hardware Reference

<cite index="1-17,1-21">The Heltec WiFi LoRa 32 V4 is a fully upgraded version of the classic LoRa development board, based on ESP32-S3R2 & SX-1262, supporting Wi-Fi b/g/n, BLE, and LoRa communication.</cite>

<cite index="1-22">It features 2MB PSRAM and 16MB external Flash, more suitable for UI and complex systems.</cite>

<cite index="1-23">The high-power version has LoRa transmission power increased to 28±1dBm.</cite>

## Data Collection from ESP32

### Required Sensor Data

The app expects the following data from your PZEM-004T v3 power meter connected to ESP32:

```cpp
struct PowerReading {
  float voltage;      // Volts
  float current;      // Amperes
  float power;        // Watts (instantaneous)
  float energy;       // kWh (cumulative)
  float frequency;    // Hz
  float powerFactor;  // 0.0 - 1.0
  uint32_t alarms;    // Alarm flags
};
```

### Transmission Format

Send data to your backend API in this format:

```json
{
  "device_id": "esp32-001",
  "timestamp": "2025-04-06T14:30:00Z",
  "power_w": 1250.5,
  "energy_kwh": 45.32,
  "voltage_v": 230.5,
  "current_a": 5.43,
  "frequency_hz": 50.0,
  "power_factor": 0.95,
  "temperature_c": 28.5
}
```

### Recommended Transmission Intervals

For optimal app performance:

| Feature | Interval | Purpose |
|---------|----------|---------|
| Live Data Panel | 5-10 seconds | Real-time power display |
| Hourly Aggregates | 1 minute | Hourly data table |
| Daily Aggregates | 5 minutes | Budget tracking |
| Historical Data | 1 hour | Trend analysis |

## ESP32 Firmware Optimization

### 1. Efficient Data Sampling

```cpp
// Sample power meter every 1 second
#define SAMPLE_INTERVAL 1000  // ms

// Aggregate to 1-minute intervals
#define AGGREGATE_INTERVAL 60000  // ms

// Send to server every 5 minutes
#define TRANSMIT_INTERVAL 300000  // ms
```

### 2. Energy-Efficient Operation

<cite index="1-29">The device has low power consumption less than 20μA.</cite>

Implement sleep modes:

```cpp
// Deep sleep when idle
void enterDeepSleep(uint32_t duration_ms) {
  esp_deep_sleep(duration_ms * 1000);
}

// Light sleep for periodic tasks
void enterLightSleep(uint32_t duration_ms) {
  esp_light_sleep_start();
}
```

### 3. Data Buffering

Buffer readings locally before transmission:

```cpp
struct BufferedReading {
  uint32_t timestamp;
  float power_w;
  float energy_kwh;
  float voltage_v;
  float current_a;
};

// Circular buffer for 1 hour of data (60 readings)
BufferedReading buffer[60];
uint8_t buffer_index = 0;
```

### 4. WiFi Optimization

<cite index="1-21">The device supports Wi-Fi b/g/n communication.</cite>

```cpp
// Connect to WiFi with auto-reconnect
void setupWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(SSID, PASSWORD);
  
  // Auto-reconnect on disconnect
  WiFi.setAutoReconnect(true);
  WiFi.persistent(true);
}

// Transmit data efficiently
void transmitData() {
  if (WiFi.status() == WL_CONNECTED) {
    // Send buffered data
    sendToServer(buffer, buffer_index);
    buffer_index = 0;
  }
}
```

## Data Processing Pipeline

### 1. Raw Data Collection
```
PZEM-004T → ESP32 UART → Power Reading Struct
```

### 2. Local Aggregation
```
Power Reading → 1-minute Average → Buffered Reading
```

### 3. Transmission
```
Buffered Reading → WiFi → Backend API → Database
```

### 4. App Processing
```
Database → Data Service → Components → UI Display
```

## Backend API Integration

### Endpoints Required

**1. Store Reading**
```
POST /api/readings
{
  "device_id": "esp32-001",
  "timestamp": "2025-04-06T14:30:00Z",
  "power_w": 1250.5,
  "energy_kwh": 45.32,
  "voltage_v": 230.5,
  "current_a": 5.43
}
```

**2. Get Latest Readings**
```
GET /api/readings/latest?device_id=esp32-001&limit=24
Response: Array of readings (last 24 hours)
```

**3. Get Daily Aggregates**
```
GET /api/aggregates/daily?device_id=esp32-001&days=31
Response: Array of daily totals
```

**4. Get Energy Price**
```
GET /api/energy-price
Response: { "price_per_kwh": 0.15 }
```

## Data Validation

### ESP32 Side

```cpp
bool validateReading(const PowerReading& reading) {
  // Check voltage range (180-260V typical)
  if (reading.voltage < 180 || reading.voltage > 260) return false;
  
  // Check current range (0-100A typical)
  if (reading.current < 0 || reading.current > 100) return false;
  
  // Check power factor (0.0-1.0)
  if (reading.powerFactor < 0 || reading.powerFactor > 1.0) return false;
  
  // Check frequency (48-52Hz typical)
  if (reading.frequency < 48 || reading.frequency > 52) return false;
  
  return true;
}
```

### App Side

```typescript
// In dataService.ts
function validateReading(reading: any): boolean {
  return (
    reading.power_w >= 0 &&
    reading.energy_kwh >= 0 &&
    reading.voltage_v > 0 &&
    reading.current_a >= 0 &&
    reading.timestamp !== undefined
  );
}
```

## Performance Optimization

### 1. Reduce Data Transmission

```cpp
// Only send if significant change
#define POWER_CHANGE_THRESHOLD 50  // Watts

float lastPower = 0;
void transmitIfChanged(float currentPower) {
  if (abs(currentPower - lastPower) > POWER_CHANGE_THRESHOLD) {
    sendToServer(currentPower);
    lastPower = currentPower;
  }
}
```

### 2. Compress Data

```cpp
// Use binary format instead of JSON
struct CompactReading {
  uint16_t power_w;      // 0-65535W
  uint16_t energy_kwh;   // 0-655.35kWh
  uint8_t voltage_v;     // 180-260V (offset by 180)
  uint8_t current_a;     // 0-100A
} __attribute__((packed));
```

### 3. Batch Transmissions

```cpp
// Send multiple readings in one request
void batchTransmit() {
  if (buffer_index >= 10) {  // Send every 10 readings
    sendBatch(buffer, buffer_index);
    buffer_index = 0;
  }
}
```

## Monitoring and Debugging

### ESP32 Serial Output

```cpp
void logReading(const PowerReading& reading) {
  Serial.printf(
    "Power: %.1fW | Energy: %.2fkWh | Voltage: %.1fV | Current: %.2fA\n",
    reading.power,
    reading.energy,
    reading.voltage,
    reading.current
  );
}
```

### App Debugging

```typescript
// Enable debug logging in dataService.ts
const DEBUG = true;

function logReading(reading: any) {
  if (DEBUG) {
    console.log('Reading:', {
      timestamp: reading.timestamp,
      power_w: reading.power_w,
      energy_kwh: reading.energy_kwh,
      voltage_v: reading.voltage_v,
      current_a: reading.current_a
    });
  }
}
```

## Troubleshooting

### Issue: Data Not Appearing in App

**Check:**
1. ESP32 is connected to WiFi
2. API endpoint is accessible
3. Device ID matches in database
4. Readings are being stored in database

**Debug:**
```cpp
// Check WiFi connection
Serial.println(WiFi.status() == WL_CONNECTED ? "WiFi OK" : "WiFi Failed");

// Check API response
Serial.println("API Response: " + response);
```

### Issue: Incorrect Power Calculations

**Check:**
1. PZEM-004T is properly calibrated
2. Voltage and current readings are accurate
3. Power factor is being considered
4. Energy accumulation is continuous

**Calibration:**
```cpp
// Calibrate PZEM with known load
// Use multimeter to verify readings
// Adjust calibration constants if needed
```

### Issue: High Data Transmission

**Optimize:**
1. Increase transmission interval
2. Implement change detection
3. Use data compression
4. Batch multiple readings

## Integration Checklist

- [ ] ESP32 firmware reads PZEM-004T correctly
- [ ] Data is transmitted to backend API
- [ ] Backend stores readings in database
- [ ] App fetches latest readings successfully
- [ ] Hourly aggregates are calculated
- [ ] Daily aggregates are calculated
- [ ] Budget tracking shows correct totals
- [ ] Hourly gauge chart displays peak hours
- [ ] Personalized insights generate recommendations
- [ ] All components render without errors
- [ ] Mobile responsive design works
- [ ] Data updates at correct intervals

## Performance Metrics

### Expected Performance

| Metric | Target | Actual |
|--------|--------|--------|
| Data Latency | < 10 seconds | - |
| API Response Time | < 500ms | - |
| App Load Time | < 2 seconds | - |
| Memory Usage | < 50MB | - |
| Battery Life | > 7 days | - |

### Monitoring

```typescript
// Add performance monitoring
const startTime = performance.now();
const data = await dataService.getLatestReadings(deviceId, 24);
const endTime = performance.now();
console.log(`Data fetch took ${endTime - startTime}ms`);
```

## Future Enhancements

1. **LoRa Integration:**
   <cite index="1-23">The device supports LoRa transmission with power increased to 28±1dBm.</cite>
   - Implement LoRa gateway for remote monitoring
   - Use LoRaWAN for wide-area coverage

2. **GNSS Support:**
   <cite index="1-28">The device has an SH1.25-8Pin GNSS interface.</cite>
   - Add location tracking
   - Correlate usage with location

3. **Solar Integration:**
   <cite index="1-26">The device has an SH1.25-2P solar panel interface.</cite>
   - Monitor solar generation
   - Calculate net consumption

4. **Battery Management:**
   <cite index="1-27">The device has optimized lithium battery management.</cite>
   - Track battery health
   - Implement low-power modes

## Summary

The optimized consumer app is fully compatible with your ESP32 setup and provides:
- Real-time power monitoring
- Accurate energy calculations
- Budget tracking
- Hourly analytics
- Personalized insights

Follow this guide to ensure optimal data flow and app performance.
