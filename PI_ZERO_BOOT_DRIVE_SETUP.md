# Raspberry Pi Zero 2W - Boot Drive Setup (Manual Steps)

## Overview

You need to edit 2 files on the boot drive to enable USB Gadget mode and SSH. Follow these steps exactly.

---

## Step 1: Insert SD Card Into Computer

1. Remove microSD card from Pi Zero 2W
2. Insert into card reader
3. Connect to computer
4. Wait for it to appear as `boot` drive

---

## Step 2: Edit config.txt

### 2.1 Open config.txt

1. Open the `boot` drive on your computer
2. Find the file named `config.txt`
3. Open it with a text editor (Notepad, TextEdit, VS Code, etc.)

### 2.2 Add USB Gadget Line

1. Go to the **very end** of the file
2. Add this line:
   ```
   dtoverlay=dwc2
   ```

### 2.3 Save and Close

- Save the file
- Close the editor

**Example** (end of config.txt):
```
# Enable USB Gadget
dtoverlay=dwc2
```

---

## Step 3: Edit cmdline.txt

### 3.1 Open cmdline.txt

1. On the `boot` drive, find `cmdline.txt`
2. Open it with a text editor

### 3.2 Find "rootwait"

The file should look like this (ONE SINGLE LINE):
```
console=serial0,115200 console=tty1 root=PARTUUID=12345678-02 rootfs=ext4 rootwait
```

### 3.3 Add USB Gadget Modules

1. Find the word `rootwait`
2. After `rootwait`, add a space
3. Paste this: `modules-load=dwc2,g_ether`

### 3.4 Result

Should look like:
```
console=serial0,115200 console=tty1 root=PARTUUID=12345678-02 rootfs=ext4 rootwait modules-load=dwc2,g_ether
```

### ⚠️ CRITICAL

**The entire cmdline.txt must be ONE SINGLE LINE**
- Do NOT add line breaks
- Do NOT press Enter
- Do NOT add returns
- It should all be on one line

### 3.5 Save and Close

- Save the file
- Close the editor

---

## Step 4: Create SSH File

### 4.1 Create New File

1. On the `boot` drive, right-click in empty space
2. Select "New File" or "Create File"
3. Name it exactly: `ssh` (no extension, no .txt)

### 4.2 Verify

You should see a file named `ssh` on the boot drive with no extension.

**NOT**:
- ❌ ssh.txt
- ❌ ssh.doc
- ❌ SSH
- ❌ Ssh

**YES**:
- ✅ ssh

### 4.3 Leave It Empty

The file should be empty (no content needed).

---

## Step 5: Eject and Boot

### 5.1 Eject Boot Drive

1. Right-click the `boot` drive
2. Select "Eject" or "Safely Remove"
3. Wait for confirmation

### 5.2 Insert SD Card

1. Remove SD card from card reader
2. Insert into Pi Zero 2W (slot on bottom)
3. Push until it clicks

### 5.3 Connect USB

1. Take USB cable (Data USB port - inner one)
2. Connect to Pi Zero 2W Data port (inner USB)
3. Connect other end to your computer
4. Wait 60 seconds for Pi to boot

---

## Step 6: Verify Setup

### 6.1 Check Files on Boot Drive

Before ejecting, verify:

- [ ] config.txt has `dtoverlay=dwc2` at end
- [ ] cmdline.txt has `modules-load=dwc2,g_ether` after `rootwait`
- [ ] cmdline.txt is ONE single line (no line breaks)
- [ ] ssh file exists (no extension)

### 6.2 After Booting

```bash
# From your computer
ssh pi@raspberrypi.local

# Should connect successfully
```

---

## File Contents Reference

### config.txt (End of File)

Add this at the very end:
```
dtoverlay=dwc2
```

### cmdline.txt (Complete Line)

Should be ONE line like this:
```
console=serial0,115200 console=tty1 root=PARTUUID=12345678-02 rootfs=ext4 rootwait modules-load=dwc2,g_ether
```

### ssh File

