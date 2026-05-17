# Raspberry Pi Zero 2W - Connection Troubleshooting

## Current Status
❌ Pi not detected on network
❌ No USB devices found
❌ No link-local addresses

---

## Step-by-Step Troubleshooting

### Phase 1: Physical Hardware Check

**1. Check the USB Cable**
- [ ] Is it a **data cable** (not just power)?
  - Test: Connect to another device (phone, tablet) - does it show up?
  - If unsure, try a different cable
- [ ] Is the cable fully inserted into the Pi?
- [ ] Try a different USB port on your Mac
- [ ] Try all USB ports on your Mac (front, back, different hubs)

**2. Check the Pi Zero Board**
- [ ] Look for a small **red LED** on the board
  - Should be ON or blinking when powered
  - If no LED, the Pi may not be getting power
- [ ] Check the **inner USB port** (labeled "USB")
  - NOT the outer power port
  - The data port is smaller and closer to the center
- [ ] Look for any visible damage or loose components

**3. Power Check**
- [ ] Is the Pi getting power?
  - Red LED should be on
  - If no LED, try a different USB cable
  - Try plugging directly into Mac (not through hub)
- [ ] Wait 2-3 minutes after plugging in
  - Pi takes time to boot

---

### Phase 2: SD Card Verification

**1. Check if SD Card Was Flashed**
- [ ] Eject the SD card from the Pi
- [ ] Insert into card reader on your Mac
- [ ] Does it appear as a drive named "boot"?
  - If NO: SD card wasn't flashed, need to reflash
  - If YES: Continue to next step

**2. Verify USB Gadget Files**
On the "boot" drive, check for:
- [ ] `config.txt` file exists
- [ ] `cmdline.txt` file exists
- [ ] `ssh` file exists (no extension, empty file)

**3. Check config.txt**
- [ ] Open `config.txt` with a text editor
- [ ] Scroll to the END of the file
- [ ] Look for this line: `dtoverlay=dwc2`
  - If NOT there: Add it and save
  - If there: Continue

**4. Check cmdline.txt**
- [ ] Open `cmdline.txt` with a text editor
- [ ] Find the word `rootwait`
- [ ] After `rootwait`, look for: `modules-load=dwc2,g_ether`
  - If NOT there: Add it after `rootwait` (same line, with space)
  - If there: Continue
- [ ] **CRITICAL**: Entire file must be ONE LINE (no line breaks)

**5. Check ssh File**
- [ ] Look for a file named exactly `ssh` (no extension)
- [ ] If NOT there: Create it
  - Right-click → New File
  - Name it `ssh` (no .txt extension)
  - Leave it empty

---

### Phase 3: Reflash SD Card (If Needed)

If the SD card doesn't have the right files:

**1. Download Raspberry Pi Imager**
- Go to: https://www.raspberrypi.com/software/
- Download for Mac

**2. Flash the Card**
- Open Raspberry Pi Imager
- Select:
  - OS: Raspberry Pi OS Lite (64-bit)
  - Storage: Your microSD card
- Click Write
- Wait for completion

**3. Add USB Gadget Files**
After flashing, the card appears as "boot" drive:

**Edit config.txt:**
- Open with text editor
- Go to END of file
- Add: `dtoverlay=dwc2`
- Save

**Edit cmdline.txt:**
- Open with text editor
- Find: `rootwait`
- After `rootwait`, add: ` modules-load=dwc2,g_ether`
- **Keep as ONE LINE**
- Save

**Create ssh file:**
- Right-click → New File
- Name: `ssh` (no extension)
- Leave empty
- Save

**4. Eject and Test**
- Eject the boot drive
- Insert SD card into Pi
- Connect USB cable to inner port
- Wait 2-3 minutes
- Run diagnostics again

---

### Phase 4: Test Connection

After completing Phase 1-3:

```bash
# Run diagnostics
./pi-zero-diagnostics.sh

# If Pi appears, try SSH
ssh pi@raspberrypi.local

# Password: raspberry
```

---

## Common Issues & Fixes

### "No USB devices found"
- **Cause**: Cable is power-only or not connected to data port
- **Fix**: Try different cable, use inner USB port

### "No link-local addresses"
- **Cause**: Pi not booting or USB gadget mode not enabled
- **Fix**: Check config.txt and cmdline.txt have correct entries

### "SSH connection refused"
- **Cause**: ssh file missing from boot drive
- **Fix**: Create empty `ssh` file on boot drive

### "Connection timeout"
- **Cause**: Pi still booting
- **Fix**: Wait 2-3 minutes, try again

---

## Quick Checklist

Before trying anything else:

- [ ] USB cable is data-capable (test with another device)
- [ ] Connected to **inner USB port** (not power port)
- [ ] Red LED is ON or blinking
- [ ] Waited 2-3 minutes for boot
- [ ] SD card has `config.txt` with `dtoverlay=dwc2`
- [ ] SD card has `cmdline.txt` with `modules-load=dwc2,g_ether`
- [ ] SD card has empty `ssh` file
- [ ] Tried different USB ports on Mac
- [ ] Tried different USB cable

---

## If Still Not Working

Try these in order:

1. **Reflash the SD card** (Phase 3)
2. **Try a different USB cable**
3. **Try a different USB port on Mac**
4. **Check Pi Zero board for damage**
5. **Try a different SD card**

---

## Next Steps

1. Go through Phase 1 (Physical Hardware)
2. Go through Phase 2 (SD Card Verification)
3. If needed, do Phase 3 (Reflash)
4. Run diagnostics again
5. Report back with results

Good luck! 🍀
