# ESP32 Energy Monitor System Architecture

## Overview

This document describes the complete architecture of the ESP32 Energy Monitor system with React Native mobile app and cloud sync capabilities.

## Design Philosophy

**User-Centric Simplicity**: From the user's perspective, they only connect to the ESP32 device. All cloud sync and data management happens transparently in the background.

## System Components

### 1. ESP32 Device (Edge Device)
**Role**: Primary data collection and local API server

**Responsibilities**:
- Read energy data from PZEM-004T sensor every 1 second
- Serve WebSocket for real-time data streaming
- Serve REST API for historical data queries
- Store historical data locally (LittleFS)
- Display status on OLED screen
- Sync data to cloud in background (transparent to user)

**Key Features**:
- **Real-time**: WebSocket broadcasts every 1 second
- **Historical**: Stores hourly/daily records in JSON files
- **Resilient**: Works offline, syncs when online
- **Secure**: Token-based authentication
- **Low Power**: Optimized RTOS tasks

**Endpoints**:
```
WebSocket: ws://<ip>/ws
REST API:  http://<ip>/api/*
  - GET  /api/energy              # Current reading
  - GET  /api/history/hourly      # Hourly records
  - GET  /api/history/daily       # Daily records
  - GET  /api/config              # Configuration
  - POST /api/config              # Update config
  - POST /api/sync                # Manual cloud sync
  - POST /api/reset-energy        # Reset counter
```

### 2. Mobile App (React Native)
**Role**: User interface and monitoring dashboard

**Responsibilities**:
- Connect to ESP32 via WebSocket for live data
- Fetch historical data via REST API
- Display real-time dashboard
- Show historical charts
- Manage notifications
- Configure ESP32 settings

**Key Features**:
- **Live Dashboard**: Real-time power, voltage, current, energy
- **Historical Charts**: Day/week/month views
- **Notifications**: High power alerts, utility announcements
- **Energy Tips**: Rotating energy-saving tips
- **Settings**: Configure ESP32, pricing, thresholds

**Screens**:
1. **Dashboard**: Live monitoring with animated values
2. **History**: Interactive charts with period selector
3. **Notifications**: Alerts and utility announcements
4. **Settings**: ESP32 connection and configuration

### 3. Supabase (Cloud Database)
**Role**: Cloud backup and future remote access

**Responsibilities**:
- Store energy readings from ESP32
- Provide backup of historical data
- Enable future remote access (when away from home)
- Support analytics and reporting

**Key Features**:
- **Transparent**: User doesn't need to know about it
- **Automatic**: ESP32 syncs every 15 minutes (configurable)
- **Optional**: System works without cloud sync
- **Scalable**: PostgreSQL backend

**Schema**:
```sql
energy_readings (
  id UUID PRIMARY KEY,
  device_id TEXT,
  timestamp TIMESTAMPTZ,
  voltage FLOAT,
  current FLOAT,
  power FLOAT,
  energy FLOAT,
  power_factor FLOAT,
  frequency FLOAT,
  battery_voltage FLOAT,
  cost FLOAT,
  valid BOOLEAN
)
```

## Data Flow

### Real-Time Data Flow (Live Monitoring)

```
PZEM Sensor → ESP32 (1s interval)
                ↓
         [FreeRTOS Task]
                ↓
         WebSocket Broadcast
                ↓
         Mobile App Dashboard
         (< 1s latency)
```

### Historical Data Flow (Charts)

```
ESP32 Local Storage (LittleFS)
    /history/hourly/YYYYMMDDHH.json
    /history/daily/YYYYMMDD.json
                ↓
         REST API Endpoint
                ↓
         Mobile App History Screen
         (on-demand fetch)
```

### Cloud Sync Flow (Background)

```
ESP32 Local Storage
        ↓
   [FreeRTOS Task]
   (every 15 min)
        ↓
   HTTP POST to Supabase
        ↓
   energy_readings table
   (transparent backup)
```

## Connection Architecture

### Local Network Mode (Primary)

```
┌─────────────────┐
│   Mobile App    │
│  (React Native) │
└────────┬────────┘
         │ Same WiFi Network
         │
         ├─ WebSocket (ws://<ip>/ws)
         │  • Real-time data stream
         │  • 1 second updates
         │  • Bidirectional commands
         │
         └─ REST API (http://<ip>/api/*)
            • Historical data queries
            • Configuration updates
            • Manual sync trigger
         
         ↓
┌─────────────────┐
│  ESP32 Device   │
│  (192.168.x.x)  │
└─────────────────┘
```

### Cloud Sync (Background)

```
┌─────────────────┐
│  ESP32 Device   │
└────────┬────────┘
         │ Internet Connection
         │ (transparent to user)
         │
         └─ HTTP POST (every 15 min)
            • Batch upload readings
            • Automatic retry on failure
            • Queues data when offline
         
         ↓
┌─────────────────┐
│    Supabase     │
│  (Cloud DB)     │
└─────────────────┘
```

## Security Model

### Authentication Layers

1. **WebSocket Authentication**
   - Token-based (16-char random token)
   - Generated on first boot
   - Displayed on OLED and serial console
   - Required for WebSocket connection

2. **REST API Authentication**
   - HTTP Basic Auth OR X-API-Token header
   - Username: `admin` (default)
   - Password: 12-char random (auto-generated)
   - Token: Same as WebSocket token

3. **Supabase Authentication**
   - Anonymous key (read/write to energy_readings)
   - Row-level security (future: user-based)
   - HTTPS only

### Security Best Practices

