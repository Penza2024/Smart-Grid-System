#!/bin/bash

# SSH into Pi Zero with password authentication
# Usage: ./ssh-pi-connect.sh [command]

HOST="penza.local"
USER="pi"
PASSWORD="666666"

# If a command is provided, run it
if [ -n "$1" ]; then
    sshpass -p "$PASSWORD" ssh -o StrictHostKeyChecking=no "$USER@$HOST" "$@"
else
    # Otherwise, open interactive shell
    sshpass -p "$PASSWORD" ssh -o StrictHostKeyChecking=no "$USER@$HOST"
fi
