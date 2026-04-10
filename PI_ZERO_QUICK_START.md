# Raspberry Pi Zero 2W - Quick Start (After Firmware Flashed)

## ✅ Firmware Flashed - Now Do This

### Step 1: Insert SD Card & Connect USB

1. Insert microSD card into Pi Zero 2W
2. Connect **Data USB port** (inner one) to your computer
3. Wait 60 seconds for Pi to boot

### Step 2: SSH Into Pi

```bash
# From your computer
ssh pi@raspberrypi.local

# Password: raspberry
```

If that doesn't work, try:
```bash
ssh pi@169.254.x.x
# Find IP: arp-scan -l | grep -i raspberry
```

### Step 3: Run Automated Setup

```bash
# Download setup script
curl -O https://raw.githubusercontent.com/your-repo/smart-grid-system/main/pi-zero-setup.sh

# Make executable
chmod +x pi-zero-setup.sh

# Run setup (takes 5-10 minutes)
bash pi-zero-setup.sh
```

**What it does**:
- ✅ Updates system
- ✅ Installs Docker
- ✅ Installs Docker Compose
- ✅ Installs Node.js
- ✅ Clones your project
- ✅ Starts services
- ✅ Inserts test data

### Step 4: Access Dashboard

Once setup completes, open in browser:

```
http://raspberrypi.local:3001
```

Or use IP:
```
http://192.168.137.10:3001
```

---

## 🔍 Verify Everything Works

### Check Services Running

```bash
docker-compose ps

# Should show:
# postgres    running
# postgrest   running
```

### Check Logs

```bash
docker-compose logs -f postgrest
```

### Test API

```bash
curl http://localhost:3001/users
```

### Test Dashboard

```bash
# From your computer
curl http://raspberrypi.local:3001 | head -20
```

---

## 📊 Access Points

| Service | URL | Port |
|---------|-----|------|
| Dashboard | http://raspberrypi.local:3001 | 3001 |
| PostgREST API | http://raspberrypi.local:3001 | 3001 |
| PostgreSQL | localhost:5432 | 5432 |
| SSH | raspberrypi.local | 22 |

---

## 🛠️ Common Commands

### SSH Into Pi

```bash
ssh pi@raspberrypi.local
```

### View Services

```bash
docker-compose ps
```

### View Logs

```bash
docker-compose logs -f
```

### Stop Services

```bash
docker-compose down
```

### Start Services

```bash
docker-compose up -d
```

### Restart Services

```bash
docker-compose restart
```

### Insert More Test Data

```bash
psql -h localhost -U postgres -d postgres < DASHBOARD_TEST_DATA_COMPLETE.sql
```

### Query Database

```bash
psql -h localhost -U postgres -d postgres

# Then:
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM notifications_log;
SELECT COUNT(*) FROM energy_prices;
```

---

## 🚨 Troubleshooting

### Can't SSH

```bash
# Wait 60 seconds for Pi to boot
# Try using IP instead of hostname
arp-scan -l | grep -i raspberry
ssh pi@169.254.x.x
```

### Services Not Starting

```bash
# Check logs
docker-compose logs

# Restart
docker-compose restart

# Check disk space
df -h

# Check memory
free -h
```

### Dashboard Not Loading

```bash
# Check if PostgREST is running
docker-compose ps postgrest

# Check logs
docker-compose logs postgrest

# Test API
curl http://localhost:3001/users
```

### Database Connection Error

```bash
# Check if PostgreSQL is running
docker-compose ps postgres

# Check logs
docker-compose logs postgres

# Restart
docker-compose restart postgres
```

---

## 📈 Next Steps

1. ✅ SSH into Pi
2. ✅ Run setup script
3. ✅ Access dashboard
4. ✅ Verify services
5. ⏳ Configure WiFi (optional)
6. ⏳ Set up auto-start (optional)
7. ⏳ Enable security (optional)

---

## 📚 Full Documentation

For detailed setup, see:
- **RASPBERRY_PI_ZERO_2W_USB_GADGET_SETUP.md** - Complete guide
- **DASHBOARD_QUICK_START.md** - Dashboard guide
- **DATABASE_SCHEMA_REFERENCE.md** - Database reference

---

## ⏱️ Estimated Time

- SSH connection: 1 minute
- Setup script: 5-10 minutes
- Dashboard access: 1 minute
- **Total: ~10-15 minutes**

---

## ✨ You're Done!

Your Smart Grid System is now running on Raspberry Pi Zero 2W!

Access it at: **http://raspberrypi.local:3001**

Enjoy! 🎉
