# 🚀 Local Database Quick Reference

## Start Services
```bash
docker-compose up -d
```

## Stop Services
```bash
docker-compose down
```

## Connection Details

| Service | Host | Port | User | Password |
|---------|------|------|------|----------|
| PostgreSQL | localhost | 5432 | postgres | postgres |
| REST API | localhost | 3001 | - | - |

## Common Commands

### Connect to Database
```bash
psql -h localhost -U postgres -d postgres
```

### Query via REST API
```bash
# List all users
curl http://localhost:3001/users

# List all devices
curl http://localhost:3001/devices

# List recent readings (limit 10)
curl "http://localhost:3001/raw_readings?limit=10&order=timestamp.desc"

# Filter by device
curl "http://localhost:3001/raw_readings?device_id=eq.YOUR_DEVICE_ID"
```

### Insert Data
```bash
# Add a reading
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

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f postgres
docker-compose logs -f rest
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
- `raw_readings` - Sensor data
- `energy_prices` - Tariff prices
- `daily_aggregates` - Daily summaries
- `notifications_log` - User notifications
- `alerts` - System alerts

### Views
- `device_summary` - Device statistics
- `alert_summary` - Alert statistics

## Dashboard

Open in browser:
```
dashboard.html
```

Or serve locally:
```bash
python3 -m http.server 8000
# Then visit: http://localhost:8000/dashboard.html
```

## Troubleshooting

### Services won't start
```bash
docker-compose down -v
docker-compose up -d
```

### Can't connect to API
```bash
# Check if running
docker ps | grep supabase

# Check logs
docker-compose logs rest
```

### Reset database
```bash
docker-compose down -v
docker-compose up -d
psql -h localhost -U postgres -d postgres -f sql/schema_simple.sql
```

## Files

| File | Purpose |
|------|---------|
| `docker-compose.yml` | Container configuration |
| `.env.local` | Application config |
| `.env.supabase` | Docker config |
| `dashboard.html` | Web dashboard |
| `sql/schema_simple.sql` | Database schema |

## Status Check

```bash
# Check containers
docker ps | grep supabase

# Check API
curl http://localhost:3001/

# Check database
psql -h localhost -U postgres -d postgres -c "SELECT version();"
```

---

**All services running locally. No external dependencies.**