- ✅ Auto-generated strong credentials
- ✅ Token-based authentication
- ✅ Local network isolation
- ✅ HTTPS for cloud sync
- ✅ No hardcoded secrets
- ⚠️ Consider: Add TLS for WebSocket (wss://)
- ⚠️ Consider: Add VPN for remote access

## Storage Architecture

### ESP32 Local Storage (LittleFS)

```
/
├── config.json              # System configuration
├── energy.dat               # Energy accumulator (CRC32)
├── history/
│   ├── hourly/
│   │   ├── 2024040200.json  # Hour bucket
│   │   ├── 2024040201.json
│   │   └── ...
│   └── daily/
│       ├── 20240402.json    # Day bucket
│       ├── 20240403.json
│       └── ...
└── crash.log                # Crash recovery log
```

**Storage Strategy**:
- Atomic writes (write-to-temp, rename)
- CRC32 validation for critical data
- Automatic pruning of old records
- Reserve 50KB for system files

### Supabase Cloud Storage

```
energy_readings table
├── Indexed by: device_id, timestamp
├── Retention: Unlimited (user configurable)
├── Backup: Automatic (Supabase)
└── Analytics: SQL queries, dashboards
```

## Task Architecture (ESP32 FreeRTOS)

### Task Priorities and Core Affinity

```
Core 1 (High Priority):
├── taskSensor (Priority 2)
│   └── Read PZEM sensor every 1s
│
Core 0 (Normal Priority):
├── taskWS (Priority 1)
│   └── Broadcast WebSocket data every 1s
├── taskOLED (Priority 1)
│   └── Update OLED display every 2s
├── taskHistory (Priority 1)
│   └── Record historical data (hourly/daily)
└── taskCloudSync (Priority 1)
    └── Sync to Supabase every 15 min
```

### Task Communication

- **Shared Data**: Protected by mutexes
- **Sensor Data**: Read by taskSensor, consumed by all
- **WebSocket**: Broadcasts to all connected clients
- **History**: Triggered by time-based events

## Scalability Considerations

### Current Limitations

- **WebSocket Clients**: ~10 concurrent (ESP32 memory)
- **Historical Storage**: ~1000 records (LittleFS space)
- **Cloud Sync**: 15-minute intervals (configurable)
- **Network**: Single WiFi network only

### Future Enhancements

1. **Multiple Devices**
   - LoRa mesh network
   - Central gateway ESP32
   - Multiple sensor nodes

2. **Remote Access**
   - VPN or Cloudflare Tunnel
   - Mobile app reads from Supabase
   - Bidirectional sync

3. **Advanced Analytics**
   - Machine learning predictions
   - Anomaly detection
   - Cost optimization

4. **Integration**
   - Home Assistant
   - MQTT broker
   - Grafana dashboards

## Performance Characteristics

### Latency

- **Real-time Updates**: < 1 second (WebSocket)
- **Historical Queries**: < 500ms (local storage)
- **Cloud Sync**: 15 minutes (background)
- **API Response**: < 100ms (REST endpoints)

### Resource Usage

**ESP32**:
- CPU: ~30% average (dual-core)
- RAM: ~120KB / 520KB
- Flash: ~1MB / 4MB (firmware + storage)
- Power: ~150mA @ 3.3V (WiFi active)

**Mobile App**:
- RAM: ~100MB
- Storage: ~50MB
- Battery: Minimal (WebSocket efficient)
- Network: ~1KB/s (real-time data)

## Error Handling

### ESP32 Resilience

1. **Sensor Failures**
   - Retry up to 3 times
   - Mark data as invalid
   - Reinitialize UART after 10 failures
   - Display error on OLED

2. **Network Failures**
   - Auto-reconnect WiFi (10s timeout)
   - Fall back to AP mode
   - Queue cloud sync data
   - Continue local operation

3. **Storage Failures**
   - Atomic writes prevent corruption
   - CRC32 validation
   - Automatic recovery
   - Format on mount failure

### Mobile App Resilience

1. **Connection Failures**
   - Auto-reconnect (exponential backoff)
   - Show connection status
   - Fall back to mock data
   - Retry historical queries

2. **Data Validation**
   - Check for NaN/Infinity
   - Validate timestamp ranges
   - Handle empty responses
   - Display error messages

## Monitoring and Debugging

### ESP32 Debugging

- **Serial Console**: 115200 baud, detailed logs
- **OLED Display**: Status, errors, credentials
- **LED Indicator**: Connection status, errors
- **Crash Logs**: Stored in /crash.log

### Mobile App Debugging

- **React Native Debugger**: Chrome DevTools
- **Console Logs**: Detailed connection logs
- **Error Boundaries**: Graceful error handling
- **Status Indicators**: Connection, sync status

### Supabase Monitoring

- **Dashboard**: Real-time metrics
- **API Logs**: Request/response logs
- **Database Logs**: Query performance
- **Alerts**: Error notifications

## Deployment Checklist

### ESP32 Setup
- [ ] Flash firmware via PlatformIO
- [ ] Save credentials (serial console + OLED)
- [ ] Configure WiFi (web portal or serial)
- [ ] Verify sensor readings
- [ ] Test WebSocket connection
- [ ] Configure cloud sync (optional)

### Mobile App Setup
- [ ] Install dependencies (`npm install`)
- [ ] Start dev server (`npm start`)
- [ ] Connect to ESP32 (Settings screen)
- [ ] Verify live dashboard
- [ ] Test historical charts
- [ ] Check notifications

### Supabase Setup (Optional)
- [ ] Create project
- [ ] Run SQL schema
- [ ] Get URL and anon key
- [ ] Configure ESP32 cloud sync
- [ ] Verify data appears in table

## Conclusion

This architecture provides a robust, scalable, and user-friendly energy monitoring system. The key design principle is **transparency** - users only need to connect to the ESP32, and all cloud sync happens automatically in the background.

The system is designed to work offline-first, with cloud sync as an optional enhancement for backup and future remote access capabilities.
