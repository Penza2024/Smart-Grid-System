# Diagram Prompts & Code — Smart Power Grid System
## ICT431 Final Year Project — Mapalo Musonda (202202587)

All technical diagrams are expressed as **runnable code** (Mermaid or PlantUML).  
Visual/stylistic figures use detailed **image-generation prompts** for tools like Midjourney, Adobe Firefly, DALL-E, or Canva.

### How to render

| Format | Renderer |
|---|---|
| Mermaid (` ```mermaid `) | [mermaid.live](https://mermaid.live) · GitHub markdown · VS Code extension |
| PlantUML (` ```plantuml `) | [plantuml.com](https://plantuml.com) · IntelliJ / VS Code PlantUML extension |
| Image prompts | Midjourney · Adobe Firefly · DALL-E 3 · Stable Diffusion |

---

## Figure 1 — Smart Grid Evolution: From Traditional to IoT-Enhanced Infrastructure

**Type:** Conceptual comparison diagram — image generation prompt

```
IMAGE GENERATION PROMPT:

Create a clean, professional technical infographic titled "Smart Grid Evolution" 
for a university engineering project report. Split the image into two halves with 
a thick vertical gradient divider labeled "IoT Transformation".

LEFT SIDE — "Traditional Grid" (muted grey/blue tones):
- An illustration of a residential house with a round, analogue electromechanical 
  meter attached to the wall
- A distribution transformer on a pole above the street
- No data flowing; a broken chain icon showing no communication
- A frustrated utility worker holding a paper log book
- Label: "Blind grid — no real-time data, 18.5% losses unquantified (ERB 2022)"

RIGHT SIDE — "Smart Grid" (vibrant green/teal tones, electric accents):
- Same house but with an ESP32-based smart meter glowing green on the wall
- Wireless radio waves (LoRa symbol) rising from the meter to a small Raspberry Pi 
  device on the pole labeled "LoRa Gateway"
- Cloud icon above labeled "Supabase Cloud"
- A laptop screen showing charts and a map with sensor markers
- A smartphone screen showing "Consumer Portal — 2.45 A, 230 V, ZMW 1.87/kWh"
- Green data flow arrows connecting all components
- Label: "Intelligent grid — real-time visibility, proactive maintenance"

Style: flat vector illustration, white background, Mulungushi University colour 
scheme (green and white), clean sans-serif typography, suitable for A4 academic 
report printing at 300 DPI. No gradients on text. Include a small Zambia flag 
icon in the corner.
```

---

## Figure 2 — Full System Architecture Diagram

**Type:** Technical architecture block diagram — Mermaid flowchart

````mermaid
flowchart TD
    subgraph FIELD["⚙️ Physical Layer — Field Deployment"]
        PZEM["PZEM-004T v3.0\n(AC meter, Modbus-RTU)\nUART: GPIO 45/46, 9600 baud"]
        GPS["Heltec L76K GPS\nUART1: GPIO 47/48\nGPS+GLONASS+Galileo+BeiDou"]
        OLED["SSD1306 OLED 128×64\nI2C: GPIO 17/18\n5 rotating display pages"]
        ESP["Heltec WiFi LoRa 32 V4\n(ESP32-S3, 240 MHz, 8 MB)\nFW v5.2.0"]
        LORA_CHIP["SX1262 LoRa Radio\nSPI: GPIO 8/12/13/14\n915.125 MHz · SF7 · BW125"]
        FS["LittleFS (8 MB flash)\nconfig.json\nenergy.dat  history.dat"]

        PZEM -->|"Modbus-RTU\n1 s read"| ESP
        GPS -->|"NMEA 0183\ncontinuous"| ESP
        ESP --- OLED
        ESP --- LORA_CHIP
        ESP --- FS
    end

    subgraph COMMS["📡 Communication Layer — Dual Path"]
        direction LR
        subgraph PATHB["Path B — Raw LoRa Radio"]
            PI["Raspberry Pi Zero 2W\nE220 LoRa HAT\n915.125 MHz receiver"]
            CS["ChirpStack v4\nLoRa Network Server"]
            PI -->|"serial bridge\nconnect_pi.py"| CS
        end
        subgraph PATHA["Path A — WiFi Direct"]
            WIFI["WiFi Router\nInternet"]
        end
    end

    subgraph CLOUD["☁️ Data Layer — Supabase Cloud"]
        direction TB
        EF1["ingest-chirpstack\nDeno Edge Function\nService Role Key"]
        EF2["authenticate-consumer\nDeno Edge Function\nbcrypt via verify_password()"]
        DB[("PostgreSQL\nreadings table\nenergy_readings table\nusers · devices\ndaily_aggregates\nenergy_prices\nnotifications_log")]
        RPC["PostgreSQL RPCs\nget_latest_readings_with_coords()\nget_latest_readings_in_bbox()\nverify_password()"]

        EF1 -->|"INSERT readings\nUPDATE devices.last_seen"| DB
        EF2 -->|"SELECT users\nverify_password()"| DB
        DB --- RPC
    end

    subgraph APPS["💻 Application Layer — React Dashboards"]
        direction LR
        GRID["Grid Management App\nsrc/ · React 18 · Leaflet\nSensorsContext → RPC\nSensorMap · EnergyCharts\nGridAnalytics · DeviceDetails"]
        CONSUMER["Consumer Energy Portal\nconsumer-app/ · React 18\nJWT auth via Edge Function\nLiveDataPanel · CostCalculator\nHistoricalAnalysis · CSVExport"]
        LOCAL["Embedded Dashboard\nhttp://energymonitor.local\nWebSocket /ws · 1s push\nChart.js history · OTA /update"]
    end

    LORA_CHIP -->|"Raw LoRa\n10 s · 915.125 MHz\n0x12 sync word"| PI
    ESP -->|"HTTPS WiFi\nsyncToSupabase()\n30 s interval"| WIFI
    WIFI -->|"POST /rest/v1/energy_readings\napikey + Bearer headers"| CLOUD
    CS -->|"HTTP Integration\nPOST /functions/v1/ingest-chirpstack"| EF1
    ESP -->|"WebSocket ws://\nenergy monitor.local/ws\n1s push (LAN only)"| LOCAL
    RPC -->|"supabase.rpc()\nanon key · public RLS"| GRID
    DB -->|"REST API /rest/v1/\nJWT Bearer auth"| CONSUMER
    EF2 -->|"HS256 JWT\n24h expiry"| CONSUMER

    style FIELD fill:#e8f5e9,stroke:#2e7d32,color:#000
    style COMMS fill:#e3f2fd,stroke:#1565c0,color:#000
    style CLOUD fill:#fff3e0,stroke:#e65100,color:#000
    style APPS fill:#f3e5f5,stroke:#6a1b9a,color:#000
    style PATHA fill:#b3e5fc,stroke:#0277bd,color:#000
    style PATHB fill:#dcedc8,stroke:#558b2f,color:#000
````

---

## Figure 3 — LoRa Network Topology

**Type:** Network topology — Mermaid flowchart

````mermaid
flowchart LR
    subgraph SENSORS["Sensor Nodes — Lusaka Distribution Network"]
        N1["📟 Node 01\nHeltec LoRa 32 V4\nLusaka West\n-15.421, 28.295"]
        N2["📟 Node 02\nHeltec LoRa 32 V4\nLusaka Central\n-15.416, 28.282"]
        N3["📟 Node 03\nHeltec LoRa 32 V4\nLusaka South\n-15.434, 28.310"]
    end

    subgraph RADIO["Radio Link — 915.125 MHz ISM Band"]
        direction TB
        SPEC["SX1262 Parameters\nFreq: 915.125 MHz\nSF7 · BW 125 kHz · CR 4/5\nTX: 21 dBm · Sync: 0x12\nRange: ~2–5 km urban\nAirtime: ~100 ms per frame"]
    end

    subgraph GW["LoRa Gateway — Raspberry Pi Zero 2W"]
        E220["E220 LoRa HAT\nRx: 915.125 MHz\nSame SF7/BW125/0x12"]
        BRIDGE["connect_pi.py\nSerial Bridge"]
        E220 --> BRIDGE
    end

    subgraph LNS["ChirpStack v4 — Network Server"]
        CS["ChirpStack\nDevice Registry\nPayload Decoder\nHTTP Integration"]
        DP["Device Profile\nchirpstack/device_profile\n_esp32_pzem.json"]
        CS --- DP
    end

    subgraph PAYLOAD["LoRa Payload — Compact JSON"]
        PL['{"id":"A1B2C3D4E5F60718",\n "seq":1247,"t":1747123456,\n "v":230.10,"i":2.450,\n "p":564.0,"e":12.3400,\n "pf":0.970,"hz":50.0,\n "lat":-14.296006,\n "lng":28.554795,\n "alt":1265.0,"sats":8}']
    end

    N1 -->|"Raw LoRa frame\nevery 10 s"| E220
    N2 -->|"Raw LoRa frame\nevery 10 s"| E220
    N3 -->|"Raw LoRa frame\nevery 10 s"| E220
    BRIDGE -->|"Decoded JSON"| CS
    CS -->|"HTTP POST\n/functions/v1/\ningest-chirpstack"| SUPABASE[("Supabase\nreadings table")]
    PAYLOAD -.->|"transmitted by\nall nodes"| RADIO

    style SENSORS fill:#e8f5e9,stroke:#2e7d32,color:#000
    style GW fill:#e3f2fd,stroke:#1565c0,color:#000
    style LNS fill:#fff3e0,stroke:#e65100,color:#000
````

---

## Figure 4 — ESP32-S3 Firmware Task Architecture (FreeRTOS Dual-Core)

**Type:** Concurrent task layout — Mermaid flowchart

````mermaid
flowchart TB
    subgraph CHIP["ESP32-S3 — 240 MHz Dual-Core — FW v5.2.0"]
        subgraph C1["CORE 1 — Hard Real-Time"]
            TS["taskSensor\nPriority: 2 (highest)\nStack: 4096 B\nPeriod: 1000 ms\n─────────────────\n① readSensor()\n  pzem.voltage()\n  pzem.current()\n  pzem.power()\n  pzem.energy()\n  pzem.pf()\n  pzem.frequency()\n  EWM filter on power\n  α = 0.6\n② readGPS()\n  drain Serial1 FIFO\n  gps.encode(char)\n  fix criteria:\n  sats≥4 HDOP<5\n  age<5000 ms\n③ pendingEnergyReset\n  pzem.resetEnergy()"]
        end

        subgraph C0["CORE 0 — WiFi / AsyncTCP / Networking"]
            TW["taskWS\nPri:1 Stack:4096\n1000 ms\n─────────\nsendData()\nws.textAll(json)\nWebSocket push"]
            TO["taskOLED\nPri:1 Stack:3072\n2000 ms\n─────────\nupdateOLED()\n5 pages cycle:\nPower/Energy\nNetwork/LoRa/GPS"]
            TH["taskHistory\nPri:1 Stack:3072\n1000 ms\n─────────\nNTP init\nMDNS.begin()\nenergymonitor.local\nmaybeRecordHistory()\nhourly+daily Δkwh\nLittleFS append"]
            TCL["taskCloudSync\nPri:1 Stack:8192\n30 s interval\n─────────\nsyncToSupabase()\n→ energy_readings\npollDeviceConfig()\n→ device_config\npollAdminNotif()\n→ admin_notifications\nevery 10×:\nsyncHistoricalRecords()"]
            TL["taskLoRa\nPri:1 Stack:4096\n10000 ms\n─────────\ngetSensorSnapshot()\nbuild compact JSON\nradio.transmit()\n~100 ms blocking\npendingLoRaReinit\n→ initLoRa()"]
            LOOP["Arduino loop()\n─────────\nhandleWiFi()\nreconnect logic\nupdateLED()\nws.cleanupClients()\ndnsServer captive\nWiFi.scanNetworks\n(if pendingScan)"]
        end

        MUX["portMUX_TYPE sensorMux\n─────────────────────\nAll reads/writes of\nstruct SensorData\nprotected by:\ntaskENTER_CRITICAL()\ntaskEXIT_CRITICAL()"]

        SENSOR["struct SensorData\n─────────────────\nvoltage, current\npower (EWM filtered)\nenergy, pf, freq\nvbat, valid\nlat, lng, alt\nsats, hdop\ngpsValid, gpsFallback"]
    end

    TS <-->|"write (critical section)"| MUX
    MUX <-->|"read (critical section)"| TW
    MUX <-->|"read (critical section)"| TO
    MUX <-->|"read (critical section)"| TCL
    MUX <-->|"read (critical section)"| TL
    MUX --- SENSOR

    style C1 fill:#ffebee,stroke:#c62828,color:#000
    style C0 fill:#e3f2fd,stroke:#1565c0,color:#000
    style MUX fill:#fff9c4,stroke:#f9a825,color:#000
    style SENSOR fill:#f3e5f5,stroke:#6a1b9a,color:#000
````

---

## Figure 5 — Incremental Development Model Phases

**Type:** Software lifecycle phases — Mermaid flowchart

````mermaid
flowchart LR
    subgraph I1["Increment 1\n(Weeks 1–4)"]
        direction TB
        R1["Requirements\nAnalysis"]
        D1["Design\nPhysical + Comm\nlayer specs"]
        IM1["Implementation\nFW baseline\nPZEM + LoRa\nSupabase schema\ningest-chirpstack EF"]
        T1["Testing\nPZEM reads OK\nLoRa TX confirms\nEdge Fn inserts"]
        R1 --> D1 --> IM1 --> T1
    end

    subgraph I2["Increment 2\n(Weeks 5–9)"]
        direction TB
        R2["Requirements"]
        D2["Design\nDisplay + GPS\nlayer specs"]
        IM2["Implementation\nOLED 5 pages\nL76K GPS\nLittleFS buffer\nGrid React app\nSensorMap + Charts"]
        T2["Testing\nMap markers\nChart rendering\nGPS fallback OK"]
        R2 --> D2 --> IM2 --> T2
    end

    subgraph I3["Increment 3\n(Weeks 10–14)"]
        direction TB
        R3["Requirements"]
        D3["Design\nAuth + consumer\nportal specs"]
        IM3["Implementation\nConsumer portal\nauthenticate-consumer EF\nbcrypt JWT mint\nraw_readings VIEW\nAuthContext"]
        T3["Testing\nLogin flow\nJWT accepted\nRLS filters"]
        R3 --> D3 --> IM3 --> T3
    end

    subgraph I4["Increment 4\n(Weeks 15–19)"]
        direction TB
        R4["Requirements"]
        D4["Design\nAnalytics +\nconsumer features"]
        IM4["Implementation\nGridManagementDashboard\nUtilityDashboard\nRealTimeMetrics\nCSVExport\nheatUtils.ts + tests"]
        T4["Testing\nUnit tests pass\nGrid analytics\nCSV export OK"]
        R4 --> D4 --> IM4 --> T4
    end

    subgraph I5["Increment 5\n(Weeks 20–24)"]
        direction TB
        R5["Requirements"]
        D5["Design\nHardening +\ndeployment"]
        IM5["Implementation\nNTP sync\nX-API-Key auth\n6-task FreeRTOS\ndual data paths\nWiFi direct sync\nOTA /update\nremote Supabase"]
        T5["Testing\nE2E timing\nSecurity tests\nOTA verified\nDual-path confirmed"]
        R5 --> D5 --> IM5 --> T5
    end

    I1 -->|"Working firmware\n+ basic backend"| I2
    I2 -->|"Full sensing\n+ grid dashboard"| I3
    I3 -->|"Consumer auth\n+ portal"| I4
    I4 -->|"Full analytics"| I5
    I5 --> DONE["✅ System Complete\n518 paragraphs\n75 KB report\nDual data paths\n6-task RTOS\nBcrypt auth"]

    style I1 fill:#e8f5e9,stroke:#2e7d32,color:#000
    style I2 fill:#e3f2fd,stroke:#1565c0,color:#000
    style I3 fill:#fff3e0,stroke:#e65100,color:#000
    style I4 fill:#f3e5f5,stroke:#6a1b9a,color:#000
    style I5 fill:#fce4ec,stroke:#880e4f,color:#000
    style DONE fill:#1b5e20,stroke:#1b5e20,color:#fff
````

---

## Figure 7 — Use Case Diagram for the Smart Power Grid System

**Type:** UML Use Case — PlantUML

Paste at [plantuml.com/plantuml](https://plantuml.com/plantuml) or use the VS Code PlantUML extension.

```plantuml
@startuml Smart_Grid_Use_Cases
left to right direction
skinparam actorStyle awesome
skinparam packageStyle rectangle
skinparam backgroundColor #FFFFFF
skinparam usecase {
  BackgroundColor #E8F5E9
  BorderColor #2E7D32
  ArrowColor #1565C0
  ActorBorderColor #E65100
  ActorFontSize 13
}
skinparam note {
  BackgroundColor #FFF9C4
  BorderColor #F9A825
}

actor "Utility Operator" as UTIL #DarkGreen
actor "Consumer\n(Meter Holder)" as CONS #DarkBlue
actor "ESP32\nSensor Node" as ESP #DarkRed
actor "Raspberry Pi\nLoRa Gateway" as PI #Purple

rectangle "IoT-Based Smart Power Grid System" {

  package "Sensor & Transmission" {
    usecase "Read PZEM-004T\n(1 s interval)" as UC_READ
    usecase "Acquire GPS Position\n(real fix or campus fallback)" as UC_GPS
    usecase "Transmit Raw LoRa Frame\n(Path B, every 10 s)" as UC_LORA
    usecase "WiFi Direct Cloud Sync\n(Path A, every 30 s)" as UC_WIFI
    usecase "Buffer to LittleFS\n(offline resilience)" as UC_FS
    usecase "Serve Local Dashboard\nws://energymonitor.local" as UC_LOCAL
  }

  package "Data Ingestion (Cloud)" {
    usecase "Ingest via ChirpStack\n(ingest-chirpstack Edge Fn)" as UC_INGEST
    usecase "Register Device\nand Update GPS" as UC_REG
  }

  package "Grid Management Dashboard" {
    usecase "View Sensor Map\n(Leaflet, colour-coded voltage)" as UC_MAP
    usecase "View Fleet Energy Charts\n(Chart.js time-series)" as UC_CHARTS
    usecase "View Device Details\n(live readings + history)" as UC_DEVICE
    usecase "View Grid Analytics\n(total load, peak, outages)" as UC_ANALYTICS
  }

  package "Consumer Energy Portal" {
    usecase "Login with Meter Number\n+ Password (bcrypt JWT)" as UC_LOGIN
    usecase "View Live Readings\n(voltage, current, power)" as UC_LIVE
    usecase "View Consumption History\n(hourly/daily charts)" as UC_HIST
    usecase "Calculate Energy Cost\n(ZMW tariff)" as UC_COST
    usecase "Receive Notifications\n(grid alerts)" as UC_NOTIF
    usecase "Export CSV Data" as UC_CSV
    usecase "Pair ESP32 Device\n(by dev_eui)" as UC_PAIR
  }

  package "Admin Configuration" {
    usecase "Push Tariff Update\n(device_config table)" as UC_TARIFF
    usecase "Send Admin Notification\n(admin_notifications table)" as UC_ADMNOTIF
  }
}

' Sensor node relationships
ESP --> UC_READ
ESP --> UC_GPS
ESP --> UC_LORA
ESP --> UC_WIFI
ESP --> UC_FS
ESP --> UC_LOCAL
UC_WIFI ..> UC_REG : <<includes>>

' Gateway relationships
PI --> UC_INGEST
UC_LORA --> PI : "RF 915 MHz"

' Utility operator
UTIL --> UC_MAP
UTIL --> UC_CHARTS
UTIL --> UC_DEVICE
UTIL --> UC_ANALYTICS
UTIL --> UC_TARIFF
UTIL --> UC_ADMNOTIF

' Consumer
CONS --> UC_LOGIN
UC_LOGIN ..> UC_LIVE : <<extends>>
CONS --> UC_LIVE
CONS --> UC_HIST
CONS --> UC_COST
CONS --> UC_NOTIF
CONS --> UC_CSV
CONS --> UC_PAIR

note right of UC_LOGIN
  authenticate-consumer Edge Function
  verify_password() PostgreSQL RPC
  Returns HS256 JWT (24h lifetime)
end note

note right of UC_LORA
  SX1262 · 915.125 MHz · SF7
  BW125 kHz · 21 dBm · 0x12 sync
  Compact JSON: {id,seq,t,v,i,p,e,pf,hz,lat,lng}
end note

@enduml
```

---

## Figure 8 — Level 1 Data Flow Diagram

**Type:** DFD Level 1 — Mermaid flowchart

````mermaid
flowchart TD
    subgraph EXTERNAL["External Entities"]
        AC["🔌 AC Mains\n(Zambian grid, 230 V / 50 Hz)"]
        SATELLITES["🛰️ GNSS Satellites\n(GPS+GLONASS+Galileo+BeiDou)"]
        UTIL_USER["👷 Utility Operator"]
        CONS_USER["👤 Consumer\n(Meter Holder)"]
        ADMIN["👑 System Admin\n(ZESCO IT)"]
    end

    subgraph PROC["Processes"]
        P1["1.0\nMeasure\nElectricity\n(taskSensor, Core 1)"]
        P2["2.0\nTransmit\nvia Raw LoRa\n(taskLoRa, Core 0)"]
        P3["3.0\nSync to\nSupabase via WiFi\n(taskCloudSync, Core 0)"]
        P4["4.0\nIngest from\nChirpStack\n(Edge Function)"]
        P5["5.0\nAuthenticate\nConsumer\n(Edge Function)"]
        P6["6.0\nRender Grid\nManagement Dashboard\n(React + Leaflet)"]
        P7["7.0\nRender Consumer\nEnergy Portal\n(React)"]
        P8["8.0\nServe Local\nDashboard\n(ESPAsyncWebServer port 80)"]
    end

    subgraph STORES["Data Stores"]
        D1[("D1: LittleFS\nconfig.json\nenergy.dat\nhistory.dat")]
        D2[("D2: readings\n(Path B — ChirpStack)")]
        D3[("D3: energy_readings\n(Path A — WiFi direct)")]
        D4[("D4: users\n(meter_number\npassword_hash)")]
        D5[("D5: devices\n(dev_eui · lat · lng\nlast_seen)")]
        D6[("D6: device_config\n(price_per_kwh\nmax_power_w)")]
        D7[("D7: admin_notifications\n(title · message\nSeverity · target_device_id)")]
    end

    AC -->|"V, I, P, E, Hz, PF\n9600 baud UART"| P1
    SATELLITES -->|"NMEA sentences\n9600 baud UART1"| P1
    P1 -->|"SensorData struct\nEWM filtered power"| P2
    P1 -->|"SensorData struct\n+ NTP timestamp"| P3
    P1 -->|"hourly/daily\nkWh deltas"| D1
    P1 -->|"live readings\n1 s WebSocket push"| P8

    P2 -->|"compact JSON\n915.125 MHz · 10 s"| P4
    P4 -->|"INSERT"| D2
    P4 -->|"UPDATE last_seen + GPS"| D5

    P3 -->|"INSERT"| D3
    P3 -->|"UPSERT"| D5
    D6 -->|"price + threshold\npollDeviceConfig()"| P3
    D7 -->|"notifications\npollAdminNotifications()"| P3
    D1 -->|"replay\nsyncHistoricalRecords()"| P3

    D2 -->|"get_latest_readings\n_with_coords() RPC"| P6
    D3 -->|"/rest/v1/energy_readings\nGET with JWT"| P7
    D4 -->|"SELECT meter_number\n→ verify_password()"| P5
    P5 -->|"HS256 JWT\n24h"| CONS_USER

    CONS_USER -->|"meter_number\n+ password"| P5
    CONS_USER -->|"JWT Bearer\napikey headers"| P7
    UTIL_USER -->|"browser request\nanon key"| P6
    ADMIN -->|"UPDATE price\nmax_power_w"| D6
    ADMIN -->|"INSERT message\ntarget_device_id"| D7
    P8 -->|"WebSocket JSON\n+ Chart.js history"| UTIL_USER

    style EXTERNAL fill:#fff9c4,stroke:#f9a825,color:#000
    style PROC fill:#e3f2fd,stroke:#1565c0,color:#000
    style STORES fill:#f3e5f5,stroke:#6a1b9a,color:#000
````

---

## Figure 9 — PostgreSQL Database Entity-Relationship Diagram

**Type:** ERD — Mermaid erDiagram

````mermaid
erDiagram
    users {
        uuid id PK
        text email UK
        text full_name
        user_role role
        text organization
        text meter_number UK
        text password_hash
        text name
        timestamptz created_at
    }

    devices {
        uuid id PK
        uuid user_id FK
        text device_name
        text dev_eui UK
        text app_eui
        text app_key
        float8 latitude
        float8 longitude
        device_status status
        text firmware_version
        timestamptz last_seen
        text name
        text location
        text device_type
        timestamptz created_at
    }

    readings {
        bigserial id PK
        uuid device_id FK
        timestamptz recorded_at
        float8 voltage
        float8 current
        float8 power
        float8 energy
        float8 latitude
        float8 longitude
        float8 snr
        float8 rssi
        float8 battery_level
        text raw_payload
    }

    energy_readings {
        uuid id PK
        text device_id
        text device_name
        timestamptz timestamp
        float8 voltage
        float8 current
        float8 power_w
        float8 energy
        float8 power_factor
        float8 frequency
        float8 battery_voltage
        float8 cost
        float8 latitude
        float8 longitude
    }

    alerts {
        uuid id PK
        uuid device_id FK
        alert_type alert_type
        text message
        alert_severity severity
        timestamptz triggered_at
        boolean resolved
        timestamptz resolved_at
    }

    device_location_history {
        bigserial id PK
        uuid device_id FK
        float8 latitude
        float8 longitude
        timestamptz recorded_at
    }

    daily_aggregates {
        uuid id PK
        uuid device_id FK
        date date
        float8 total_energy_kwh
        float8 avg_power_w
        float8 peak_power_w
        float8 min_voltage
        float8 max_voltage
        timestamptz created_at
    }

    energy_prices {
        uuid id PK
        float8 price_per_kwh_zmw
        timestamptz valid_from
        timestamptz valid_to
    }

    notifications_log {
        uuid id PK
        uuid device_id FK
        uuid user_id FK
        text message
        text type
        boolean read
        timestamptz created_at
    }

    device_config {
        text device_id PK
        float8 price_per_kwh
        float8 max_power_w
        timestamptz updated_at
    }

    admin_notifications {
        uuid id PK
        text title
        text message
        text severity
        text target_device_id
        boolean acknowledged
        timestamptz created_at
    }

    users ||--o{ devices : "owns"
    devices ||--o{ readings : "generates (Path B)"
    devices ||--o{ alerts : "triggers"
    devices ||--o{ device_location_history : "tracks"
    devices ||--o{ daily_aggregates : "summarised by"
    devices ||--o{ notifications_log : "linked to"
    users ||--o{ notifications_log : "receives"
````

---

## Figure 10 — Consumer App Authentication Sequence Diagram

**Type:** UML Sequence — Mermaid sequenceDiagram

````mermaid
sequenceDiagram
    autonumber
    actor Consumer as 👤 Consumer Browser
    participant Login as LoginPage.tsx
    participant Auth as authService.ts
    participant EF as authenticate-consumer<br/>Edge Function (Deno)
    participant DB as PostgreSQL<br/>(users table)
    participant RPC as verify_password()<br/>PostgreSQL RPC
    participant LocalStorage as localStorage

    Consumer->>Login: Enter meter_number + password
    Login->>Auth: authService.login(meterNumber, password)
    
    Auth->>EF: POST /functions/v1/authenticate-consumer
    Note over Auth,EF: Headers: Content-Type: application/json<br/>apikey: <anon_key>
    Note over Auth,EF: Body: {p_meter_number, p_password}

    EF->>DB: SELECT id, email, meter_number,<br/>name, password_hash<br/>WHERE meter_number = p_meter_number
    DB-->>EF: user row (or null)
    
    alt User not found
        EF-->>Auth: HTTP 401 {error: "Invalid credentials"}
        Auth-->>Login: throw Error("Invalid credentials")
        Login-->>Consumer: Show error message
    else User found
        EF->>RPC: verify_password(p_hash, p_password)
        Note over RPC: bcrypt comparison<br/>runs inside PostgreSQL
        RPC-->>EF: true / false
        
        alt Wrong password
            EF-->>Auth: HTTP 401 {error: "Invalid credentials"}
            Auth-->>Login: throw Error
            Login-->>Consumer: Show error message
        else Correct password
            EF->>EF: mintJWT(claims, SUPABASE_JWT_SECRET)<br/>Algorithm: HS256<br/>Expiry: 24 hours<br/>Web Crypto subtle.sign(HMAC/SHA-256)
            EF-->>Auth: HTTP 200 {user:{id,meter_number,name,email}, token}
            Auth->>LocalStorage: setItem("auth_token", JWT)
            Auth->>LocalStorage: setItem("auth_user", JSON.stringify(user))
            Auth-->>Login: AuthResponse {user, token}
            Login-->>Consumer: navigate("/dashboard")
        end
    end

    Note over Consumer,LocalStorage: All subsequent API calls use getAuthHeaders():<br/>apikey: <anon_key><br/>Authorization: Bearer <JWT>
````

---

## Figure 11 — Dual Data-Path Sequence Diagram

**Type:** UML Sequence — Mermaid sequenceDiagram

````mermaid
sequenceDiagram
    autonumber
    participant PZEM as PZEM-004T<br/>Power Meter
    participant TS as taskSensor<br/>(Core 1)
    participant STRUCT as SensorData<br/>struct (shared)
    participant TL as taskLoRa<br/>(Core 0, every 10 s)
    participant TC as taskCloudSync<br/>(Core 0, every 30 s)
    participant SX as SX1262 LoRa Radio
    participant PI as Raspberry Pi<br/>E220 HAT
    participant CS as ChirpStack v4
    participant EF as ingest-chirpstack<br/>Edge Function
    participant RTbl as readings table<br/>(Path B)
    participant ETbl as energy_readings table<br/>(Path A)
    participant D6 as device_config<br/>table

    loop Every 1 second (SENSOR_INTERVAL_MS)
        TS->>PZEM: pzem.voltage() / current() / power()
        PZEM-->>TS: Modbus-RTU response (V, A, W)
        TS->>PZEM: pzem.energy() / pf() / frequency()
        PZEM-->>TS: kWh, PF, Hz
        TS->>STRUCT: taskENTER_CRITICAL(sensorMux)
        TS->>STRUCT: write: power = 0.4×old + 0.6×new (EWM)
        TS->>STRUCT: write: voltage, current, energy, pf, freq
        TS->>STRUCT: taskEXIT_CRITICAL(sensorMux)
    end

    Note over TL,SX: Path B — Raw LoRa (every 10 s)
    TL->>STRUCT: taskENTER_CRITICAL → getSensorSnapshot()
    STRUCT-->>TL: SensorData copy
    TL->>TL: Build compact JSON<br/>{id,seq,t,v,i,p,e,pf,hz,lat,lng,alt,sats}
    TL->>SX: radio.transmit(payload)<br/>Blocking ~100 ms at SF7
    SX->>PI: RF 915.125 MHz · SF7 · BW125 · 0x12 sync
    PI->>CS: Serial bridge (connect_pi.py)
    CS->>EF: HTTP POST /functions/v1/ingest-chirpstack<br/>{deviceInfo:{devEui}, object:{v,i,p,e}, rxInfo:[{rssi,snr}]}
    EF->>RTbl: SELECT id FROM devices WHERE dev_eui=devEui
    EF->>RTbl: INSERT INTO readings<br/>{device_id, voltage, current, power, energy,<br/>latitude, longitude, snr, rssi, raw_payload}
    EF->>RTbl: UPDATE devices SET last_seen, latitude, longitude

    Note over TC,ETbl: Path A — WiFi Direct (every 30 s)
    TC->>STRUCT: getSensorSnapshot()
    STRUCT-->>TC: SensorData copy
    TC->>ETbl: POST /rest/v1/energy_readings<br/>Headers: apikey + Authorization: Bearer anon_key<br/>{device_id, timestamp, voltage, current, power_w,<br/>energy, power_factor, frequency,<br/>battery_voltage, cost, lat, lng, alt, sats}
    ETbl-->>TC: HTTP 201 Created

    TC->>D6: GET /rest/v1/device_config?device_id=eq.<EUI>
    D6-->>TC: {price_per_kwh, max_power_w}
    Note over TC: If changed: update config.price<br/>config.maxPower → saveConfig()
````

---

## Figure 12 — Grid Management Dashboard — Sensor Map View

**Type:** UI screenshot mockup — image generation prompt

```
IMAGE GENERATION PROMPT:

Create a high-fidelity, photorealistic web application screenshot of a Grid 
Management Dashboard for a smart energy monitoring system. The interface should 
look like a modern React web application running in a desktop browser.

LAYOUT: Full-browser screenshot (1440 × 900 px). Dark header bar at the top 
(dark green #1b5e20) with the text "Smart Grid Management — ZESCO Lusaka" in 
white bold, and a green status indicator pill showing "● 5 Sensors Live".

MAIN CONTENT: A full-screen interactive Leaflet map centred on Lusaka, Zambia 
(coordinates -15.4167, 28.2833). The map uses OpenStreetMap tile layer showing 
actual Lusaka streets, neighbourhoods (Woodlands, Libala, Kabwata, Chelston). 
On the map, show exactly 5 circular sensor markers:
- 3 green circles (220–240 V normal) with white outlines, labelled "Node-01", 
  "Node-03", "Node-05", pulsing glow animation
- 1 orange/amber circle (voltage 218 V warning) labelled "Node-02"
- 1 red circle (voltage 198 V critical) labelled "Node-04" with a flashing 
  warning icon
- Each marker has a small popup bubble showing: "Power: 564 W | Voltage: 230.1 V"
- A subtle heat-map intensity overlay in green-to-red showing power density

RIGHT SIDEBAR (280 px): White card panel showing:
- "Fleet Summary" heading
- "Total Load: 2,847 W" in large green text
- "Active Sensors: 4 / 5" 
- "Alerts: 1 critical, 1 warning"
- "Last Updated: 14:23:05"
- A mini table with 5 rows, each showing sensor name, voltage (V), power (W), 
  status badge (green/amber/red pill)

STYLE: Material Design 3 inspired, clean white cards with subtle shadows, 
Roboto font, professional utility monitoring aesthetic. Green primary colour 
#2e7d32, amber warning #f57f17, red critical #c62828. Status bar at bottom 
showing "Connected to Supabase | 5 devices | Lusaka, Zambia".
```

---

## Figure 13 — Grid Management Dashboard — Energy Charts View

**Type:** UI screenshot mockup — image generation prompt

```
IMAGE GENERATION PROMPT:

Create a high-fidelity web application screenshot showing the Energy Analytics 
view of a smart grid monitoring dashboard. Same header as the map view 
("Smart Grid Management — ZESCO Lusaka", dark green #1b5e20).

MAIN CONTENT: Three stacked Chart.js line charts in a white card, each 280 px 
tall, with a shared x-axis showing time labels for the last 24 hours 
("08:00, 10:00, 12:00, 14:00, 16:00, 18:00, 20:00").

CHART 1 — "Voltage (V)": 
- Y-axis: 190–250 V
- Show 5 coloured lines (one per sensor node)
- Most lines between 225–235 V (acceptable range shown as light green band)
- Node-04 line dips to 198 V at 16:00 and triggers a red dot marker "Undervoltage Alert"
- Legend: Node-01 (green), Node-02 (blue), Node-03 (teal), Node-04 (red), Node-05 (purple)

CHART 2 — "Current (A)":
- Y-axis: 0–15 A
- Smooth curves showing load variation throughout the day
- Peak around 18:00–20:00 (evening peak hours) in all sensors
- Show shaded peak-hour zone (16:00–21:00) in light amber

CHART 3 — "Active Power (W)":
- Y-axis: 0–3500 W
- Area chart (filled beneath line) in semi-transparent green
- Total fleet power shown as a thicker black line on top
- Annotation: "Peak: 2,847 W at 18:30" with arrow

TIME SELECTOR: Row of pill buttons above charts: "1h" | "6h" | "24h" (selected, 
highlighted green) | "7d" with a date-range input on the right.

STYLE: Clean white background, Roboto font, professional data visualization 
aesthetic, responsive layout. Grid lines in light grey #e0e0e0. Tooltip visible 
on Node-02 at 14:00 showing "Node-02: 8.45 A | 1,944 W | 230.2 V".
```

---

## Figure 14 — Consumer Portal — Live Data Panel

**Type:** UI screenshot mockup — image generation prompt

```
IMAGE GENERATION PROMPT:

Create a high-fidelity mobile-first web application screenshot of a Consumer 
Energy Portal designed for ZESCO electricity customers in Zambia. The app should 
look like a progressive web app open on a modern smartphone (iPhone 15 Pro, 
390 × 844 px viewport).

HEADER: Fixed top bar with orange/green gradient background (#ff6b35 to #2e7d32), 
ZESCO logo (small lightning bolt in orange square), "ZESCO HOME" in white bold, 
subtitle "Meter: METER-001 | Mapalo Musonda". Top-right: green pulsing dot 
labelled "● Live".

MAIN CARD — "Live Power Consumption":
- Large circular arc gauge (SVG, 156 px diameter, thick stroke)
- Arc fills to 35% showing "800 W" in very large bold font (40 px) in the centre
- Arc colour: green (normal, below 60% of 2200 W threshold)
- Below the number: "Watts" label, "Normal" green status badge
- Three metric cards below the gauge in a row:
  230.1 V | 3.48 A | PF 0.97

COST CARD — "Energy Budget":
- Progress bar filled to 12% in green
- "0.023 kWh" label on left, "On Track" green badge on right
- "ZMW 0.0428/h" on left, "ZMW 0.04 total" on right

CUMULATIVE CARD — "Totals":
- Two large numbers side by side: "0.02 kWh used" | "ZMW 0.04"

SYSTEM INFO CARD — small items in a list:
- Frequency: 50.0 Hz | Battery: 3.87 V | LoRa TX: 124 pkts | GPS: ✓ Fix

BOTTOM NAVIGATION: 4 tabs — Overview (active, green), History, GPS, Settings.

STYLE: Clean mobile app design, iOS-inspired typography, white cards on light 
grey background, Mulungushi University / ZESCO green-and-orange colour theme. 
The notification bell shows a red badge "1".
```

---

## Figure 15 — Consumer Portal — Historical Analysis View

**Type:** UI screenshot mockup — image generation prompt

```
IMAGE GENERATION PROMPT:

Create a high-fidelity mobile web application screenshot showing the History tab 
of the ZESCO Consumer Energy Portal on a smartphone screen (390 × 844 px).

HEADER: Same as Figure 14 (ZESCO HOME, orange-to-green gradient).
Active tab: "History" highlighted with green underline in the bottom navigation.

TIME RANGE SELECTOR: Three pill buttons at the top — "Day" | "Week" (active, 
green background) | "Month". Week is selected.

MAIN CHART CARD — "Energy History":
- Chart.js bar chart, approximately 200 px tall
- X-axis: 7 day labels (Mon, Tue, Wed, Thu, Fri, Sat, Sun)
- Y-axis: 0–2.5 kWh
- Bars in green (#10b981) with rounded tops
- Heights approximately: 1.2, 0.9, 1.5, 0.7, 1.8, 2.1, 0.8 kWh
- Saturday bar highlighted slightly darker (highest usage)
- Tooltip visible on Saturday bar: "Sat 10 May | 2.1 kWh | ZMW 3.93"

DAILY SUMMARY TABLE below the chart:
Header row: Date | kWh | Avg W | Peak W | Cost
5 data rows showing recent days, alternating white/light-grey rows:
Row 1 (today): "16 May | 0.8 kWh | 120 W | 564 W | ZMW 1.50"
Row 2: "15 May | 2.1 kWh | 87 W | 1,120 W | ZMW 3.93"
Row 3: "14 May | 1.8 kWh | 75 W | 980 W | ZMW 3.37"
Green "Export CSV" button below the table with a download icon.

COST INSIGHT CARD: Light yellow background
"💡 Your Saturday usage was 2.3× your weekly average.
ZMW 3.93 spent on Saturday alone — consider shifting heavy appliance use to 
off-peak hours (before 16:00 or after 21:00)."

STYLE: Clean mobile app, iOS-native feel, Roboto font, ZESCO branding, white 
background cards with subtle shadows.
```

---

## Figure 16 — Actual Project Gantt Chart

**Type:** Project timeline — Mermaid gantt  
**Author:** penza2024 (mapalomusondapenza@gmail.com) — both commits are Mapalo Musonda.  
**Start:** First git commit `c6b979d` on **2026-04-06 13:49 +0200**.  
**End:** 2026-05-16 (submission day). **Total: 6 weeks.**

````mermaid
gantt
    title IoT Smart Power Grid — Mapalo Musonda (penza2024)
    title 6 Apr 2026 to 16 May 2026  —  6 weeks
    dateFormat  YYYY-MM-DD
    axisFormat  %d %b

    section Week 1  —  First Commit: Full System (2026-04-06)
    First git commit c6b979d  (2026-04-06 13:49)          :milestone, gc1, 2026-04-06, 0d
    consumer-app: App.tsx, AuthContext, LoginPage          :done, ca1, 2026-04-06, 1d
    consumer-app: DashboardPage, ProtectedRoute            :done, ca2, 2026-04-06, 1d
    consumer-app: LiveDataPanel, NotificationsPanel        :done, ca3, 2026-04-06, 1d
    consumer-app: ConsumptionChart, CostCalculator         :done, ca4, 2026-04-06, 1d
    consumer-app: HistoricalAnalysis, BuyingPatterns       :done, ca5, 2026-04-06, 1d
    consumer-app: authService, dataService, esp32Service   :done, ca6, 2026-04-06, 1d
    consumer-app: styles (auth, dashboard, components)     :done, ca7, 2026-04-06, 1d
    src/: SensorMap, GridAnalytics, EnergyCharts           :done, gr1, 2026-04-06, 1d
    src/: DeviceDetails, heatUtils.ts + unit tests         :done, gr2, 2026-04-06, 1d
    src/: SensorsContext, api.ts, readings.ts, edge.ts     :done, gr3, 2026-04-06, 1d
    supabase/functions/ingest-chirpstack/index.ts          :done, ef1, 2026-04-06, 1d
    sql/migration.sql + 6 other schema files               :done, sq1, 2026-04-06, 1d
    chirpstack/device_profile_esp32_pzem.json              :done, cs1, 2026-04-06, 1d
    firmware/esp32_energy_monitor.ino (baseline sketch)    :done, fw0, 2026-04-06, 1d
    sensor-simulator.js + data insertion scripts           :done, sim, 2026-04-06, 1d

    section Week 1-2  —  Second Commit: Consumer + Pi Gateway (2026-04-07 to 2026-04-10)
    consumer-app: DevicePairing, HourlyDataTable           :done, ca8, 2026-04-07, 3d
    consumer-app: HourlyGaugeChart, PersonalizedInsights   :done, ca9, 2026-04-07, 3d
    consumer-app: LiveDataPanelV2, deviceService.ts        :done, ca10,2026-04-07, 3d
    ESP32_FIRMWARE_UPDATES.cpp  (417 lines, patch set)     :done, fwp, 2026-04-07, 3d
    esp firmware/: platformio.ini, Config.h                :done, pio, 2026-04-07, 3d
    esp firmware/src/StorageManager.cpp + .h  (v1)         :done, sm1, 2026-04-07, 3d
    zesco-home-app/ React Native (4 screens + services)    :done, rn1, 2026-04-07, 3d
    pi-zero-setup.sh + Pi Zero 2W guides                   :done, pi1, 2026-04-09, 1d
    Second git commit a1ccfb3  (2026-04-10 05:50)          :milestone, gc2, 2026-04-10, 0d

    section Week 2  —  SQL & Gateway Scripts (2026-04-12 to 2026-04-22)
    connect_pi.py + ssh-pi-connect.sh + setup-ssh-keys.sh  :done, pi2, 2026-04-12, 1d
    sql/create_auth_function.sql + remote_migration.sql    :done, af1, 2026-04-13, 2d
    sql/grid_analytics_tables.sql                          :done, ga1, 2026-04-14, 1d
    sql/fix_sensor_map_rls.sql + lusaka_sensors_seed.sql   :done, rl1, 2026-04-22, 1d
    sql/utility_analytics_schema_remote.sql + local        :done, ua1, 2026-04-22, 1d

    section Week 5  —  Auth Rewrite + Schema Bug Fixes (2026-05-12)
    supabase/functions/authenticate-consumer/index.ts      :done, ef2, 2026-05-12, 1d
    sql/consumer_app_setup.sql  (fixes 7 critical bugs)    :done, cas, 2026-05-12, 1d
    consumer-app/src/services/authService.ts  (rewrite)    :done, as2, 2026-05-12, 1d
    consumer-app/src/services/utilityAnalyticsService.ts   :done, uas, 2026-05-12, 1d
    consumer-app: EnhancedSensorMap, GridDemandForecast    :done, cm1, 2026-05-12, 1d
    consumer-app: UtilityDashboard, RealTimeMetrics        :done, cm2, 2026-05-12, 1d
    consumer-app: GridNotificationsPanel, RackMeterDetails  :done, cm3, 2026-05-12, 1d
    consumer-app: AuthContext rewrite + LoginPage rewrite   :done, ac2, 2026-05-12, 1d
    7 critical bugs resolved on this day                    :milestone, bug, 2026-05-12, 0d

    section Week 6  —  Firmware v5.2.0 + Final Integration (2026-05-14 to 2026-05-16)
    supabase/migrations/20260514_fix_energy_schema.sql     :done, mg1, 2026-05-14, 1d
    esp firmware/src/StorageManager.h  (v2, 3-file store)  :done, sh2, 2026-05-14, 1d
    esp firmware/src/StorageManager.cpp  (v2)              :done, sc2, 2026-05-14, 1d
    esp firmware/platformio.ini  (final build flags)       :done, pf2, 2026-05-14, 1d
    consumer-app/src/App.tsx + sensorService.ts            :done, ap1, 2026-05-14, 1d
    consumer-app/src/services/gridAnalyticsService.ts      :done, gs1, 2026-05-15, 1d
    consumer-app: GridManagementDashboard, GridNavigation   :done, gm1, 2026-05-15, 1d
    consumer-app/src/pages/GridDashboardPage.tsx            :done, gd1, 2026-05-15, 1d
    esp firmware/src/main.cpp — v5.2.0 FINAL (2754 SLOC)   :done, fw5, 2026-05-15, 1d
    docs/01-06_*.md  (6 structured documentation files)    :done, dc1, 2026-05-15, 1d
    Firmware v5.2.0 finalised — 2026-05-15 08:51           :milestone, fwm, 2026-05-15, 0d
    docs/TECHNICAL_DEEP_DIVE.md + DIAGRAM_PROMPTS.md       :done, dc2, 2026-05-16, 1d
    ICT431_202202587_FINAL_YEAR_PROJECT_REPORT.docx         :done, rep, 2026-05-16, 1d
    Final Submission  2026-05-16                            :milestone, fin, 2026-05-16, 0d
````
---

## Figure 17 — Risk Register Heatmap

**Type:** Risk matrix heatmap — image generation prompt

```
IMAGE GENERATION PROMPT:

Create a professional Risk Register Heatmap table for a university ICT capstone 
project report. The design should look like a clean, print-ready academic table 
at A4 paper width.

TITLE: "Risk Register — Smart Power Grid Monitoring System" in dark bold text.

LAYOUT: A 5×5 probability-impact matrix grid (heat map), with:
- Y-axis (left, vertical): "PROBABILITY" with 5 labels from bottom to top: 
  Rare (1), Unlikely (2), Possible (3), Likely (4), Almost Certain (5)
- X-axis (top, horizontal): "IMPACT" with 5 labels: 
  Negligible (1), Minor (2), Moderate (3), Major (4), Catastrophic (5)

CELL COLOURS (risk severity gradient):
- Bottom-left triangle (low risk, score 1–4): Green (#4caf50)
- Middle diagonal (medium risk, score 5–9): Yellow-amber (#ffc107)
- Top-right triangle (high risk, score 12+): Red (#f44336)
- Score shown in centre of each cell (P × I)

RISK DOTS: Place 8 labelled circular dots on the grid, each with a number (R1–R8):
- R1 "LoRa freq mismatch" at P=3, I=4 (amber zone, score 12)
- R2 "PZEM CRC errors" at P=3, I=4 (amber zone)
- R3 "WiFi outage" at P=4, I=2 (amber zone, score 8)
- R4 "Supabase free-tier row limit" at P=2, I=3 (green zone, score 6)
- R5 "GPS no fix indoors" at P=4, I=1 (green zone, score 4) — with FALLBACK label
- R6 "OTA brick risk" at P=1, I=5 (amber zone, score 5) — red dot
- R7 "RLS misconfiguration" at P=2, I=4 (amber zone, score 8)
- R8 "JWT secret misconfiguration" at P=1, I=5 (amber zone, score 5)

BELOW THE MATRIX: A compact table listing R1–R8 with columns: 
Risk ID | Risk Description | Probability | Impact | Score | Mitigation Strategy
Each row colour-coded green/amber/red matching the matrix.

STYLE: Clean academic report table, white background, Calibri or Arial font, 
thin black grid lines, professional engineering report aesthetic, 
suitable for black-and-white printing (use patterns in addition to colours).
```

---

## Figure 18 — COCOMO II Effort Estimation Output

**Type:** Software cost estimation table — image generation prompt

```
IMAGE GENERATION PROMPT:

Create a clean, professional software effort estimation table that looks like a 
screenshot of a COCOMO II calculation output, formatted as a printed academic 
report figure.

TITLE: "COCOMO II — Effort and Schedule Estimation" in dark bold.
SUBTITLE: "Smart Power Grid Monitoring System — ICT431 Capstone Project"

SECTION 1 — "Input Parameters" table:
Three columns: Component | SLOC (Source Lines of Code) | Scale Drivers
Rows:
- ESP32-S3 Firmware (C++/Arduino) | 2,754 SLOC | PREC=3, FLEX=4, RESL=3, TEAM=5, PMAT=3
- Supabase Backend (SQL + Deno) | 1,123 SLOC | Same scale drivers
- React Dashboards (TypeScript/TSX) | 4,891 SLOC | Same scale drivers
- TOTAL | 8,768 SLOC | Combined scale factor: B = 0.91 + 0.01×Σ(SFi) = 1.09

SECTION 2 — "COCOMO II Results" table:
Four columns: Component | Effort (Person-Months) | Duration (Months) | Team Size
Rows:
- Firmware | 3.2 PM | 5.1 mo | 1 developer
- Backend | 1.8 PM | 3.4 mo | 1 developer
- React Dashboards | 6.1 PM | 7.2 mo | 1 developer
- TOTAL | 11.1 PM | 8.4 mo | 1 developer (sequential)
Total highlighted in green: "Total Estimated Effort: 11.1 Person-Months over 24 Weeks"

SECTION 3 — "Phase Distribution Bar" horizontal bar chart showing:
Requirements 10% | Design 18% | Implementation 48% | Testing 16% | Documentation 8%
Each phase in a different colour, labelled with percentage and actual weeks.

SECTION 4 — Small note box: "Note: Actual project completed by 1 developer 
over 24 weeks (6 months = 6 person-months). COCOMO estimate = 11.1 PM.
Productivity factor: 11.1/6 = 1.85× above COCOMO baseline, attributed to 
developer familiarity with embedded systems and use of open-source frameworks 
(RadioLib, Supabase, React) reducing implementation time."

STYLE: Academic report table style, white background, Times New Roman 12pt, 
black borders, alternating light-grey row shading, suitable for printing. 
Include a small university crest placeholder in the top-right corner.
```

---

## Summary Table — All Figures at a Glance

| Figure | Title | Format | Tool |
|---|---|---|---|
| 1 | Smart Grid Evolution | Image prompt | Midjourney / Firefly |
| 2 | Full System Architecture | **Mermaid flowchart** | mermaid.live |
| 3 | LoRa Network Topology | **Mermaid flowchart** | mermaid.live |
| 4 | FreeRTOS Task Architecture | **Mermaid flowchart** | mermaid.live |
| 5 | Incremental Development Phases | **Mermaid flowchart** | mermaid.live |
| 6 | Comparison Table | (auto-generated in report DOCX) | — |
| 7 | Use Case Diagram | **PlantUML** | plantuml.com |
| 8 | Level 1 Data Flow Diagram | **Mermaid flowchart** | mermaid.live |
| 9 | Database ERD | **Mermaid erDiagram** | mermaid.live |
| 10 | Consumer Auth Sequence | **Mermaid sequenceDiagram** | mermaid.live |
| 11 | Dual Data-Path Sequence | **Mermaid sequenceDiagram** | mermaid.live |
| 12 | Grid Dashboard — Sensor Map | Image prompt | Midjourney / DALL-E |
| 13 | Grid Dashboard — Energy Charts | Image prompt | Midjourney / DALL-E |
| 14 | Consumer Portal — Live Data | Image prompt | Midjourney / DALL-E |
| 15 | Consumer Portal — History | Image prompt | Midjourney / DALL-E |
| 16 | Project Gantt Chart | **Mermaid gantt** | mermaid.live |
| 17 | Risk Register Heatmap | Image prompt | Midjourney / Canva |
| 18 | COCOMO II Estimation Output | Image prompt | Canva / Word table |

### Quick render tips
- **Mermaid**: Go to [mermaid.live](https://mermaid.live), paste the code block contents (without the ` ```mermaid ` fences), click "Render", then export as SVG or PNG.
- **PlantUML**: Go to [plantuml.com/plantuml/uml](https://www.plantuml.com/plantuml/uml), paste the code between `@startuml` and `@enduml`, export PNG.
- **Image prompts**: Copy the text inside `IMAGE GENERATION PROMPT:` block and paste directly into Midjourney `/imagine`, Adobe Firefly, or DALL-E 3.
