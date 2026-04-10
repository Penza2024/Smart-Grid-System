# ✅ Raspberry Pi Zero 2W - Ready to Go!

## Firmware Flashed ✅

Your Pi Zero 2W is ready. Now follow these 3 simple steps:

---

## 🚀 Step 1: SSH Into Pi (1 minute)

```bash
ssh pi@raspberrypi.local
# Password: raspberry
```

**If that doesn't work**:
```bash
arp-scan -l | grep -i raspberry
ssh pi@169.254.x.x  # Use the IP you found
```

---

## 🔧 Step 2: Run Setup Script (5-10 minutes)

```bash
curl -O https://raw.githubusercontent.com/your-repo/smart-grid-system/main/pi-zero-setup.sh
chmod +x pi-zero-setup.sh
bash pi-zero-setup.sh
```

**This automatically**:
- Updates system
- Installs Docker
- Installs Docker Compose
- Clones your project
- Starts all services
- Inserts test data

---

## 🌐 Step 3: Access Dashboard (1 minute)

Open in your browser:

```
http://raspberrypi.local:3001
```

**You should see**:
- ✅ Green status indicators
- ✅ Notifications panel with alerts
- ✅ Prices panel with electricity rates
- ✅ All data loading automatically

---

## ✨ That's It!

Your Smart Grid System is now running on Raspberry Pi Zero 2W!

---

## 📊 Quick Commands

### Check Services

```bash
docker-compose ps
```

### View Logs

```bash
docker-compose logs -f
```

### Query Database

```bash
psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM users;"
```

### Stop Services

```bash
docker-compose down
```

### Start Services

```bash
docker-compose up -d
```

---

## 🔍 Verify Everything Works

### Test 1: SSH

```bash
ssh pi@raspberrypi.local
```

✅ Should connect successfully

### Test 2: Services

```bash
docker-compose ps
```

✅ Should show postgres and postgrest running

### Test 3: API

```bash
curl http://localhost:3001/users
```

✅ Should return JSON data

### Test 4: Dashboard

```
http://raspberrypi.local:3001
```

✅ Should load with green status indicators

---

## 📈 What's Running

| Service | Port | Status |
|---------|------|--------|
| Dashboard | 3001 | ✅ Running |
| PostgREST API | 3001 | ✅ Running |
| PostgreSQL | 5432 | ✅ Running |
| SSH | 22 | ✅ Running |

---

## 🎯 Access Points

From your computer:

```
Dashboard:  http://raspberrypi.local:3001
SSH:        ssh pi@raspberrypi.local
API:        http://raspberrypi.local:3001/users
```

---

## 🛠️ Troubleshooting

### Can't SSH?

```bash
# Wait 60 seconds for Pi to boot
# Check USB cable is in Data port (inner one)
# Try: arp-scan -l | grep -i raspberry
# Then: ssh pi@169.254.x.x
```

### Services not running?

```bash
docker-compose logs
docker-compose restart
```

### Dashboard not loading?

```bash
curl http://localhost:3001/users
docker-compose logs postgrest
```

---

## 📚 Full Documentation

- **PI_ZERO_QUICK_START.md** - Quick reference
- **PI_ZERO_SETUP_CHECKLIST.md** - Detailed checklist
- **RASPBERRY_PI_ZERO_2W_USB_GADGET_SETUP.md** - Complete guide
- **DASHBOARD_QUICK_START.md** - Dashboard guide

---

## ⏱️ Total Time

- SSH: 1 minute
- Setup: 5-10 minutes
- Dashboard: 1 minute
- **Total: ~10-15 minutes**

---

## 🎉 You're Done!

Your Smart Grid System is ready to use!

**Access it at**: http://raspberrypi.local:3001

Enjoy! 🚀
