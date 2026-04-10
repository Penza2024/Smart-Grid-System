# Raspberry Pi Zero 2W - USB Gadget Mode Setup Guide

## Overview

This guide sets up a Raspberry Pi Zero 2W to connect to your computer via USB using USB Gadget mode (Ethernet over USB). This creates a network connection without needing WiFi or a separate network cable.

---

## Prerequisites

- Raspberry Pi Zero 2W
- MicroSD card (8GB minimum)
- Card reader
- Computer (Mac, Linux, or Windows)
- Raspberry Pi OS Lite (latest)
- USB cable (Data USB port - the inner one)

---

## Step 1: Prepare the MicroSD Card

### 1.1 Flash Raspberry Pi OS

1. Download [Raspberry Pi Imager](https://www.raspberrypi.com/software/)
2. Insert microSD card into card reader
3. Open Raspberry Pi Imager
4. Select:
   - **OS**: Raspberry Pi OS Lite (64-bit)
   - **Storage**: Your microSD card
5. Click **Write** and wait for completion
6. Card will appear as `boot` drive on your computer

---

## Step 2: Enable USB Gadget Mode

### 2.1 Edit config.txt

1. Open the `boot` drive on your computer
2. Find and open `config.txt` with a text editor
3. Go to the **end of the file**
4. Add this line:
   ```
   dtoverlay=dwc2
   ```
5. Save and close

**Example**:
```
# At the end of config.txt, add:
dtoverlay=dwc2
```

### 2.2 Edit cmdline.txt

1. Open `cmdline.txt` with a text editor
2. Find the word `rootwait`
3. After `rootwait`, add a space and paste:
   ```
   modules-load=dwc2,g_ether
   ```

**CRITICAL**: The entire `cmdline.txt` must be ONE SINGLE LINE. Do NOT add line breaks.

**Before**:
```
console=serial0,115200 console=tty1 root=PARTUUID=12345678-02 rootfs=ext4 rootwait
```

**After**:
```
console=serial0,115200 console=tty1 root=PARTUUID=12345678-02 rootfs=ext4 rootwait modules-load=dwc2,g_ether
```

4. Save and close

---

## Step 3: Enable SSH

1. On the `boot` drive, create a new empty file
2. Name it exactly: `ssh` (no file extension, no .txt)
3. Save it

**Result**: You should see a file named `ssh` on the boot drive with no extension.

---

## Step 4: Boot the Pi Zero 2W

1. Eject the microSD card from your computer
2. Insert the microSD card into the Pi Zero 2W
3. Connect the **Data USB port** (inner one labeled "USB") to your computer with a USB cable
4. Wait 30-60 seconds for the Pi to boot

---

## Step 5: Connect via SSH

### 5.1 Find the Pi's IP Address

**On Mac/Linux**:
```bash
# Method 1: Using arp-scan
arp-scan -l | grep -i "raspberry\|b8:27:eb\|dc:a6:32"

# Method 2: Using ping
ping raspberrypi.local

# Method 3: Check connected USB devices
ifconfig | grep -A 5 "usb"
```

**On Windows**:
```bash
# Method 1: Using arp
arp -a | findstr /i "raspberry"

# Method 2: Using ping
ping raspberrypi.local

# Method 3: Check Device Manager for USB Ethernet
```

**Common IP**: `169.254.x.x` (link-local) or `192.168.x.x`

### 5.2 SSH into the Pi

```bash
# Default credentials
ssh pi@raspberrypi.local

# Or use IP address
ssh pi@169.254.x.x

# Password: raspberry (default)
```

---

## Step 6: Initial Configuration

### 6.1 Update System

```bash
sudo apt update
sudo apt upgrade -y
```

### 6.2 Configure Hostname (Optional)

```bash
sudo raspi-config
# Select: System Options → Hostname
# Change from "raspberrypi" to your desired name
# Reboot
```

### 6.3 Set Static IP (Optional)

Edit `/etc/dhcpcd.conf`:

```bash
sudo nano /etc/dhcpcd.conf
```

Add at the end:
```
interface usb0
static ip_address=192.168.137.10/24
static routers=192.168.137.1
static domain_name_servers=8.8.8.8 8.8.4.4
```

Save (Ctrl+X, Y, Enter) and reboot:
```bash
sudo reboot
```

---

## Step 7: Verify USB Gadget Connection

### 7.1 Check Network Interface

```bash
# On Pi Zero 2W
ifconfig

# Should show usb0 interface with IP address
```

### 7.2 Test Connectivity

```bash
# From your computer
ping raspberrypi.local

# Should see responses
```

### 7.3 Check USB Gadget Status

```bash
# On Pi Zero 2W
lsmod | grep g_ether

# Should show: g_ether module loaded
```

---

## Step 8: Install Required Software

### 8.1 Install Node.js (if needed)

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

### 8.2 Install Docker (if needed)

```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker pi
```

### 8.3 Install Git

```bash
sudo apt install -y git
```

---

## Step 9: Clone Your Project

```bash
# SSH into Pi
ssh pi@raspberrypi.local

# Clone your repository
git clone https://github.com/your-repo/smart-grid-system.git
cd smart-grid-system
```

---

## Step 10: Run Your Application

### 10.1 Start Docker Services

```bash
docker-compose up -d
```

### 10.2 Verify Services

```bash
docker-compose ps

# Should show:
# - postgres (running)
# - postgrest (running)
# - Any other services
```

### 10.3 Access Dashboard

From your computer:
```bash
# Access the dashboard
http://raspberrypi.local:3001

# Or use IP
http://192.168.137.10:3001
```

---

## Troubleshooting

### Connection Issues

**Problem**: Can't find Pi on network

**Solutions**:
```bash
# 1. Check if Pi is booting (wait 60 seconds)
# 2. Check USB cable is connected to Data port (inner one)
# 3. Try different USB port on computer
# 4. Check Device Manager (Windows) or System Report (Mac)
# 5. Restart Pi: unplug USB, wait 10 seconds, plug back in
```

### SSH Connection Refused

**Problem**: `ssh: connect to host raspberrypi.local port 22: Connection refused`

**Solutions**:
```bash
# 1. Verify ssh file exists on boot drive
# 2. Reflash SD card and try again
# 3. Check if Pi is fully booted (wait 60 seconds)
# 4. Try using IP address instead of hostname
```

### No Network Interface

**Problem**: `usb0` interface not showing in `ifconfig`

**Solutions**:
```bash
# 1. Verify dtoverlay=dwc2 in config.txt
# 2. Verify modules-load=dwc2,g_ether in cmdline.txt
# 3. Check cmdline.txt is ONE line (no line breaks)
# 4. Reflash SD card and try again
```

### Slow Connection

**Problem**: Network is very slow

**Solutions**:
```bash
# 1. USB 2.0 is slower than WiFi - this is normal
# 2. Try different USB port on computer
# 3. Use shorter USB cable
# 4. Disable other USB devices
```

---

## Network Configuration

### USB Gadget Network Details

| Setting | Value |
|---------|-------|
| Interface | usb0 |
| Protocol | Ethernet over USB |
| Speed | USB 2.0 (480 Mbps theoretical) |
| Actual Speed | 100-200 Mbps typical |
| IP Range | 169.254.x.x (link-local) or 192.168.x.x |
| Hostname | raspberrypi.local |

### Accessing Services

From your computer:

```bash
# SSH
ssh pi@raspberrypi.local

# Web services
http://raspberrypi.local:3001    # PostgREST API
http://raspberrypi.local:5432    # PostgreSQL (if exposed)
http://raspberrypi.local:8080    # Any other services

# Or use IP
ssh pi@192.168.137.10
http://192.168.137.10:3001
```

---

## Advanced Configuration

### 10.1 Enable WiFi (Optional)

If you want WiFi in addition to USB:

```bash
sudo raspi-config
# Select: System Options → Wireless LAN
# Enter your WiFi SSID and password
```

### 10.2 Set Up Automatic Startup

Create `/home/pi/start-services.sh`:

```bash
#!/bin/bash
cd /home/pi/smart-grid-system
docker-compose up -d
```

Make it executable:
```bash
chmod +x /home/pi/start-services.sh
```

Add to crontab:
```bash
crontab -e

# Add this line:
@reboot /home/pi/start-services.sh
```

### 10.3 Monitor System

```bash
# Check CPU temperature
vcgencmd measure_temp

# Check disk usage
df -h

# Check memory
free -h

# Check running processes
top
```

---

## Performance Tips

### 1. Disable Unnecessary Services

```bash
# Disable Bluetooth (saves power)
sudo systemctl disable bluetooth

# Disable WiFi (if not using)
sudo systemctl disable wpa_supplicant
```

### 2. Optimize Docker

```bash
# Limit memory usage
docker update --memory 512m container_name

# Limit CPU usage
docker update --cpus 1 container_name
```

### 3. Use SSD (Optional)

For better performance, consider using a USB SSD instead of microSD:

```bash
# Boot from USB SSD (requires firmware update)
# See: https://www.raspberrypi.com/documentation/computers/raspberry-pi.html
```

---

## Security Considerations

### 1. Change Default Password

```bash
passwd
# Enter new password
```

### 2. Disable SSH Password Auth (Optional)

```bash
# Generate SSH key on your computer
ssh-keygen -t rsa -b 4096

# Copy to Pi
ssh-copy-id pi@raspberrypi.local

# Disable password auth
sudo nano /etc/ssh/sshd_config
# Set: PasswordAuthentication no
# Restart SSH: sudo systemctl restart ssh
```

### 3. Enable Firewall

```bash
sudo apt install -y ufw
sudo ufw enable
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 3001/tcp  # PostgREST
sudo ufw allow 5432/tcp  # PostgreSQL (if needed)
```

---

## Backup and Recovery

### Backup SD Card

**On Mac**:
```bash
# Find disk
diskutil list

# Backup (replace diskX with your disk)
sudo dd if=/dev/diskX of=~/pi-backup.img bs=4m

# Restore
sudo dd if=~/pi-backup.img of=/dev/diskX bs=4m
```

**On Linux**:
```bash
# Backup
sudo dd if=/dev/sdX of=~/pi-backup.img bs=4M

# Restore
sudo dd if=~/pi-backup.img of=/dev/sdX bs=4M
```

---

## Useful Commands

```bash
# System info
uname -a
cat /proc/cpuinfo

# Network info
ifconfig
ip route
cat /etc/resolv.conf

# Service management
sudo systemctl status docker
sudo systemctl restart docker
sudo systemctl enable docker

# Docker commands
docker ps
docker logs container_name
docker exec -it container_name bash

# File management
ls -la
cd /path/to/directory
pwd
```

---

## Integration with Smart Grid System

### 1. Run Supabase Locally

```bash
cd /home/pi/smart-grid-system
docker-compose up -d
```

### 2. Access Dashboard

```bash
# From your computer
http://raspberrypi.local:3001
```

### 3. Insert Test Data

```bash
# SSH into Pi
ssh pi@raspberrypi.local

# Run test data script
psql -h localhost -U postgres -d postgres < DASHBOARD_TEST_DATA_COMPLETE.sql
```

### 4. Access ESP32 Dashboard

If ESP32 is on same network:
```bash
http://192.168.1.100/
```

---

## Next Steps

1. ✅ Set up USB Gadget mode
2. ✅ SSH into Pi Zero 2W
3. ✅ Install Docker and Node.js
4. ✅ Clone your project
5. ✅ Start services
6. ✅ Access dashboard
7. ⏳ Configure WiFi (optional)
8. ⏳ Set up automatic startup
9. ⏳ Enable security features

---

## Support

### Documentation
- [Raspberry Pi Official Docs](https://www.raspberrypi.com/documentation/)
- [USB Gadget Mode](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#usb-gadget-mode)
- [SSH Setup](https://www.raspberrypi.com/documentation/computers/remote-access.html#ssh)

### Troubleshooting
- Check `/var/log/syslog` for errors
- Use `dmesg` to see kernel messages
- Check Docker logs: `docker logs container_name`

---

**Last Updated**: April 8, 2024
**Version**: 1.0.0
**Status**: Complete ✅
