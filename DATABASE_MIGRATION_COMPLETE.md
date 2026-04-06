# ✅ Database Migration Complete

Successfully migrated from remote Supabase to local Docker-based Supabase instance.

## What Changed

### Before (Remote)
```
VITE_SUPABASE_URL=https://thrzfrtqfaootnbitaud.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### After (Local)
```
VITE_API_URL=http://localhost:3001
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres
```

## Configuration Files Updated

### `.env.local` (Application)
- Removed remote Supabase URLs
- Added local REST API endpoint: `http://localhost:3001`
- Added local PostgreSQL connection: `localhost:5432`

### `.env.supabase` (Docker)
- Simplified to local-only configuration
- Removed JWT secrets and external service URLs
- Focused on PostgreSQL + PostgREST

## Current Setup

### Running Services
```
✅ PostgreSQL 15 (localhost:5432)
✅ PostgREST v12 (localhost:3001)
```

### Connection Details

**PostgreSQL Direct:**
```bash
psql -h localhost -U postgres -d postgres
```

**REST API:**
```bash
curl http://localhost:3001/users
curl http://localhost:3001/devices
curl http://localhost:3001/raw_readings
```

**Dashboard:**
- Open `dashboard.html` in your browser
- Or serve with: `python3 -m http.server 8000`

## Data Storage

All data is stored locally in Docker volume:
```
smartgridsystem_postgres_data
```

To backup:
```bash
docker-compose exec postgres pg_dump -U postgres postgres > backup.sql
```

To restore:
```bash
docker-compose exec -T postgres psql -U postgres postgres < backup.sql
```

## Environment Variables

### For Frontend/Backend Applications

```env
# REST API
VITE_API_URL=http://localhost:3001
REACT_APP_API_URL=http://localhost:3001

# Direct Database (if needed)
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres
```

### For Docker Services

```env
# PostgreSQL
POSTGRES_DB=postgres
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
```

## API Endpoints

All endpoints are now served from the local REST API:

| Endpoint | URL |
|----------|-----|
| Users | `http://localhost:3001/users` |
| Devices | `http://localhost:3001/devices` |
| Raw Readings | `http://localhost:3001/raw_readings` |
| Energy Prices | `http://localhost:3001/energy_prices` |
| Daily Aggregates | `http://localhost:3001/daily_aggregates` |
| Notifications | `http://localhost:3001/notifications_log` |
| Alerts | `http://localhost:3001/alerts` |

## Next Steps

1. **Restart your application** - It will now use the local database
2. **Test the API** - Use the dashboard or curl commands
3. **Load your data** - Insert readings via the REST API
4. **Monitor logs** - `docker-compose logs -f`

## Troubleshooting

### Application can't connect to API
```bash
# Check if services are running
docker ps | grep supabase

# Check logs
docker-compose logs rest
```

### Database connection refused
```bash
# Verify PostgreSQL is running
docker-compose logs postgres

# Restart services
docker-compose down -v
docker-compose up -d
```

### Need to reset everything
```bash
# Stop and remove all data
docker-compose down -v

# Start fresh
docker-compose up -d

# Reload schema
psql -h localhost -U postgres -d postgres -f sql/schema_simple.sql
```

## Files Modified

- `.env.local` - Application environment (removed remote URLs)
- `.env.supabase` - Docker environment (simplified to local only)

## Status

✅ **Migration Complete**
- Remote database connection removed
- Local database connection configured
- All services running and healthy
- Ready for development

---

**Last Updated:** March 27, 2026
**Next:** Start your application and test the local API!
