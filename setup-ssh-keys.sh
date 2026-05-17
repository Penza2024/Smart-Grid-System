#!/bin/bash

# Setup SSH key-based authentication with Pi Zero
# This eliminates the need for password entry

HOST="penza.local"
USER="pi"
PASSWORD="raspberry"

echo "Setting up SSH key-based authentication..."

# Generate SSH key if it doesn't exist
if [ ! -f ~/.ssh/id_ed25519 ]; then
    echo "Generating SSH key..."
    ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519 -N "" -C "pi-zero"
fi

# Copy public key to Pi (requires password once)
echo "Copying SSH key to Pi (you'll be prompted for password)..."
echo "Password: raspberry"

# Use expect to automate password entry
expect << EOF
spawn ssh-copy-id -i ~/.ssh/id_ed25519.pub -o StrictHostKeyChecking=no pi@penza.local
expect "password:"
send "raspberry\r"
expect eof
EOF

echo "SSH key setup complete!"
echo "You can now SSH without a password:"
echo "  ssh pi@penza.local"
