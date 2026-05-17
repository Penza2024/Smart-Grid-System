#!/bin/bash

echo "=== Raspberry Pi Zero 2W Connection Diagnostics ==="
echo ""

echo "1. Checking USB Devices..."
system_profiler SPUSBDataType 2>/dev/null | grep -E "Product|Vendor|Serial" | head -20
echo ""

echo "2. Checking Network Interfaces..."
ifconfig | grep -E "^[a-z]|inet " | head -30
echo ""

echo "3. Checking for Raspberry Pi on Network..."
echo "   Trying raspberrypi.local..."
ping -c 1 -W 2 raspberrypi.local 2>&1 | grep -E "bytes|unreachable|not known"
echo ""

echo "4. Checking ARP Table..."
arp -a | grep -i "raspberry\|169.254\|192.168" || echo "   No Raspberry Pi found"
echo ""

echo "5. Checking Link-Local Addresses..."
ifconfig | grep -B 1 "169.254" || echo "   No link-local addresses found"
echo ""

echo "6. Checking for USB Serial Devices..."
ls -la /dev/tty.* 2>/dev/null | grep -i usb || echo "   No USB serial devices found"
echo ""

echo "=== Diagnosis Complete ==="
echo ""
echo "If you see no Raspberry Pi devices:"
echo "  1. Check USB cable is connected to INNER USB port (not power port)"
echo "  2. Try a different USB cable (some are power-only)"
echo "  3. Try a different USB port on your Mac"
echo "  4. Wait 2-3 minutes for Pi to boot"
echo "  5. Check if SD card was flashed correctly"
