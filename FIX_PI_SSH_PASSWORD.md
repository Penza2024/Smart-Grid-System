# Fix Pi Zero SSH Password Authentication

The Pi was flashed with password authentication disabled. You need to re-enable it on the microSD card.

## Option 1: Re-flash with Password Auth Enabled (Recommended)

### Using Raspberry Pi Imager:

1. **Insert microSD card** into your Mac
2. **Download Raspberry Pi Imager** (if not already installed)
   - https://www.raspberrypi.com/software/
3. **Open Raspberry Pi Imager**
4. **Choose OS**: Raspberry Pi OS Lite (Legacy)
5. **Choose Storage**: Your microSD card
6. **Click Settings** (gear icon):
   - Set hostname: `penza`
   - Enable SSH: ✓ (Use password authentication)
   - Set username: `pi`
   - Set password: `666666`
   - Configure WiFi (optional)
7. **Write** and wait for completion
8. **Eject** the card and insert into Pi Zero

Then try:
```bash
ssh pi@penza.local
# Password: 666666
```

---

## Option 2: Manual Fix on Boot Partition

If you want to keep the current installation:

### 1. Mount the microSD card on Mac

The card should auto-mount. Check:
```bash
ls /Volumes/
```

You should see `boot` and `rootfs` volumes.

### 2. Edit SSH config on boot partition

```bash
# Navigate to boot
cd /Volumes/boot

# Create/edit sshd_config
sudo nano sshd_config
```

Add or uncomment these lines:
```
PasswordAuthentication yes
PubkeyAuthentication yes
PermitRootLogin no
```

Save (Ctrl+X, Y, Enter)

### 3. Eject and test

```bash
# Eject
diskutil eject /Volumes/boot
diskutil eject /Volumes/rootfs

# Insert into Pi and wait 60 seconds
# Then try SSH
ssh pi@penza.local
# Password: 666666
```

---

## Option 3: Use SSH Keys Instead

If you have the Pi running, you can set up key-based auth:

```bash
# Generate key (if you don't have one)
ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519 -N ""

# Try to copy key (might fail if password auth is off)
ssh-copy-id -i ~/.ssh/id_ed25519.pub pi@penza.local
```

---

## Recommended: Re-flash with Imager

This is the cleanest solution. The Imager GUI makes it easy to set password auth during flashing.

1. Download: https://www.raspberrypi.com/software/
2. Select OS: **Raspberry Pi OS Lite (Legacy)**
3. Click Settings and enable SSH with password
4. Write to card
5. Insert into Pi and wait 60 seconds
6. SSH with: `ssh pi@penza.local` (password: `666666`)

---

## Verify SSH is Working

Once connected:

```bash
# Check SSH service
sudo systemctl status ssh

# Check SSH config
sudo cat /etc/ssh/sshd_config | grep -i password

# Should show:
# PasswordAuthentication yes
```

---

## If Still Having Issues

Try verbose SSH to see what's happening:

```bash
ssh -vvv pi@penza.local
```

Look for lines like:
- `Authentications that can continue: publickey` - Password auth is OFF
- `Authentications that can continue: password` - Password auth is ON
