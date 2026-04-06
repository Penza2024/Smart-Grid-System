# Supabase Local - Quick Start (5 Minutes)

## TL;DR

```bash
# 1. Start Supabase
./supabase-local-setup.sh start

# 2. Open in browser
# Studio: http://localhost:3000
# MailHog: http://localhost:8025

# 3. Update .env.local
VITE_SUPABASE_URL=http://localhost:8000
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6ImFub24iLCJpYXQiOjE2NzAwMDAwMDAsImV4cCI6MTk4NTU2MDAwMH0.MXJX3oPNe5EQBrsCMqWIkXAIdWFVzxaYdJlgf9qLvfU

# 4. Run your app
npm run dev

# 5. Done! 🎉
```

---

## PREREQUISITES

- Docker Desktop installed
- Docker Compose installed
- 4GB+ RAM available

**Don't have Docker?**
- macOS: https://www.docker.com/products/docker-desktop
- Linux: `sudo apt-get install docker.io docker-compose`
- Windows: https://www.docker.com/products/docker-desktop

---

## STEP-BY-STEP

### 1. Start Supabase (2 min)

```bash
./supabase-local-setup.sh start
```

Wait for output:
```
✅ Supabase services started successfully
```

### 2. Access Services (1 min)

Open in browser:
- **Studio:** http://localhost:3000 (database UI)
- **MailHog:** http://localhost:8025 (email testing)

### 3. Update Environment (1 min)

Edit `.env.local`:
```bash
VITE_SUPABASE_URL=http://localhost:8000
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6ImFub24iLCJpYXQiOjE2NzAwMDAwMDAsImV4cCI6MTk4NTU2MDAwMH0.MXJX3oPNe5EQBrsCMqWIkXAIdWFVzxaYdJlgf9qLvfU
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvY2FsIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTY3MDAwMDAwMCwiZXhwIjoxOTg1NTYwMDAwfQ.ducMezRl6Z7IoM1GwkJvsXaAu3WvMDv0KxVuVgEcjkY
```

### 4. Run Your App (1 min)

```bash
npm run dev
```

Open: http://localhost:5173

### 5. Done! 🎉

Your app is now connected to local Supabase!

---

## COMMON COMMANDS

```bash
# Start
./supabase-local-setup.sh start

# Stop
./supabase-local-setup.sh stop

# Restart
./supabase-local-setup.sh restart

# Status
./supabase-local-setup.sh status

# View logs
./supabase-local-setup.sh logs

# Connect to database
./supabase-local-setup.sh db-connect

# Reset database (WARNING: deletes data)
./supabase-local-setup.sh db-reset
```

---

## SERVICE URLS

| Service | URL |
|---------|-----|
| Studio | http://localhost:3000 |
| API | http://localhost:8000 |
| REST API | http://localhost:3001 |
| Auth | http://localhost:9999 |
| Realtime | ws://localhost:4000 |
| Storage | http://localhost:5000 |
| MailHog | http://localhost:8025 |
| PostgreSQL | localhost:5432 |

---

## DATABASE CREDENTIALS

```
Host: localhost
Port: 5432
Database: postgres
User: postgres
Password: postgres
```

---

## TROUBLESHOOTING

**Port already in use?**
```bash
# Find process
lsof -i :8000

# Kill it
kill -9 <PID>
```

**Docker not running?**
- macOS: Open Docker Desktop
- Linux: `sudo systemctl start docker`
- Windows: Open Docker Desktop

**Services won't start?**
```bash
# Check logs
./supabase-local-setup.sh logs

# Restart
./supabase-local-setup.sh restart
```

---

## NEXT STEPS

1. ✅ Start Supabase
2. ✅ Update `.env.local`
3. ✅ Run your app
4. ✅ Test database connection
5. ✅ Insert test data
6. ✅ Build features!

---

**For detailed setup:** See `SUPABASE_LOCAL_SETUP.md`

**Ready?** Run: `./supabase-local-setup.sh start`
