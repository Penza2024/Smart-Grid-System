# 🚀 START HERE - Quick Start Guide

## One Command to Start Everything

```bash
docker-compose up -d && npm run dev
```

That's it! Your system will be running in seconds.

## What This Does

1. **Starts Docker containers:**
   - PostgreSQL database (port 5432)
   - REST API (port 3001)

2. **Starts React application:**
   - Development server (port 5173)
   - Hot reload enabled

## Access Your System

| Service | URL | Purpose |
|---------|-----|---------|
| **Dashboard** | http://localhost:5173 | Main application |
| **REST API** | http://localhost:3001 | Data API |
| **Database** | localhost:5432 | PostgreSQL |

## First Time Setup

### 1. Ensure Docker is Running
```bash
docker --version
docker-compose --version
```

### 2. Start Everything
```bash
docker-compose up -d && npm run dev
```

### 3. Open Browser
```
http://localhost:5173
```

### 4. Verify Connection
- Should see "Smart Grid Sensors - Lusaka" title
- Should NOT see error banner
- Should see map with sensor locations

## Common Commands

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f postgres
docker-compose logs -f rest
```

### Stop Everything
```bash
# Stop React app (Ctrl+C in terminal)

# Stop Docker
docker-compose down
```

### Reset Database
```bash
docker-compose down -v
docker-compose up -d
```

### Test API
```bash
curl http://localhost:3001/users
curl http://localhost:3001/devices
curl http://localhost:3001/raw_readings
```

### Connect to Database
```bash
psql -h localhost -U postgres -d postgres
```

## Troubleshooting

### Port Already in Use
```bash
# Find process using port 5173
lsof -ti:5173 | xargs kill -9

# Or use different port
npm run dev -- --port 5174
```

### Docker Won't Start
```bash
# Check Docker is running
docker ps

# If not, start Docker Desktop (macOS/Windows)
# Or start Docker daemon (Linux)
```

### Application Shows Error
```bash
# Stop app (Ctrl+C)
# Clear cache
rm -rf node_modules/.vite
# Restart
npm run dev
```

### Can't Connect to Database
```bash
# Check containers are running
docker-compose ps

# Restart containers
docker-compose down -v
docker-compose up -d
```

## File Structure

```
.
├── docker-compose.yml          # Docker configuration
├── .env.local                  # Application config
├── .env.supabase              # Docker config
├── src/                        # React application
│   ├── App.tsx
│   ├── components/
│   ├── context/
│   ├── lib/
│   │   └── supabaseClient.ts  # Updated for local API
│   └── services/
├── sql/                        # Database schema
│   ├── schema_simple.sql
│   ├── complete_schema.sql
│   └── init_supabase_roles.sql
├── dashboard.html              # Standalone dashboard
└── package.json
```

## What's Running

### PostgreSQL (Port 5432)
- Database: `postgres`
- User: `postgres`
- Password: `postgres`
- Tables: users, devices, raw_readings, energy_prices, daily_aggregates, notifications_log, alerts

### REST API (Port 3001)
- PostgREST v12
- Auto-generated from PostgreSQL schema
- All tables accessible via HTTP

### React App (Port 5173)
- Smart Grid Dashboard
- Sensor map (Leaflet)
- Analytics & charts
- Device details

## Data Flow

```
ESP32 Sensor
    ↓ (LoRaWAN)
ChirpStack Gateway
    ↓ (HTTP/MQTT)
REST API (localhost:3001)
    ↓
PostgreSQL (localhost:5432)
    ↓
React App (localhost:5173)
```

## Next Steps

1. ✅ Run: `docker-compose up -d && npm run dev`
2. ✅ Open: http://localhost:5173
3. ✅ Explore: Map, Analytics, Charts tabs
4. ✅ Insert data: Use REST API or dashboard
5. ✅ Build: Add your custom features

## Documentation

- `SYSTEM_READY_LOCAL.md` - Complete system overview
- `RESTART_APPLICATION.md` - Detailed restart guide
- `LOCAL_DATABASE_REFERENCE.md` - Command reference
- `DATABASE_MIGRATION_COMPLETE.md` - Migration details
- `SUPABASE_READY.md` - Database setup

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

**Ready?** Run this now:
```bash
docker-compose up -d && npm run dev
```

Then open: http://localhost:5173

**That's it!** 🎉
