# Smart Grid System

Energy monitoring platform for ZESCO / Lusaka, Zambia.

Collects real-time electricity data from ESP32-based sensors via LoRaWAN (ChirpStack), stores in Supabase (PostgreSQL), and surfaces two React dashboards: a utility/grid operator view and a consumer energy portal.

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Local Setup](#local-setup)
- [Vercel Deployment (Free Tier)](#vercel-deployment-free-tier)
- [Database Setup](#database-setup)
- [Edge Functions](#edge-functions)
- [ESP32 Firmware](#esp32-firmware)
- [ChirpStack Integration](#chirpstack-integration)
- [Test Data](#test-data)
- [Documentation](#documentation)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend (Grid) | React 18, TypeScript, Vite 5, Leaflet, Chart.js |
| Frontend (Consumer) | React 18, TypeScript, Vite 5, Recharts, Leaflet |
| Backend/Database | PostgreSQL 15 via Supabase |
| Backend Functions | Deno (Supabase Edge Functions) |
| LoRaWAN | ChirpStack v4 |
| Firmware | C++ / PlatformIO, FreeRTOS (ESP32-S3) |
| Sensor | PZEM-004T v3.0 |
| MCU | Heltec WiFi LoRa 32 V4 (ESP32-S3) |

---

## Project Structure

```
Smart Grid System/
├── src/                     # Grid management React app (root)
│   ├── components/          # SensorMap, GridAnalytics, EnergyCharts, DeviceDetails
│   ├── services/            # API, readings, energyHistory, edge
│   ├── context/             # SensorsContext
│   └── lib/                 # Supabase client
├── consumer-app/            # Consumer energy portal (React)
│   └── src/
│       ├── components/      # GridManagementDashboard, UtilityDashboard, etc.
│       ├── pages/           # LoginPage, GridDashboardPage
│       ├── services/        # authService, sensorService, gridAnalyticsService
│       ├── context/         # AuthContext
│       └── lib/             # Supabase client
├── sql/                     # Database schema and migration scripts
├── supabase/functions/      # Edge Functions (ingest-chirpstack, authenticate-consumer)
├── chirpstack/              # ChirpStack device profile for ESP32 + PZEM
├── docs/                    # Project documentation
└── [scripts]                # Sensor simulator, data insertion, setup helpers
```

---

## Local Setup

### Prerequisites

- **Node.js** >= 18 (install via [nvm](https://github.com/nvm-sh/nvm) or [nodejs.org](https://nodejs.org))
- **npm** >= 9 (comes with Node.js)
- **Git**
- **Docker Desktop** (optional, for local database)
- **Supabase CLI** (optional, for Edge Functions): `npm install -g supabase`
- **PlatformIO** (optional, for firmware): VS Code extension or `pip install platformio`

### 1. Clone the Repository

```bash
git clone <repo-url>
cd Smart-Grid-System
```

### 2. Grid Management App (Root)

```bash
# Install dependencies
npm install

# Create environment file
cp .env.local.example .env.local
# Edit .env.local with your Supabase credentials

# Start development server
npm run dev
# Opens on http://localhost:5173
```

### 3. Consumer App

```bash
cd consumer-app

# Install dependencies
npm install

# Check .env.local exists (uses remote Supabase by default)
# or copy from example:
cp .env.example .env

# Start development server
npm run dev
# Opens on http://localhost:5174
```

### 4. Local Database (Docker - Alternative to Cloud Supabase)

If you want to run everything locally without depending on Supabase cloud:

```bash
# Start PostgreSQL + PostgREST
docker compose up -d

# Source local env vars
export $(grep -v '^#' .env.supabase | xargs)

# Run schema setup
psql "$DATABASE_URL" -f sql/setup.sql

# Seed test data
node insert-lusaka-data.js
node insert-week-data.js
```

When using local DB, set your `.env.local` files to:
```
VITE_API_URL=http://localhost:3001
VITE_SUPABASE_URL=http://localhost:3001
```

To stop the local database:
```bash
docker compose down
```

### 5. Environment Variables Reference

#### Root App (`/.env.local`)
| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_SUPABASE_URL` | Supabase project URL | `https://xyz.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon/public key | `eyJhbGci...` |
| `VITE_API_URL` | REST API URL | `https://xyz.supabase.co/rest/v1` |
| `VITE_ESP32_URL` | ESP32 direct HTTP endpoint (dev) | `http://192.168.1.100` |

#### Consumer App (`/consumer-app/.env.local`)
| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_SUPABASE_URL` | Supabase project URL | `https://xyz.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon/public key | `eyJhbGci...` |
| `VITE_API_URL` | REST API URL | `https://xyz.supabase.co/rest/v1` |
| `VITE_APP_NAME` | App display name | `Smart Grid Consumer` |

---

## Vercel Deployment (Free Tier)

Both apps can be deployed on Vercel's free tier (Hobby plan). Each app is deployed as a **separate Vercel project**.

### Prerequisites

- [Vercel account](https://vercel.com) (sign up with GitHub/GitLab/email)
- Vercel CLI (optional): `npm install -g vercel`

### Deploy Grid Management App (Root)

**Option A: Via Vercel Dashboard (Recommended for first-time)**

1. Push your repository to GitHub/GitLab
2. Go to [vercel.com](https://vercel.com) → **Add New Project**
3. Import your repository
4. Configure:
   - **Root Directory:** `./` (leave as is)
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Node.js Version:** 18.x
5. Add environment variables (from `.env.local`):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_API_URL`
6. Click **Deploy**

**Option B: Via Vercel CLI**

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy grid management app (from root)
vercel --prod

# Follow prompts:
# - Set up and deploy? Y
# - Directory: ./
# - Override settings? N (auto-detects Vite)
# - Add env vars when prompted
```

After deployment, go to your Vercel dashboard → project → **Settings → Environment Variables** to add missing vars.

### Deploy Consumer App

**Option A: Via Dashboard**

1. Vercel → **Add New Project** → Import repo
2. Configure:
   - **Root Directory:** `consumer-app` (click **Edit** → select folder)
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Node.js Version:** 18.x
3. Add environment variables (from `consumer-app/.env.local`)
4. Click **Deploy**

**Option B: Via CLI**

```bash
cd consumer-app
vercel --prod
# Select root directory: consumer-app
```

### SPA Routing (vercel.json)

Both apps include a `vercel.json` that rewrites all routes to `index.html` so React Router works on page refresh.

The config in `vercel.json`:
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

This is already added to both apps — no action needed.

### Post-Deployment

1. **Custom Domain (optional):** Vercel → Project → **Domains** → add your domain
2. **Verify:** Open the deployment URLs and confirm both apps load
3. **Check API:** Ensure the apps can reach Supabase (check browser console)
4. **Edge Functions:** These stay on Supabase; they don't need Vercel

### Free Tier Limits

| Feature | Limit |
|---------|-------|
| Bandwidth | 100 GB/month |
| Builds | 6,000 minutes/month |
| Serverless Functions | 100 GB-hours/month |
| Concurrent builds | 1 |
| Custom domains | 100 |
| Teams | Hobby: 1 member |

---

## Database Setup

Run in the Supabase SQL Editor (Dashboard → SQL Editor) in this order:

1. **Core schema:** Copy contents of `sql/migration.sql`
2. **Consumer app extras:** Copy `sql/consumer_app_setup.sql`
3. **Grid analytics (optional):** Copy `sql/grid_analytics_tables.sql`
4. **Utility analytics (optional):** Copy `sql/utility_analytics_schema_remote.sql`
5. **Seed data (optional):** Copy `sql/lusaka_sensors_seed.sql`

Or, for a quick all-in-one setup, use `sql/complete_schema.sql` then seed with:
```bash
node insert-lusaka-data.js
node insert-week-data.js
```

---

## Edge Functions

```bash
# Login to Supabase CLI
supabase login

# Link to your project
supabase link --project-ref <your-project-ref>

# Deploy functions
supabase functions deploy authenticate-consumer
supabase functions deploy ingest-chirpstack
```

---

## ESP32 Firmware

```bash
# Open the firmware project in VS Code (PlatformIO)
cd /path/to/e220-configurator

# Build
pio run -e heltec_wifi_lora_32_V4

# Upload (board connected via USB)
pio run -e heltec_wifi_lora_32_V4 --target upload

# Monitor serial output
pio device monitor --baud 115200
```

**First-boot provisioning:**
1. Board creates WiFi AP named `EnergyMonitor-Pro`
2. Connect to the AP and open `http://192.168.4.1`
3. Enter home WiFi credentials and LoRa settings
4. Board reboots into STA mode and begins transmitting

---

## ChirpStack Integration

1. Import device profile from `chirpstack/device_profile_esp32_pzem.json`
2. Register a device with the ESP32's DevEUI (shown on OLED at boot)
3. Add an HTTP Integration pointing to:
   ```
   https://<your-project>.supabase.co/functions/v1/ingest-chirpstack
   ```
4. Pre-register the device in the `devices` table:
   ```sql
   INSERT INTO devices (user_id, device_name, dev_eui, latitude, longitude)
   VALUES ('<user_uuid>', 'Meter-001', '<DevEUI>', -15.3875, 28.3228);
   ```

---

## Test Data

Without hardware, you can simulate sensor data:

```bash
# One week of synthetic readings for all devices
node insert-week-data.js

# Continuous data stream (Ctrl+C to stop)
node sensor-simulator.js
```

**Test login credentials for consumer app:**
```
Meter Number: METER-001
Password:     password123
```

---

## Build for Production

```bash
# Grid management app → dist/
npm run build

# Consumer app → consumer-app/dist/
cd consumer-app && npm run build
```

---

## Documentation

See the [`docs/`](docs/) folder for in-depth guides:

| File | Contents |
|------|----------|
| [01_architecture.md](docs/01_architecture.md) | Full system architecture, component map, tech stack |
| [02_firmware.md](docs/02_firmware.md) | ESP32 firmware versions, pin map, libraries, data format |
| [03_database_schema.md](docs/03_database_schema.md) | PostgreSQL schema, views, RLS, Edge Functions |
| [04_development_log.md](docs/04_development_log.md) | Chronological development log with decisions |
| [05_bugs_and_fixes.md](docs/05_bugs_and_fixes.md) | Every bug found and how it was fixed |
| [06_deployment.md](docs/06_deployment.md) | General deployment guide |
| [07_vercel_deployment.md](docs/07_vercel_deployment.md) | Vercel free tier deployment guide |
