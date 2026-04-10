# Raspberry Pi Zero 2W Setup Checklist

## ✅ Pre-Setup (Already Done)

- [x] Firmware flashed to microSD card
- [x] config.txt edited (dtoverlay=dwc2 added)
- [x] cmdline.txt edited (modules-load=dwc2,g_ether added)
- [x] ssh file created on boot drive
- [x] microSD card inserted into Pi Zero 2W
- [x] Data USB port connected to computer

---

## 🔄 Setup Steps (Do These Now)

### Step 1: Connect via SSH

- [ ] Wait 60 seconds for Pi to boot
- [ ] Open terminal/command prompt
- [ ] Run: `ssh pi@raspberrypi.local`
- [ ] Enter password: `raspberry`
- [ ] Verify you're logged in (see `pi@raspberrypi:~$` prompt)

**If SSH fails**:
- [ ] Try: `arp-scan -l | grep -i raspberry` to find IP
- [ ] Try: `ssh pi@169.254.x.x` (use found IP)
- [ ] Wait another 30 seconds and retry
- [ ] Check USB cable is connected to Data port (inner one)

### Step 2: Download Setup Script

```bash
curl -O https://raw.githubusercontent.com/your-repo/smart-grid-system/main/pi-zero-setup.sh
chmod +x pi-zero-setup.sh
```

- [ ] Script downloaded
- [ ] Script is executable

### Step 3: Run Setup Script

```bash
bash pi-zero-setup.sh
```

- [ ] System updating...
- [ ] Docker installing...
- [ ] Docker Compose installing...
- [ ] Node.js installing...
- [ ] Project cloning...
- [ ] Services starting...
- [ ] Test data inserting...
- [ ] Setup complete message shown

**Estimated time: 5-10 minutes**

### Step 4: Verify Services

```bash
docker-compose ps
```

- [ ] postgres: running
- [ ] postgrest: running
- [ ] All services show "Up"

### Step 5: Test API

```bash
curl http://localhost:3001/users
```

- [ ] Returns JSON response
- [ ] No errors in output

### Step 6: Access Dashboard

From your computer, open browser:

```
http://raspberrypi.local:3001
```

- [ ] Dashboard loads
- [ ] Status indicators show green
- [ ] Notifications panel visible
- [ ] Prices panel visible

---

## 🎯 Verification Tests

### Test 1: SSH Connection

```bash
ssh pi@raspberrypi.local
```

- [ ] Connection successful
- [ ] Logged in as pi user

### Test 2: Docker Status

```bash
docker ps
```

- [ ] Shows running containers
- [ ] postgres and postgrest listed

### Test 3: Database Connection

```bash
psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM users;"
```

- [ ] Returns count (should be 1 or more)
- [ ] No connection errors

### Test 4: API Endpoint

```bash
curl http://localhost:3001/notifications_log?limit=5
```

- [ ] Returns JSON array
- [ ] Shows notifications data

### Test 5: Dashboard Load

```bash
curl http://raspberrypi.local:3001 | head -20
```

- [ ] Returns HTML
- [ ] Contains "Smart Grid" or "Dashboard"

### Test 6: Data Verification

```bash
psql -h localhost -U postgres -d postgres -c "
SELECT 
  (SELECT COUNT(*) FROM users) as users,
  (SELECT COUNT(*) FROM devices) as devices,
  (SELECT COUNT(*) FROM notifications_log) as notifications,
  (SELECT COUNT(*) FROM energy_prices) as prices;
"
```

- [ ] users: 1+
- [ ] devices: 1+
- [ ] notifications: 5+
- [ ] prices: 5+

---

## 🌐 Network Access

### From Your Computer

- [ ] Can ping Pi: `ping raspberrypi.local`
- [ ] Can SSH: `ssh pi@raspberrypi.local`
- [ ] Can access dashboard: `http://raspberrypi.local:3001`
- [ ] Can query API: `curl http://raspberrypi.local:3001/users`

### From Pi Zero 2W

- [ ] Can access localhost: `curl http://localhost:3001/users`
- [ ] Can see network interface: `ifconfig | grep usb0`
- [ ] Can ping computer: `ping 192.168.137.1`

---

## 📊 Dashboard Verification

### Notifications Panel

- [ ] Panel visible
- [ ] Shows "Loading..." initially
- [ ] Shows unread notifications
- [ ] Displays emoji indicators (💰 ⚡ 🔌 ⚠️)
- [ ] Shows timestamps

### Prices Panel

- [ ] Panel visible
- [ ] Shows "Loading..." initially
- [ ] Shows electricity prices
- [ ] Displays tariff types
- [ ] Shows prices in ZMW/kWh format

### Status Indicators

- [ ] Green dot for API status
- [ ] Green dot for Database status
- [ ] Shows "Connected" text

### Other Panels

