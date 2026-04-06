# Connection Summary: Dashboard ↔ Local Supabase

## Quick Overview

Your Smart Grid System uses a **local Supabase instance** (Docker-based) instead of the remote cloud version. The dashboard communicates with this local instance through a REST API.

```
Dashboard (React)
    ↓ HTTP
PostgREST (REST API)
    ↓ PostgreSQL Protocol
PostgreSQL (Database)
```

## Key Components

### 1. Dashboard (Frontend)
- **Location**: React app running on localhost:5173
- **Files**: `src/context/SensorsContext.tsx`, `src/services/api.ts`
- **Purpose**: Displays sensor data, charts, and analytics
- **Communication**: HTTP requests to REST API

### 2. PostgREST (REST API)
- **Location**: Docker container on localhost:3001
- **Purpose**: Exposes PostgreSQL tables as HTTP endpoints
- **Configuration**: `docker-compose.yml`
- **Endpoints**: `/devices`, `/raw_readings`, `/users`

### 3. PostgreSQL (Database)
- **Location**: Docker container on localhost:5432
- **Purpose**: Stores all application data
- **Credentials**: postgres:postgres
- **Tables**: users, devices, raw_readings, energy_prices, etc.

## How Data Flows

### When Dashboard Loads:
1. React app starts on localhost:5173
2. `SensorsContext` initializes
3. Calls `fetchLatestReadingsWithCoords()` from `api.ts`
4. Makes HTTP GET to `http://localhost:3001/devices`
5. Makes HTTP GET to `http://localhost:3001/raw_readings?limit=100`
6. PostgREST queries PostgreSQL database
7. Returns JSON data to dashboard
8. Dashboard renders sensors on map

### When User Views Charts:
1. User clicks "Charts" tab
2. `EnergyCharts` component loads
3. Calls `fetchHourlyAggregation()` or `fetchDailyTotals()`
4. Makes HTTP GET to `http://localhost:3001/raw_readings?timestamp=gte.{date}`
5. PostgREST queries PostgreSQL
6. Frontend aggregates data (hourly/daily)
7. Charts render with aggregated data

## Configuration Files

### `.env.local` (Environment Variables)
```
VITE_API_URL=http://localhost:3001          # Where dashboard finds REST API
DATABASE_URL=postgresql://...               # For direct DB access (scripts)
NODE_ENV=development
API_TIMEOUT=30000
```

### `docker-compose.yml` (Docker Services)
```yaml
services:
  postgres:                                  # Database
    image: postgres:15-alpine
    ports: 5432:5432
    
  rest:                                      # REST API
    image: postgrest/postgrest:v12.0.1
    ports: 3001:3000
    depends_on: postgres (healthy)
```

### `src/services/api.ts` (API Client)
```typescript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Fetches devices and readings from REST API
export async function fetchLatestReadingsWithCoords(): Promise<LatestReading[]> {
  const response = await fetch(`${API_URL}/raw_readings?...`);
  // ... process and return data
}
```

## Connection Checklist

Before troubleshooting, verify:

- [ ] Docker Desktop is running
- [ ] Both containers are running: `docker ps`
- [ ] PostgreSQL is accessible: `psql -h localhost -U postgres -d postgres -c "SELECT 1"`
- [ ] REST API responds: `curl http://localhost:3001/devices`
- [ ] Database has data: `psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM raw_readings"`
- [ ] `.env.local` has `VITE_API_URL=http://localhost:3001`
- [ ] Dashboard is running: `npm run dev`
- [ ] Browser can reach localhost:5173

## Common Issues & Solutions

### Issue: "Total Sensors: 0" on Dashboard
**Cause**: REST API not returning devices
**Solution**:
1. Check if containers are running: `docker ps`
2. Test REST API: `curl http://localhost:3001/devices`
3. Check database has devices: `psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM devices"`
4. Restart services: `docker-compose down && docker-compose up -d`

