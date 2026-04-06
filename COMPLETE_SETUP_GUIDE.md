# 📋 Complete Setup Guide - Smart Grid System

Everything you need to get the system running locally.

## Prerequisites

- Docker & Docker Compose installed
- Node.js 18+ installed
- npm installed

## Quick Start (3 Steps)

### Step 1: Start Docker Services
```bash
docker-compose up -d
```

Wait 10-15 seconds for services to start.

### Step 2: Start React Application
```bash
npm run dev
```

### Step 3: Open Browser
```
http://localhost:5173
```

**That's it!** 🎉

## Detailed Setup

### 1. Verify Prerequisites

```bash
# Check Docker
docker --version
docker-compose --version

# Check Node
node --version
npm --version
```

### 2. Start Docker Services

```bash
# Start containers
docker-compose up -d

# Verify they're running
docker-compose ps
```

Expected output:
```
NAME                STATUS
supabase_postgres   Up X minutes (healthy)
supabase_rest       Up X minutes
```

### 3. Install Dependencies (if needed)

```bash
npm install
```

### 4. Start React Application

```bash
npm run dev
```

Output should show:
```
  VITE v5.4.1  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### 5. Open Application

Open browser and go to: **http://localhost:5173**

## What You Should See

✅ **Title:** "Smart Grid Sensors - Lusaka"
✅ **Buttons:** Map, Analytics, Charts
✅ **Map:** Leaflet map showing Lusaka
✅ **Sensors:** Colored dots on map (green/yellow/red)
✅ **No errors:** No red error banner at top

## Troubleshooting

### Issue: "Error: Server lacks JWT secret"

**Solution:**
```bash
# Stop app (Ctrl+C)
rm -rf node_modules/.vite
npm run dev
```

See `FIX_JWT_ERROR.md` for details.

### Issue: Port 5173 Already in Use

**Solution:**
```bash
# Find process
lsof -ti:5173 | xargs kill -9

# Or use different port
npm run dev -- --port 5174
```

### Issue: Docker Containers Won't Start

**Solution:**
```bash
# Check Docker is running
docker ps

# If not, start Docker Desktop (macOS/Windows)
# Or start Docker daemon (Linux)

# Try again
docker-compose up -d
```

### Issue: Can't Connect to Database

**Solution:**
```bash
# Check containers
docker-compose ps

# View logs
docker-compose logs postgres

# Restart
docker-compose down -v
docker-compose up -d
```

### Issue: No Sensors Showing on Map

**Solution:**
```bash
# Check if data exists
curl http://localhost:3001/devices
curl http://localhost:3001/raw_readings

# If empty, insert test data
curl -X POST http://localhost:3001/raw_readings \
  -H "Content-Type: application/json" \
  -d '{
    "device_id": "YOUR_DEVICE_ID",
    "voltage": 230.5,
    "current": 5.2,
    "power_w": 1196,
    "energy_kwh": 24.5,
    "power_factor": 0.98,
    "frequency": 50.0
  }'
```

## Services Running

| Service | URL | Port | Purpose |
|---------|-----|------|---------|
| React App | http://localhost:5173 | 5173 | Dashboard |
| REST API | http://localhost:3001 | 3001 | Data API |
| PostgreSQL | localhost | 5432 | Database |

## Database Access

### Connect via psql
```bash
psql -h localhost -U postgres -d postgres
```

Credentials:
- User: `postgres`
- Password: `postgres`
- Database: `postgres`

### Query via REST API
```bash
# Get all users
curl http://localhost:3001/users

# Get all devices
curl http://localhost:3001/devices

# Get recent readings
curl "http://localhost:3001/raw_readings?limit=10&order=timestamp.desc"
```

## Common Commands

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f postgres
docker-compose logs -f rest
```

### Stop Services
```bash
# Stop React app
# Press Ctrl+C in terminal

# Stop Docker
docker-compose down
```

### Stop and Remove Data
```bash
docker-compose down -v
```

### Restart Everything
```bash
docker-compose down -v
docker-compose up -d
npm run dev
```

## File Structure

```
.
├── docker-compose.yml          # Docker config
├── .env.local                  # App config
├── .env.supabase              # Docker env
├── src/
│   ├── App.tsx                # Main app
│   ├── components/            # React components
│   ├── context/               # React context
│   ├── lib/
│   │   └── supabaseClient.ts  # API client
│   └── services/
│       ├── api.ts             # REST API service
│       ├── readings.ts        # Readings service
│       └── edge.ts            # Edge functions
├── sql/                        # Database schema
│   ├── schema_simple.sql
│   ├── complete_schema.sql
│   └── init_supabase_roles.sql
└── package.json
```

## Environment Variables

### `.env.local` (Application)
```env
VITE_API_URL=http://localhost:3001
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres
```

### `.env.supabase` (Docker)
```env
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
SUPABASE_REST_URL=http://localhost:3001
```

## Database Schema

### Tables
- `users` - User accounts
- `devices` - IoT devices
- `raw_readings` - Sensor readings
- `energy_prices` - Tariff prices
- `daily_aggregates` - Daily summaries
- `notifications_log` - Notifications
- `alerts` - System alerts

### Sample Data
- User: `admin@smartgrid.local`
- Device: `Main Meter` (ESP32-001)

## Next Steps

1. ✅ Start Docker: `docker-compose up -d`
2. ✅ Start App: `npm run dev`
3. ✅ Open: http://localhost:5173
4. ✅ Explore: Map, Analytics, Charts
5. ✅ Insert Data: Use REST API or dashboard
6. ✅ Build: Add your features

## Documentation

- `START_HERE.md` - Quick start
- `SYSTEM_READY_LOCAL.md` - System overview
- `LOCAL_DATABASE_REFERENCE.md` - Command reference
- `FIX_JWT_ERROR.md` - JWT error fix
- `RESTART_APPLICATION.md` - Restart guide

## Support

**Check logs first:**
```bash
docker-compose logs -f
```

**Test API:**
```bash
curl http://localhost:3001/users
```

**Check database:**
```bash
psql -h localhost -U postgres -d postgres -c "SELECT * FROM users;"
```

---

**Ready?** Run:
```bash
docker-compose up -d && npm run dev
```

Then open: http://localhost:5173

**Questions?** Check the documentation files or review the logs.
