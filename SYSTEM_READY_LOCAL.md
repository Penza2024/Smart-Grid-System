# ✅ Smart Grid System - Local Setup Complete

Your entire Smart Grid System is now configured to run locally with no external dependencies.

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Your Local Machine                        │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  React Application (Port 5173)                       │   │
│  │  - Smart Grid Dashboard                             │   │
│  │  - Sensor Map (Leaflet)                             │   │
│  │  - Analytics & Charts                               │   │
│  └──────────────────────────────────────────────────────┘   │
│                          ↓                                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  REST API (Port 3001)                               │   │
│  │  - PostgREST v12                                    │   │
│  │  - Auto-generated from PostgreSQL schema            │   │
│  └──────────────────────────────────────────────────────┘   │
│                          ↓                                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  PostgreSQL Database (Port 5432)                    │   │
│  │  - Users, Devices, Readings, Prices, Alerts        │   │
│  │  - Docker Volume: smartgridsystem_postgres_data    │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## Running Services

### 1. PostgreSQL Database
```bash
# Status
docker ps | grep supabase_postgres

# Connect
psql -h localhost -U postgres -d postgres

# Credentials
User: postgres
Password: postgres
Port: 5432
```

### 2. REST API (PostgREST)
```bash
# Status
docker ps | grep supabase_rest

# Test
curl http://localhost:3001/users

# Port: 3001
```

### 3. React Application
```bash
# Start
npm run dev

# Access
http://localhost:5173

# Port: 5173
```

## Quick Start

### Start All Services

```bash
# 1. Start Docker containers
docker-compose up -d

# 2. Start React app
npm run dev

# 3. Open browser
# http://localhost:5173
```

### Stop All Services

```bash
# Stop React app (Ctrl+C in terminal)

# Stop Docker containers
docker-compose down
```

## Database Tables

| Table | Purpose | Records |
|-------|---------|---------|
| `users` | User accounts | 1 (admin@smartgrid.local) |
| `devices` | IoT devices | 1 (Main Meter) |
| `raw_readings` | Sensor data | Ready for data |
| `energy_prices` | Tariff prices | 1 (fallback: 1.25 ZMW/kWh) |
| `daily_aggregates` | Daily summaries | Ready for data |
| `notifications_log` | User notifications | Ready for data |
| `alerts` | System alerts | Ready for data |

## API Endpoints

All endpoints are served from `http://localhost:3001`:

```bash
# Users
GET  http://localhost:3001/users
POST http://localhost:3001/users

# Devices
GET  http://localhost:3001/devices
POST http://localhost:3001/devices

# Readings
GET  http://localhost:3001/raw_readings
POST http://localhost:3001/raw_readings

# Energy Prices
GET  http://localhost:3001/energy_prices
POST http://localhost:3001/energy_prices

# Daily Aggregates
GET  http://localhost:3001/daily_aggregates
POST http://localhost:3001/daily_aggregates

# Notifications
GET  http://localhost:3001/notifications_log
POST http://localhost:3001/notifications_log

# Alerts
GET  http://localhost:3001/alerts
POST http://localhost:3001/alerts
```

## Configuration Files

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

### `docker-compose.yml`
- PostgreSQL 15 Alpine
- PostgREST v12.0.1
- Persistent volume for data

## Sample Data

### User
```json
{
  "email": "admin@smartgrid.local",
  "name": "Admin User"
}
```

### Device
```json
{
  "name": "Main Meter",
  "device_eui": "ESP32-001",
  "location": "Living Room"
}
```

## Common Tasks

### Insert a Reading
```bash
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

### Query Readings
```bash
# Last 10 readings
curl "http://localhost:3001/raw_readings?limit=10&order=timestamp.desc"

# For specific device
curl "http://localhost:3001/raw_readings?device_id=eq.YOUR_DEVICE_ID"
```

### Backup Database
```bash
docker-compose exec postgres pg_dump -U postgres postgres > backup.sql
```

### Restore Database
```bash
docker-compose exec -T postgres psql -U postgres postgres < backup.sql
```

## Troubleshooting

### Application won't start
```bash
# Check if port 5173 is in use
lsof -ti:5173 | xargs kill -9

# Clear cache and restart
rm -rf node_modules/.vite
npm run dev
```

### Can't connect to database
```bash
# Check Docker services
docker-compose ps

# View logs
docker-compose logs postgres

# Restart services
docker-compose down -v
docker-compose up -d
```

### API not responding
```bash
# Check if REST API is running
curl http://localhost:3001/

# View logs
docker-compose logs rest

# Restart
docker-compose restart rest
```

## Documentation

- `RESTART_APPLICATION.md` - How to restart the app
- `LOCAL_DATABASE_REFERENCE.md` - Quick command reference
- `DATABASE_MIGRATION_COMPLETE.md` - Migration details
- `SUPABASE_READY.md` - Database setup details
- `dashboard.html` - Standalone dashboard

## Next Steps

1. ✅ **Start services:** `docker-compose up -d && npm run dev`
2. ✅ **Open dashboard:** http://localhost:5173
3. ✅ **Insert test data:** Use REST API or dashboard
4. ✅ **Monitor data:** View in application or via API
5. ✅ **Build features:** Add your custom functionality

## System Status

- ✅ PostgreSQL running (localhost:5432)
- ✅ REST API running (localhost:3001)
- ✅ Application configured (localhost:5173)
- ✅ Database schema loaded
- ✅ Sample data inserted
- ✅ All services healthy

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the documentation files
3. Check Docker logs: `docker-compose logs -f`
4. Check browser console: F12 → Console tab

---

**Status:** ✅ Ready to Use
**Last Updated:** March 27, 2026
**Environment:** Local Development (Docker)
**Next:** Run `npm run dev` and start building!
