# Local Supabase Setup Guide
## Complete Development Environment

**Date:** March 27, 2026  
**Status:** Ready for Setup  
**Time Required:** 15-20 minutes

---

## OVERVIEW

This guide sets up a complete local Supabase instance using Docker. You'll have:

✅ PostgreSQL database (port 5432)  
✅ Supabase Studio web UI (port 3000)  
✅ REST API (port 3001)  
✅ Auth service (port 9999)  
✅ Realtime WebSocket (port 4000)  
✅ Storage API (port 5000)  
✅ Kong API Gateway (port 8000)  
✅ MailHog for email testing (port 8025)  

---

## PREREQUISITES

### Required
- Docker Desktop (or Docker Engine)
- Docker Compose
- 4GB+ RAM available
- 10GB+ disk space

### Optional
- PostgreSQL client tools (`psql`)
- Git

### Installation

**macOS (using Homebrew):**
```bash
brew install docker docker-compose
# Or install Docker Desktop: https://www.docker.com/products/docker-desktop
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get update
sudo apt-get install docker.io docker-compose
sudo usermod -aG docker $USER
```

**Windows:**
- Download Docker Desktop: https://www.docker.com/products/docker-desktop
- Install and restart

---

## QUICK START (5 MINUTES)

### Step 1: Make Script Executable
```bash
chmod +x supabase-local-setup.sh
```

### Step 2: Start Supabase
```bash
./supabase-local-setup.sh start
```

### Step 3: Access Services

Open in browser:
- **Studio (Web UI):** http://localhost:3000
- **MailHog:** http://localhost:8025

### Step 4: Verify Setup

```bash
./supabase-local-setup.sh status
```

You should see all containers running (green).

---

## DETAILED SETUP

### Step 1: Check Prerequisites

```bash
# Check Docker
docker --version
# Expected: Docker version 20.10+

# Check Docker Compose
docker-compose --version
# Expected: Docker Compose version 1.29+
```

If either is missing, install from:
- Docker: https://docs.docker.com/get-docker/
- Docker Compose: https://docs.docker.com/compose/install/

### Step 2: Verify Files

Ensure these files exist in your project root:
```
✅ docker-compose.yml
✅ kong.yml
✅ .env.supabase
✅ supabase-local-setup.sh
✅ sql/setup.sql
✅ sql/energy_monitoring_extensions.sql
```

### Step 3: Make Script Executable

```bash
chmod +x supabase-local-setup.sh
```

### Step 4: Start Services

```bash
./supabase-local-setup.sh start
```

This will:
1. Start all Docker containers
2. Wait for PostgreSQL to be ready
3. Run database migrations
4. Initialize tables & functions

**Expected output:**
```
✅ Docker is installed
✅ Docker Compose is installed
========================================
Starting Supabase Local Instance
========================================
ℹ️  Starting Docker containers...
ℹ️  Waiting for services to be ready...
✅ Supabase services started successfully
ℹ️  Waiting for database to be ready...
========================================
Initializing Database
========================================
ℹ️  Running database migrations...
✅ PostgreSQL is ready
ℹ️  Running sql/setup.sql...
✅ sql/setup.sql executed
ℹ️  Running sql/energy_monitoring_extensions.sql...
✅ sql/energy_monitoring_extensions.sql executed
```

### Step 5: Access Supabase Studio

Open browser: http://localhost:3000

You should see the Supabase Studio interface.

---

## SERVICE URLS & CREDENTIALS

### Web Interfaces

| Service | URL | Purpose |
|---------|-----|---------|
| Studio | http://localhost:3000 | Web UI for database management |
| MailHog | http://localhost:8025 | Email testing interface |
| Kong Admin | http://localhost:8001 | API Gateway admin |

### API Endpoints

| Service | URL | Purpose |
|---------|-----|---------|
| API Gateway | http://localhost:8000 | Main API endpoint |
| REST API | http://localhost:3001 | PostgREST API |
| Auth API | http://localhost:9999 | Authentication service |
| Realtime | ws://localhost:4000 | WebSocket for real-time updates |
| Storage API | http://localhost:5000 | File storage service |

### Database Connection

| Property | Value |
|----------|-------|
| Host | localhost |
| Port | 5432 |
| Database | postgres |
| User | postgres |
| Password | postgres |

### API Keys