- [ ] Users panel loads data
- [ ] Devices panel loads data
- [ ] Readings panel loads data
- [ ] Aggregates panel loads data

---

## 🔧 Optional Configuration

### Enable WiFi (Optional)

```bash
sudo raspi-config
# System Options → Wireless LAN
```

- [ ] WiFi SSID entered
- [ ] WiFi password entered
- [ ] Connected to WiFi

### Set Static IP (Optional)

```bash
sudo nano /etc/dhcpcd.conf
# Add USB interface config
```

- [ ] Static IP configured
- [ ] Reboot successful
- [ ] IP persists after reboot

### Enable Auto-Start (Optional)

```bash
crontab -e
# Add: @reboot /home/pi/start-services.sh
```

- [ ] Cron job added
- [ ] Services start on reboot

### Enable Security (Optional)

```bash
sudo ufw enable
sudo ufw allow 22/tcp
sudo ufw allow 3001/tcp
```

- [ ] Firewall enabled
- [ ] SSH port allowed
- [ ] API port allowed

---

## 🚨 Troubleshooting Checklist

### If SSH Fails

- [ ] Wait 60 seconds for Pi to boot
- [ ] Check USB cable connected to Data port
- [ ] Try different USB port on computer
- [ ] Find IP: `arp-scan -l | grep -i raspberry`
- [ ] Try IP: `ssh pi@169.254.x.x`
- [ ] Reflash SD card if still failing

### If Services Don't Start

- [ ] Check disk space: `df -h` (need 2GB+)
- [ ] Check memory: `free -h` (need 512MB+)
- [ ] Check Docker: `docker ps`
- [ ] View logs: `docker-compose logs`
- [ ] Restart: `docker-compose restart`

### If Dashboard Won't Load

- [ ] Check PostgREST running: `docker-compose ps postgrest`
- [ ] Check logs: `docker-compose logs postgrest`
- [ ] Test API: `curl http://localhost:3001/users`
- [ ] Check firewall: `sudo ufw status`
- [ ] Restart services: `docker-compose restart`

### If Database Connection Fails

- [ ] Check PostgreSQL running: `docker-compose ps postgres`
- [ ] Check logs: `docker-compose logs postgres`
- [ ] Verify credentials: user=postgres, password=postgres
- [ ] Restart: `docker-compose restart postgres`

---

## 📋 Final Checklist

### System Ready

- [ ] Pi Zero 2W booted
- [ ] SSH connection working
- [ ] Docker installed and running
- [ ] Docker Compose installed
- [ ] Project cloned

### Services Running

- [ ] PostgreSQL running
- [ ] PostgREST running
- [ ] All containers healthy

### Data Loaded

- [ ] Test user created
- [ ] Test device created
- [ ] Test notifications inserted
- [ ] Test prices inserted

### Dashboard Working

- [ ] Dashboard loads
- [ ] Status indicators green
- [ ] Notifications display
- [ ] Prices display
- [ ] All panels functional

### Network Access

- [ ] SSH working
- [ ] API accessible
- [ ] Dashboard accessible
- [ ] Can query database

---

## 🎉 Success Criteria

✅ **All of the above checked** = System is ready!

---

## 📞 Quick Reference

### SSH

```bash
ssh pi@raspberrypi.local
```

### Docker Commands

```bash
docker-compose ps          # View services
docker-compose logs -f     # View logs
docker-compose restart     # Restart services
docker-compose down        # Stop services
docker-compose up -d       # Start services
```

### Database Commands

```bash
psql -h localhost -U postgres -d postgres
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM notifications_log;
SELECT COUNT(*) FROM energy_prices;
```

### Dashboard URL

```
http://raspberrypi.local:3001
```

---

## ⏱️ Timeline

| Step | Time | Status |
|------|------|--------|
| SSH Connection | 1 min | ⏳ |
| Setup Script | 5-10 min | ⏳ |
| Services Start | 2 min | ⏳ |
| Dashboard Load | 1 min | ⏳ |
| **Total** | **~10-15 min** | ⏳ |

---

## 🎯 Next Steps After Setup

1. ✅ Verify all checklist items
2. ✅ Access dashboard
3. ✅ Test all features
4. ⏳ Configure WiFi (optional)
5. ⏳ Set up auto-start (optional)
6. ⏳ Enable security (optional)
7. ⏳ Connect ESP32 to same network
8. ⏳ Integrate with mobile app

---

## 📚 Documentation

- **PI_ZERO_QUICK_START.md** - Quick start guide
- **RASPBERRY_PI_ZERO_2W_USB_GADGET_SETUP.md** - Detailed setup
- **DASHBOARD_QUICK_START.md** - Dashboard guide
- **DATABASE_SCHEMA_REFERENCE.md** - Database reference

---

**Status**: Ready to setup ✅
**Last Updated**: April 8, 2024
**Version**: 1.0.0