- Name: `ssh`
- Extension: None
- Content: Empty (no text)

---

## Troubleshooting

### cmdline.txt Has Line Breaks

**Problem**: File has multiple lines

**Solution**:
1. Open cmdline.txt
2. Delete all line breaks
3. Make it ONE single line
4. Save

### Can't Find rootwait

**Problem**: Can't find the word "rootwait" in cmdline.txt

**Solution**:
1. The file should have it
2. Search for it (Ctrl+F)
3. If not found, file may be corrupted
4. Reflash SD card

### ssh File Has Extension

**Problem**: File shows as `ssh.txt` or `ssh.doc`

**Solution**:
1. Right-click file
2. Select "Rename"
3. Change to exactly: `ssh` (remove extension)
4. Press Enter

### Can't Create ssh File

**Problem**: Can't create new file on boot drive

**Solution**:
1. Try different text editor
2. Create empty text file
3. Rename to `ssh`
4. Remove extension

---

## Step-by-Step Checklist

### Before Ejecting Boot Drive

- [ ] Opened config.txt
- [ ] Added `dtoverlay=dwc2` at end
- [ ] Saved config.txt
- [ ] Opened cmdline.txt
- [ ] Found `rootwait`
- [ ] Added ` modules-load=dwc2,g_ether` after rootwait
- [ ] Verified cmdline.txt is ONE line
- [ ] Saved cmdline.txt
- [ ] Created `ssh` file (no extension)
- [ ] Verified `ssh` file exists
- [ ] Ejected boot drive safely

### After Booting

- [ ] Waited 60 seconds
- [ ] USB cable connected to Data port
- [ ] Tried SSH: `ssh pi@raspberrypi.local`
- [ ] SSH connection successful
- [ ] Entered password: `raspberry`

---

## Common Mistakes

### ❌ Mistake 1: cmdline.txt Has Line Breaks

```
# WRONG - Multiple lines
console=serial0,115200 console=tty1 root=PARTUUID=12345678-02 
rootfs=ext4 rootwait modules-load=dwc2,g_ether
```

```
# RIGHT - One line
console=serial0,115200 console=tty1 root=PARTUUID=12345678-02 rootfs=ext4 rootwait modules-load=dwc2,g_ether
```

### ❌ Mistake 2: ssh File Has Extension

```
# WRONG
ssh.txt
SSH
Ssh
ssh.doc

# RIGHT
ssh
```

### ❌ Mistake 3: dtoverlay Not at End of config.txt

```
# WRONG - In middle of file
dtoverlay=dwc2
# Other settings

# RIGHT - At very end
# Other settings
dtoverlay=dwc2
```

### ❌ Mistake 4: Wrong USB Port

```
# WRONG - Power port (outer one)
# RIGHT - Data port (inner one)
```

---

## After Setup Complete

Once you've done all these steps:

1. Eject boot drive
2. Insert SD card into Pi
3. Connect USB to Data port
4. Wait 60 seconds
5. SSH: `ssh pi@raspberrypi.local`
6. Run setup script: `bash pi-zero-setup.sh`
7. Access dashboard: `http://raspberrypi.local:3001`

---

## Need Help?

### SSH Not Working

```bash
# Wait 60 seconds
# Check USB cable in Data port (inner one)
# Try: arp-scan -l | grep -i raspberry
# Then: ssh pi@169.254.x.x
```

### Can't Edit Files

- Use Notepad (Windows)
- Use TextEdit (Mac)
- Use VS Code (Any OS)
- Use Nano (Linux)

### Files Keep Getting Extension

- Use "Save As"
- Select "All Files" type
- Type exactly: `ssh` (no extension)

---

## Summary

| File | Change | Location |
|------|--------|----------|
| config.txt | Add `dtoverlay=dwc2` | End of file |
| cmdline.txt | Add `modules-load=dwc2,g_ether` after `rootwait` | Same line |
| ssh | Create empty file | Boot drive root |

---

**Status**: Ready to edit ✅
**Time**: ~5 minutes
**Difficulty**: Easy
