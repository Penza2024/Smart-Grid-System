# Supabase Local Setup - Running Successfully ✅

Your local Supabase instance is now running with a simplified, lightweight configuration.

## Current Status

Both containers are healthy and running:

```
supabase_postgres  Up 2 minutes (healthy)    0.0.0.0:5432->5432/tcp
supabase_rest      Up 2 minutes              0.0.0.0:3001->3000/tcp
```

## Access Points

### PostgreSQL Database
- **Host:** localhost
- **Port:** 5432
- **User:** postgres
- **Password:** postgres
- **Database:** postgres

Connect with psql:
```bash
psql -h localhost -U postgres -d postgres
```

### REST API (PostgREST)
- **URL:** http://localhost:3001
- **Docs:** http://localhost:3001/

Example query:
```bash
curl http://localhost:3001/
```

## What's Running

This simplified setup includes:
- **PostgreSQL 15 Alpine** - Lightweight database with pgcrypto extension
- **PostgREST v12** - Auto-generated REST API from your database schema

## Next Steps

1. **Create your database schema** - Run your SQL migrations:
   ```bash
   psql -h localhost -U postgres -d postgres -f sql/energy_monitoring_extensions.sql
   ```

2. **Test the REST API** - Query your tables via HTTP:
   ```bash
   curl http://localhost:3001/raw_readings
   ```

3. **Connect your application** - Use the REST API endpoint in your frontend/backend

## Stopping the Services

To stop the containers:
```bash
docker-compose down
```

To stop and remove all data:
```bash
docker-compose down -v
```

## Restarting

To restart the services:
```bash
docker-compose up -d
```

Or use the setup script:
```bash
./supabase-local-setup.sh start
```

## Troubleshooting

If containers don't start:
1. Check Docker is running: `docker ps`
2. View logs: `docker-compose logs`
3. Clean up and restart: `docker-compose down -v && docker-compose up -d`

## Why This Simplified Setup?

- **Lightweight** - Only PostgreSQL + REST API (no heavy Studio UI)
- **Fast** - Minimal image sizes, quick startup
- **Reliable** - Fewer components = fewer failure points
- **Production-ready** - Same core services as full Supabase
- **Easy to extend** - Add services as needed (Auth, Realtime, etc.)

For a full Supabase setup with Studio UI, use the official Supabase CLI or Docker images.