**Anon Key (public):**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6ImFub24iLCJpYXQiOjE2NzAwMDAwMDAsImV4cCI6MTk4NTU2MDAwMH0.MXJX3oPNe5EQBrsCMqWIkXAIdWFVzxaYdJlgf9qLvfU
```

**Service Role Key (private):**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTY3MDAwMDAwMCwiZXhwIjoxOTg1NTYwMDAwfQ.ducMezRl6Z7IoM1GwkJvsXaAu3WvMDv0KxVuVgEcjkY
```

---

## ENVIRONMENT VARIABLES

Update your `.env.local` file:

```bash
# Supabase Local
VITE_SUPABASE_URL=http://localhost:8000
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6ImFub24iLCJpYXQiOjE2NzAwMDAwMDAsImV4cCI6MTk4NTU2MDAwMH0.MXJX3oPNe5EQBrsCMqWIkXAIdWFVzxaYdJlgf9qLvfU
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTY3MDAwMDAwMCwiZXhwIjoxOTg1NTYwMDAwfQ.ducMezRl6Z7IoM1GwkJvsXaAu3WvMDv0KxVuVgEcjkY
```

---

## COMMON COMMANDS

### Start Supabase
```bash
./supabase-local-setup.sh start
```

### Stop Supabase
```bash
./supabase-local-setup.sh stop
```

### Restart Supabase
```bash
./supabase-local-setup.sh restart
```

### Check Status
```bash
./supabase-local-setup.sh status
```

### View Logs
```bash
# All services
./supabase-local-setup.sh logs

# Specific service
./supabase-local-setup.sh logs postgres
./supabase-local-setup.sh logs studio
./supabase-local-setup.sh logs auth
./supabase-local-setup.sh logs rest
./supabase-local-setup.sh logs realtime
./supabase-local-setup.sh logs storage
```

### Connect to Database
```bash
./supabase-local-setup.sh db-connect
```

Or using psql directly:
```bash
psql -h localhost -U postgres -d postgres
```

### Initialize Database
```bash
./supabase-local-setup.sh db-init
```

### Reset Database
```bash
./supabase-local-setup.sh db-reset
```

⚠️ **WARNING:** This deletes all data!

---

## TESTING THE SETUP

### Test 1: Access Studio

1. Open http://localhost:3000
2. You should see Supabase Studio interface
3. Click on "SQL Editor" to verify database connection

### Test 2: Query Database

In Studio SQL Editor:
```sql
SELECT version();
```

Should return PostgreSQL version.

### Test 3: Check Tables

```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';
```

Should show your tables (devices, readings, alerts, etc.)

### Test 4: Test REST API

```bash
curl -X GET http://localhost:3001/rest/v1/devices \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6ImFub24iLCJpYXQiOjE2NzAwMDAwMDAsImV4cCI6MTk4NTU2MDAwMH0.MXJX3oPNe5EQBrsCMqWIkXAIdWFVzxaYdJlgf9qLvfU"
```

### Test 5: Test Authentication

```bash
curl -X POST http://localhost:9999/auth/v1/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123456!"
  }'
```

---

## TROUBLESHOOTING

### Problem: Port Already in Use

**Error:** `Error response from daemon: Ports are not available`

**Solution:**
```bash
# Find process using port
lsof -i :8000  # or :3000, :5432, etc.

# Kill process
kill -9 <PID>

# Or use different ports in docker-compose.yml
```

### Problem: Docker Daemon Not Running

**Error:** `Cannot connect to Docker daemon`

**Solution:**
- macOS: Open Docker Desktop application
- Linux: `sudo systemctl start docker`
- Windows: Open Docker Desktop application

### Problem: Out of Disk Space

**Error:** `no space left on device`

**Solution:**
```bash
# Clean up Docker
docker system prune -a

# Remove volumes
docker volume prune
```

### Problem: Database Connection Failed

**Error:** `FATAL: remaining connection slots are reserved`

**Solution:**
```bash
# Restart PostgreSQL
./supabase-local-setup.sh restart
```

### Problem: Migrations Not Running

**Error:** `sql/setup.sql: No such file or directory`

**Solution:**
```bash
# Verify files exist
ls -la sql/setup.sql
ls -la sql/energy_monitoring_extensions.sql

# Run manually
./supabase-local-setup.sh db-init
```

### Problem: Services Won't Start

