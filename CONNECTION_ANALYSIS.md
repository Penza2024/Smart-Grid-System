# Connection Analysis: Local Supabase ↔ Grid Management Dashboard

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    GRID MANAGEMENT DASHBOARD                     │
│                    (React App - localhost:5173)                  │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ SensorsContext                                           │   │
│  │ - Fetches device data                                    │   │
│  │ - Manages sensor state                                   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                              ↓                                    │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ API Service (src/services/api.ts)                        │   │
│  │ - Direct REST API calls                                  │   │
│  │ - No JWT authentication needed                           │   │
│  │ - Queries: /devices, /raw_readings                       │   │
│  └──────────────────────────────────────────────────────────┘   │
│                              ↓                                    │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ HTTP Fetch (VITE_API_URL=http://localhost:3001)         │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
                    NETWORK BOUNDARY
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    LOCAL SUPABASE (Docker)                       │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ PostgREST (localhost:3001)                               │   │
│  │ - REST API Server                                        │   │
│  │ - Exposes PostgreSQL tables as HTTP endpoints            │   │
│  │ - Configuration:                                         │   │
│  │   - PGRST_DB_URI: postgres://postgres:postgres@postgres  │   │
│  │   - PGRST_DB_SCHEMAS: public                             │   │
│  │   - PGRST_DB_ANON_ROLE: anon                             │   │
│  │   - JWT_SECRET: super-secret-jwt-token-...              │   │
│  └──────────────────────────────────────────────────────────┘   │
│                              ↓                                    │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ PostgreSQL (localhost:5432)                              │   │
│  │ - Database Server                                        │   │
│  │ - Tables: users, devices, raw_readings, etc.             │   │
│  │ - Credentials: postgres:postgres                         │   │
│  │ - Database: postgres                                     │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

## Connection Flow

### 1. Dashboard Initialization
```
App.tsx
  ↓
SensorsProvider (context/SensorsContext.tsx)
  ↓
useEffect → load()
  ↓
fetchLatestReadingsWithCoords() (services/api.ts)
  ↓
HTTP GET http://localhost:3001/raw_readings?select=*&order=timestamp.desc&limit=100
HTTP GET http://localhost:3001/devices
  ↓
PostgREST processes requests
  ↓
PostgreSQL returns data
  ↓
Dashboard renders sensors on map
```

### 2. Data Flow for Charts
```
EnergyCharts.tsx
  ↓
fetchHourlyAggregation() / fetchDailyTotals() (services/energyHistory.ts)
  ↓
HTTP GET http://localhost:3001/raw_readings?timestamp=gte.{startTime}&order=timestamp.asc
  ↓
PostgREST processes request
  ↓
PostgreSQL returns readings
  ↓
Frontend aggregates data (hourly/daily)
  ↓
Charts render with aggregated data
```

## Configuration Details

### Environment Variables (.env.local)
```
VITE_API_URL=http://localhost:3001          # PostgREST endpoint
REACT_APP_API_URL=http://localhost:3001     # Fallback for React
DATABASE_URL=postgresql://...               # Direct DB connection (for Node scripts)
NODE_ENV=development
API_TIMEOUT=30000                           # 30 second timeout
```

### Docker Services (docker-compose.yml)

#### PostgreSQL Container
- **Image**: postgres:15-alpine
- **Container Name**: supabase_postgres
- **Port**: 5432 (exposed to host)
- **Credentials**: postgres:postgres
- **Database**: postgres
- **Network**: supabase (bridge)
- **Health Check**: pg_isready every 10s
- **Volume**: postgres_data (persistent storage)

#### PostgREST Container
- **Image**: postgrest/postgrest:v12.0.1
- **Container Name**: supabase_rest
- **Port**: 3000 (internal) → 3001 (host)
- **Network**: supabase (bridge)
- **Depends On**: postgres (service_healthy)
- **Environment**:
  - `PGRST_DB_URI`: postgres://postgres:postgres@postgres:5432/postgres
  - `PGRST_DB_SCHEMAS`: public
  - `PGRST_DB_ANON_ROLE`: anon
  - `PGRST_APP_SETTINGS_JWT_SECRET`: super-secret-jwt-token-with-at-least-32-characters-long
  - `PGRST_DB_USE_LEGACY_GUCS`: false

## Connection Points

### 1. Dashboard → PostgREST
- **Protocol**: HTTP
- **URL**: http://localhost:3001
- **Method**: GET (read-only)
- **Headers**: Content-Type: application/json
- **Authentication**: None (anon role)
- **Endpoints Used**:
  - `/devices` - Get all devices with coordinates
  - `/raw_readings` - Get sensor readings with filters
  - `/users` - Get user information

### 2. PostgREST → PostgreSQL
- **Protocol**: PostgreSQL wire protocol
- **Host**: postgres (Docker internal DNS)
- **Port**: 5432
- **Credentials**: postgres:postgres
- **Database**: postgres
- **Connection String**: postgres://postgres:postgres@postgres:5432/postgres

### 3. Direct Database Access (for scripts)
- **Protocol**: PostgreSQL wire protocol
- **Host**: localhost (from host machine)
- **Port**: 5432
- **Credentials**: postgres:postgres
- **Database**: postgres
- **Connection String**: postgresql://postgres:postgres@localhost:5432/postgres

## Current Issues & Diagnostics

### Issue: Data Not Showing
**Symptoms**:
- Dashboard shows "Total Sensors: 0"
- Charts are empty
- Analytics show 0 readings

**Possible Causes**:
1. **PostgREST not responding** - REST API hanging on requests
2. **PostgreSQL not accessible** - PostgREST can't connect to database
3. **Schema not loaded** - Tables don't exist in database
4. **No data in database** - Tables are empty
5. **Network connectivity** - Docker containers can't communicate

### Diagnostic Steps

#### Step 1: Check Docker Services
```bash
docker ps
# Should show:
# - supabase_postgres (healthy)
# - supabase_rest (running)
```

#### Step 2: Check PostgreSQL Connection
```bash
psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM public.devices;"
# Should return a number (0 or more)
```

#### Step 3: Check PostgREST Connection
```bash
curl http://localhost:3001/devices
# Should return JSON array (empty or with data)
```

#### Step 4: Check Database Schema
```bash
psql -h localhost -U postgres -d postgres -c "\dt public.*"
# Should list: users, devices, raw_readings, etc.
```

#### Step 5: Check Data Exists
```bash
psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM public.raw_readings;"
# Should return 48 (from insert_data_auto.sql)
```

#### Step 6: Check PostgREST Logs
```bash
docker logs supabase_rest
# Look for connection errors or startup issues
```

## Network Connectivity

### Docker Network: supabase (bridge)
- **Type**: Bridge network
- **Containers**: postgres, rest
- **Internal DNS**: 
  - postgres → resolves to postgres container IP
  - rest → resolves to rest container IP
- **Host Access**: 
  - localhost:5432 → postgres container
  - localhost:3001 → rest container

### Port Mapping
```
Host Machine          Docker Container
localhost:5432   →    postgres:5432
localhost:3001   →    rest:3000
```

## API Endpoints Available

### Devices
```
GET /devices
GET /devices?id=eq.{device_id}
GET /devices?user_id=eq.{user_id}
```

### Raw Readings
```
GET /raw_readings
GET /raw_readings?device_id=eq.{device_id}
GET /raw_readings?timestamp=gte.{iso_timestamp}
GET /raw_readings?order=timestamp.desc&limit=100
```

### Users
```
GET /users
GET /users?email=eq.{email}
```

## Troubleshooting Checklist

- [ ] Docker Desktop is running
- [ ] `docker ps` shows both postgres and rest containers
- [ ] `docker logs supabase_postgres` shows "database system is ready"
- [ ] `docker logs supabase_rest` shows "Listening on port 3000"
- [ ] `psql -h localhost -U postgres -d postgres -c "SELECT 1"` succeeds
- [ ] `curl http://localhost:3001/devices` returns JSON (not timeout)
- [ ] Database schema exists: `psql -h localhost -U postgres -d postgres -c "\dt public.*"`
- [ ] Test data exists: `psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM public.raw_readings;"`
- [ ] Browser console shows no CORS errors
- [ ] Network tab shows successful HTTP requests to localhost:3001

## Next Steps

1. **Restart Docker Services**:
   ```bash
   docker-compose down
   docker-compose up -d
   ```

2. **Verify Services Are Healthy**:
   ```bash
   docker ps
   docker logs supabase_postgres
   docker logs supabase_rest
   ```

3. **Test REST API**:
   ```bash
   curl http://localhost:3001/devices
   curl http://localhost:3001/raw_readings?limit=5
   ```

4. **Reload Dashboard**:
   - Hard refresh browser (Cmd+Shift+R on Mac)
   - Check browser console for errors
   - Verify data appears

5. **If Still Not Working**:
   - Check Docker daemon logs
   - Restart Docker Desktop
   - Verify PostgreSQL data persistence
   - Check for port conflicts
