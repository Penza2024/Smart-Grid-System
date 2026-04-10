# Raspberry Pi Zero 2W - Visual Setup Guide

## 📋 What You Need to Do

Edit 2 files on the boot drive + create 1 empty file.

---

## 🔧 File 1: config.txt

### Location
```
boot drive → config.txt
```

### What to Do

1. **Open** config.txt with text editor
2. **Scroll** to the very end
3. **Add** this line:
   ```
   dtoverlay=dwc2
   ```
4. **Save** and close

### Visual Example

**Before**:
```
# Some other settings...
gpu_mem=64
```

**After**:
```
# Some other settings...
gpu_mem=64
dtoverlay=dwc2
```

---

## 🔧 File 2: cmdline.txt

### Location
```
boot drive → cmdline.txt
```

### What to Do

1. **Open** cmdline.txt with text editor
2. **Find** the word `rootwait`
3. **After** `rootwait`, add a space
4. **Paste** this: `modules-load=dwc2,g_ether`
5. **Verify** it's ONE single line (no line breaks!)
6. **Save** and close

### Visual Example

**Before**:
```
console=serial0,115200 console=tty1 root=PARTUUID=12345678-02 rootfs=ext4 rootwait
```

**After**:
```
console=serial0,115200 console=tty1 root=PARTUUID=12345678-02 rootfs=ext4 rootwait modules-load=dwc2,g_ether
```

### ⚠️ CRITICAL: ONE LINE ONLY

**WRONG** ❌ (Multiple lines):
```
console=serial0,115200 console=tty1 root=PARTUUID=12345678-02 
rootfs=ext4 rootwait modules-load=dwc2,g_ether
```

**RIGHT** ✅ (One line):
```
console=serial0,115200 console=tty1 root=PARTUUID=12345678-02 rootfs=ext4 rootwait modules-load=dwc2,g_ether
```

---

## 📄 File 3: ssh

### Location
```
boot drive → ssh (new file)
```

### What to Do

1. **Right-click** on empty space in boot drive
2. **Create** new file
3. **Name** it exactly: `ssh` (no extension!)
4. **Leave** it empty (no content)
5. **Done**

### Visual Example

**File Explorer View**:
```
boot drive
├── bootcode.bin
├── config.txt          ← Edit this
├── cmdline.txt         ← Edit this
├── kernel.img
├── ssh                 ← Create this (empty)
└── ... other files
```

### File Name Examples

**WRONG** ❌:
- ssh.txt
- ssh.doc
- SSH
- Ssh
- ssh.

**RIGHT** ✅:
- ssh

---

## 🔌 USB Connection

### Which Port?

```
Pi Zero 2W (Top View)

┌─────────────────────────────┐
│                             │
│  ┌─────────────────────┐    │
│  │   HDMI              │    │
│  └─────────────────────┘    │
│                             │
│  ┌──┐  ┌──┐                 │
│  │  │  │  │                 │
│  └──┘  └──┘                 │
│  Power  Data ← USE THIS ONE │
│  (outer) (inner)            │
│                             │
└─────────────────────────────┘
```

**Connect to**: Data port (inner one)

---

## ⏱️ Timeline

```
1. Insert SD card into computer
   ↓ (1 minute)
2. Edit config.txt
   ↓ (1 minute)
3. Edit cmdline.txt
   ↓ (1 minute)
4. Create ssh file
   ↓ (1 minute)
5. Eject boot drive
   ↓ (1 minute)
6. Insert SD card into Pi
   ↓ (1 minute)
7. Connect USB to Data port
   ↓ (60 seconds - wait for boot)
8. SSH into Pi
   ↓ (1 minute)
9. Run setup script
   ↓ (5-10 minutes)
10. Access dashboard
    ↓ (1 minute)
    
TOTAL: ~20-25 minutes
```

---

## ✅ Verification Checklist

### Before Ejecting Boot Drive

- [ ] config.txt edited (dtoverlay=dwc2 added)
- [ ] cmdline.txt edited (modules-load=dwc2,g_ether added)
- [ ] cmdline.txt is ONE line (no line breaks)
- [ ] ssh file created (no extension)
- [ ] All files saved

### After Booting

- [ ] Waited 60 seconds
- [ ] USB cable connected to Data port
- [ ] Can SSH: `ssh pi@raspberrypi.local`
- [ ] Password works: `raspberry`

---

## 🎯 Quick Reference

### Edit config.txt

```
Location: End of file
Add: dtoverlay=dwc2
```

### Edit cmdline.txt

```
Location: After "rootwait"
Add: modules-load=dwc2,g_ether
Important: ONE LINE ONLY
```

### Create ssh File

```
Location: Boot drive root
Name: ssh (no extension)
Content: Empty
```

---

## 🚨 Common Issues

### Issue 1: cmdline.txt Has Line Breaks

**Problem**: File looks like:
```
console=serial0,115200 console=tty1 root=PARTUUID=12345678-02 
rootfs=ext4 rootwait modules-load=dwc2,g_ether
```

**Fix**: Delete the line break, make it one line

### Issue 2: ssh File Has Extension

**Problem**: File shows as `ssh.txt`

**Fix**: Rename to `ssh` (remove .txt)

### Issue 3: Can't Find rootwait

**Problem**: Can't find "rootwait" in cmdline.txt

**Fix**: Use Find (Ctrl+F) to search for it

### Issue 4: Wrong USB Port

**Problem**: Connected to power port (outer one)

**Fix**: Use Data port (inner one)

---

## 📝 Text Editor Tips

### Windows
- Use **Notepad**
- Right-click → Open with → Notepad

### Mac
- Use **TextEdit**
- Format → Make Plain Text
- Then edit

### Linux
- Use **nano**: `nano config.txt`
- Or **gedit**: `gedit config.txt`

### Any OS
- Use **VS Code**
- Open boot drive folder
- Edit files directly

---

## 🔍 How to Verify Files

### Check config.txt

Open file, scroll to end, should see:
```
dtoverlay=dwc2
```

### Check cmdline.txt

Open file, should be ONE line ending with:
```
...rootwait modules-load=dwc2,g_ether
```

### Check ssh File

Should appear in boot drive with:
- Name: `ssh`
- No extension
- Empty content

---

## 🎉 After Setup

Once all files are edited:

1. Eject boot drive
2. Insert SD card into Pi
3. Connect USB to Data port
4. Wait 60 seconds
5. SSH: `ssh pi@raspberrypi.local`
6. Run: `bash pi-zero-setup.sh`
7. Access: `http://raspberrypi.local:3001`

---

## 📞 Need Help?

### SSH Not Working

```bash
# Wait 60 seconds for Pi to boot
# Check USB cable in Data port (inner one)
# Find IP: arp-scan -l | grep -i raspberry
# Try: ssh pi@169.254.x.x
```

### Can't Edit Files

- Try different text editor
- Make sure you're editing on boot drive
- Save after each change

### Files Keep Getting Extension

- Use "Save As"
- Select "All Files" type
- Type: `ssh` (no extension)

---

**Status**: Ready to edit ✅
**Difficulty**: Easy ⭐
**Time**: ~5 minutes
