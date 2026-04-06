# ✅ Supabase Local Setup - Ready to Use

Your local Supabase instance is fully operational and ready for development.

## Current Status

```
✅ supabase_postgres  (PostgreSQL 15)     - Up 10 minutes (healthy)
✅ supabase_rest      (PostgREST v12)     - Up 9 minutes
```

## Quick Access

### PostgreSQL Database
```bash
# Connect directly
psql -h localhost -U postgres -d postgres

# Or use docker
docker-compose exec postgres psql -U postgres -d postgres
```

**Credentials:**
- Host: `localhost`
- Port: `5432`
- User: `postgres`
- Password: `postgres`
- Database: `postgres`

### REST API
```bash
# Base URL
http://localhost:3001

# List all tables
curl http://localhost:3001/

# Query users table
curl http://localhost:3001/users

# Query devices table
curl http://localhost:3001/devices

# Query raw readings
curl http://localhost:3001/raw_readings
```

## Database Schema

The following tables are ready to use:

| Table | Purpose |
|-------|---------|
| `users` | User accounts |
| `devices` | IoT devices (ESP32 meters) |
| `raw_readings` | Sensor readings (voltage, current, power, etc.) |
| `energy_prices` | Energy tariff prices |
| `daily_aggregates` | Daily energy summaries |
| `notifications_log` | User notifications |
| `alerts` | System alerts |

## Sample Data

A sample user and device have been created:

```sql
-- User
Email: admin@smartgrid.local
Name: Admin User

-- Device
Name: Main Meter
Device EUI: ESP32-001
Location: Living Room
```

## Common Operations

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

### Query Readings for a Device
```bash
curl "http://localhost:3001/raw_readings?device_id=eq.YOUR_DEVICE_ID&order=timestamp.desc&limit=10"
```

### Get Device Summary
```bash
curl http://localhost:3001/device_summary
```

### Get Alert Summary
```bash
curl http://localhost:3001/alert_summary
```

## Management Commands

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
docker-compose down
```

### Stop and Remove Data
```bash
docker-compose down -v
```

### Restart Services
```bash
docker-compose up -d
```

## SQL Files

Located in `sql/` directory:

- `init_supabase_roles.sql` - Creates roles and extensions
- `complete_schema.sql` - Full schema with RLS policies
- `schema_simple.sql` - Simple schema without RLS
- `energy_monitoring_extensions.sql` - Energy-specific tables

## Next Steps

1. **Load your firmware** - Flash the ESP32 with `firmware/esp32_energy_monitor.ino`
2. **Configure ChirpStack** - Set up LoRaWAN gateway and device profile
3. **Test the API** - Use curl or Postman to verify endpoints
4. **Build your frontend** - Connect your app to `http://localhost:3001`

## Troubleshooting

### Containers won't start
```bash
docker-compose down -v
docker-compose up -d
```

### Can't connect to PostgreSQL
```bash
# Check if container is running
docker ps | grep supabase_postgres

# View logs
docker-compose logs postgres
```

### REST API not responding
```bash
# Check PostgREST logs
docker-compose logs rest

# Verify it's listening
curl -v http://localhost:3001/
```

### Need to reload schema
```bash
# Connect to database
psql -h localhost -U postgres -d postgres

# Drop all tables
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;

# Reload schema
psql -h localhost -U postgres -d postgres -f sql/schema_simple.sql
```

## Architecture

```
ESP32 (PZEM-004T)
    ↓ (LoRaWAN)
ChirpStack Gateway
    ↓ (MQTT/HTTP)
Supabase PostgreSQL
    ↓ (REST API)
Frontend/Mobile App
```

## Files

```
docker-compose.yml              # Container configuration
supabase-local-setup.sh         # Management script
sql/
  ├── init_supabase_roles.sql   # Roles and extensions
  ├── complete_schema.sql       # Full schema with RLS
  └── schema_simple.sql         # Simple schema
```

---

**Status:** ✅ Running and Ready
**Last Updated:** March 27, 2026
**Next:** Load your schema and start inserting data!