### Issue: REST API Hanging/Timeout
**Cause**: PostgREST can't connect to PostgreSQL
**Solution**:
1. Check PostgreSQL logs: `docker logs supabase_postgres`
2. Check PostgREST logs: `docker logs supabase_rest`
3. Verify PostgreSQL is healthy: `docker ps` (should show "healthy")
4. Restart Docker: `docker-compose down && docker-compose up -d`

### Issue: "No data in database"
**Cause**: Schema not loaded or data not inserted
**Solution**:
1. Load schema: `psql -h localhost -U postgres -d postgres -f sql/schema_simple.sql`
2. Insert test data: `psql -h localhost -U postgres -d postgres -f insert_data_auto.sql`
3. Verify: `psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM raw_readings"`

### Issue: CORS Errors in Browser Console
**Cause**: PostgREST not configured for CORS
**Solution**: PostgREST allows all origins by default. Check:
1. Browser console for actual error message
2. Network tab to see request/response
3. PostgREST logs: `docker logs supabase_rest`

## Diagnostic Commands

```bash
# Check Docker services
docker ps
docker logs supabase_postgres
docker logs supabase_rest

# Test database connection
psql -h localhost -U postgres -d postgres -c "SELECT 1"

# Check database schema
psql -h localhost -U postgres -d postgres -c "\dt public.*"

# Count data in tables
psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM public.devices"
psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM public.raw_readings"

# Test REST API
curl http://localhost:3001/devices
curl http://localhost:3001/raw_readings?limit=5
curl http://localhost:3001/users

# View environment
cat .env.local | grep VITE_API_URL

# Restart services
docker-compose down
docker-compose up -d
```

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         HOST MACHINE                             │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Browser (localhost:5173)                                 │   │
│  │ ┌────────────────────────────────────────────────────┐   │   │
│  │ │ React Dashboard                                    │   │   │
│  │ │ - SensorsContext                                   │   │   │
│  │ │ - EnergyCharts                                     │   │   │
│  │ │ - GridAnalytics                                    │   │   │
│  │ └────────────────────────────────────────────────────┘   │   │
│  │              ↓ HTTP (fetch)                               │   │
│  │  http://localhost:3001/devices                            │   │
│  │  http://localhost:3001/raw_readings                       │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ Docker Network (supabase)                                │   │
│  │                                                           │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │ PostgREST Container (localhost:3001)              │  │   │
│  │  │ - Listens on port 3000 (mapped to 3001)           │  │   │
│  │  │ - Exposes PostgreSQL as REST API                  │  │   │
│  │  │ - Endpoints: /devices, /raw_readings, /users      │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  │                    ↓ PostgreSQL Protocol                  │   │
│  │  ┌────────────────────────────────────────────────────┐  │   │
│  │  │ PostgreSQL Container (localhost:5432)             │  │   │
│  │  │ - Database: postgres                              │  │   │
│  │  │ - User: postgres                                  │  │   │
│  │  │ - Tables: users, devices, raw_readings, etc.      │  │   │
│  │  │ - Volume: postgres_data (persistent)              │  │   │
│  │  └────────────────────────────────────────────────────┘  │   │
│  │                                                           │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

## Next Steps

1. **Run Diagnostics**:
   ```bash
   chmod +x diagnose-connection.sh
   ./diagnose-connection.sh
   ```

2. **If All Tests Pass**:
   - Reload dashboard: Cmd+Shift+R
   - Check browser console for errors
   - Verify data appears

3. **If Tests Fail**:
   - Follow the troubleshooting steps in the diagnostic output
   - Check Docker logs for specific errors
   - Restart services and try again

4. **For Development**:
   - Keep `docker-compose up -d` running in background
   - Run `npm run dev` to start dashboard
   - Make code changes and they'll hot-reload
   - Use browser DevTools to debug API calls

## Files Reference

- **Configuration**: `.env.local`, `docker-compose.yml`
- **Frontend**: `src/context/SensorsContext.tsx`, `src/services/api.ts`
- **Database**: `sql/schema_simple.sql`, `insert_data_auto.sql`
- **Diagnostics**: `diagnose-connection.sh`, `CONNECTION_ANALYSIS.md`
