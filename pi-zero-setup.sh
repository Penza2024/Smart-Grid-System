#!/bin/bash

# ============================================================================
# Raspberry Pi Zero 2W - Automated Setup Script
# ============================================================================
# Run this on the Pi Zero 2W after SSH connection
# Usage: bash pi-zero-setup.sh

set -e

echo "=========================================="
echo "Raspberry Pi Zero 2W Setup"
echo "=========================================="

# ============================================================================
# 1. SYSTEM UPDATE
# ============================================================================

echo ""
echo "[1/8] Updating system..."
sudo apt update
sudo apt upgrade -y
sudo apt install -y git curl wget

# ============================================================================
# 2. INSTALL DOCKER
# ============================================================================

echo ""
echo "[2/8] Installing Docker..."
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker pi
rm get-docker.sh

# ============================================================================
# 3. INSTALL DOCKER COMPOSE
# ============================================================================

echo ""
echo "[3/8] Installing Docker Compose..."
sudo apt install -y python3-pip
sudo pip3 install docker-compose

# ============================================================================
# 4. INSTALL NODE.JS (Optional - for development)
# ============================================================================

echo ""
echo "[4/8] Installing Node.js..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# ============================================================================
# 5. CLONE PROJECT
# ============================================================================

echo ""
echo "[5/8] Cloning Smart Grid System..."
cd /home/pi
git clone https://github.com/your-repo/smart-grid-system.git
cd smart-grid-system

# ============================================================================
# 6. START DOCKER SERVICES
# ============================================================================

echo ""
echo "[6/8] Starting Docker services..."
docker-compose up -d

# Wait for services to start
echo "Waiting for services to start (30 seconds)..."
sleep 30

# ============================================================================
# 7. INSERT TEST DATA
# ============================================================================

echo ""
echo "[7/8] Inserting test data..."

# Create test user
psql -h localhost -U postgres -d postgres -c "
INSERT INTO public.users (email, name)
VALUES ('test@smartgrid.local', 'Test User')
ON CONFLICT (email) DO NOTHING;
"

# Insert test data
psql -h localhost -U postgres -d postgres < DASHBOARD_TEST_DATA_COMPLETE.sql

# ============================================================================
# 8. SETUP COMPLETE
# ============================================================================

echo ""
echo "[8/8] Setup complete!"
echo ""
echo "=========================================="
echo "✅ Smart Grid System is Ready!"
echo "=========================================="
echo ""
echo "Access the dashboard:"
echo "  http://raspberrypi.local:3001"
echo ""
echo "Or from your computer:"
echo "  http://192.168.137.10:3001"
echo ""
echo "SSH into Pi:"
echo "  ssh pi@raspberrypi.local"
echo ""
echo "View Docker services:"
echo "  docker-compose ps"
echo ""
echo "View logs:"
echo "  docker-compose logs -f"
echo ""
echo "Stop services:"
echo "  docker-compose down"
echo ""
echo "=========================================="