**Error:** `docker-compose: command not found`

**Solution:**
```bash
# Install Docker Compose
pip install docker-compose

# Or use newer version
docker compose up -d  # (without hyphen)
```

---

## CONNECTING YOUR APPLICATION

### Update Environment Variables

Create `.env.local`:
```bash
VITE_SUPABASE_URL=http://localhost:8000
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6ImFub24iLCJpYXQiOjE2NzAwMDAwMDAsImV4cCI6MTk4NTU2MDAwMH0.MXJX3oPNe5EQBrsCMqWIkXAIdWFVzxaYdJlgf9qLvfU
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTY3MDAwMDAwMCwiZXhwIjoxOTg1NTYwMDAwfQ.ducMezRl6Z7IoM1GwkJvsXaAu3WvMDv0KxVuVgEcjkY
```

### Update Supabase Client

In `src/lib/supabaseClient.ts`:
```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'http://localhost:8000'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

### Start Your Application

```bash
npm run dev
```

Your app will now connect to local Supabase!

---

## INSERTING TEST DATA

### Using Studio

1. Open http://localhost:3000
2. Go to SQL Editor
3. Run:

```sql
-- Insert test device
INSERT INTO public.devices (user_id, device_name, latitude, longitude)
VALUES (
  (SELECT id FROM public.users LIMIT 1),
  'Test Device',
  -17.8252,
  25.2637
);

-- Insert test reading
INSERT INTO public.readings (device_id, voltage, current, power, energy)
VALUES (
  (SELECT id FROM public.devices LIMIT 1),
  230.5,
  10.2,
  2350,
  0.15
);
```

### Using Node.js Script

Create `insert-test-data.js`:
```javascript
const { createClient } = require('@supabase/supabase-js')

const supabase = createClient(
  'http://localhost:8000',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6ImFub24iLCJpYXQiOjE2NzAwMDAwMDAsImV4cCI6MTk4NTU2MDAwMH0.MXJX3oPNe5EQBrsCMqWIkXAIdWFVzxaYdJlgf9qLvfU'
)

async function insertTestData() {
  // Insert device
  const { data: device } = await supabase
    .from('devices')
    .insert({
      device_name: 'Test Device',
      latitude: -17.8252,
      longitude: 25.2637
    })
    .select()

  console.log('Device inserted:', device)

  // Insert reading
  const { data: reading } = await supabase
    .from('readings')
    .insert({
      device_id: device[0].id,
      voltage: 230.5,
      current: 10.2,
      power: 2350,
      energy: 0.15
    })
    .select()

  console.log('Reading inserted:', reading)
}

insertTestData()
```

Run:
```bash
node insert-test-data.js
```

---

## BACKING UP DATA

### Export Database

```bash
docker-compose exec postgres pg_dump -U postgres postgres > backup.sql
```

### Import Database

```bash
docker-compose exec -T postgres psql -U postgres postgres < backup.sql
```

---

## STOPPING & CLEANUP

### Stop Services (Keep Data)

```bash
./supabase-local-setup.sh stop
```

Data persists in Docker volumes.

### Stop & Remove Everything

```bash
docker-compose down -v
```

⚠️ **WARNING:** This deletes all data!

---

## NEXT STEPS

1. ✅ Start Supabase: `./supabase-local-setup.sh start`
2. ✅ Access Studio: http://localhost:3000
3. ✅ Update `.env.local` with local credentials
4. ✅ Run your app: `npm run dev`
5. ✅ Test database connection
6. ✅ Insert test data
7. ✅ Verify dashboard works

---

## USEFUL LINKS

- **Supabase Docs:** https://supabase.com/docs
- **Docker Docs:** https://docs.docker.com/
- **PostgreSQL Docs:** https://www.postgresql.org/docs/
- **PostgREST Docs:** https://postgrest.org/

---

## QUICK REFERENCE

```bash
# Start
./supabase-local-setup.sh start

# Stop
./supabase-local-setup.sh stop

# Status
./supabase-local-setup.sh status

# Logs
./supabase-local-setup.sh logs

# Connect to DB
./supabase-local-setup.sh db-connect

# Reset (WARNING: deletes data)
./supabase-local-setup.sh db-reset

# Help
./supabase-local-setup.sh help
```

---

**Status:** ✅ Ready to Use  
**Date:** March 27, 2026  
**Version:** 1.0
