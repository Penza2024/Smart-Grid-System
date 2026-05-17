# Multiple Ways to Connect to Pi Zero

## Method 1: Direct SSH (Simplest)

Open Terminal and run:

```bash
ssh pi@penza.local
```

Password: `raspberry`

---

## Method 2: SSH with IP Address

If hostname doesn't work:

```bash
# Find IP
ping penza.local

# Then SSH to the IP shown
ssh pi@192.168.x.x
```

---

## Method 3: SSH Key Setup (No Password)

### First time setup:

```bash
# Generate key
ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519 -N ""

# Copy to Pi (will ask for password once)
ssh-copy-id -i ~/.ssh/id_ed25519.pub pi@penza.local
```

### Then connect without password:

```bash
ssh pi@penza.local
```

---

## Method 4: Run Commands Directly

```bash
# Check if Pi is online
ssh pi@penza.local "echo 'Online!'"

# Check Docker status
ssh pi@penza.local "docker-compose ps"

# Run setup script
ssh pi@penza.local "bash ~/pi-zero-setup.sh"

# View logs
ssh pi@penza.local "docker-compose logs -f"
```

---

## Method 5: Using SSH Config File

Create `~/.ssh/config`:

```
Host penza
    HostName penza.local
    User pi
    IdentityFile ~/.ssh/id_ed25519
```

Then connect with:

```bash
ssh penza
```

---

## Method 6: SCP - Copy Files to/from Pi

```bash
# Copy file TO Pi
scp myfile.txt pi@penza.local:~/

# Copy file FROM Pi
scp pi@penza.local:~/myfile.txt .

# Copy directory
scp -r pi@penza.local:~/my-folder .
```

---

## Method 7: SFTP - File Transfer

```bash
sftp pi@penza.local

# Then use commands like:
# ls - list files
# cd - change directory
# get file.txt - download
# put file.txt - upload
# exit - quit
```

---

## Troubleshooting

### Connection Refused
```bash
# Wait 60+ seconds after power on
# Check USB cable is in inner port
# Try with verbose output
ssh -v pi@penza.local
```

### Host Key Verification Failed
```bash
# Add host key
ssh-keyscan -H penza.local >> ~/.ssh/known_hosts

# Try again
ssh pi@penza.local
```

### Can't Find Host
```bash
# Check if Pi is reachable
ping penza.local

# If not, try IP
arp -a | grep -i penza
```

### Permission Denied
```bash
# Make sure password is: raspberry
# Try with verbose
ssh -v pi@penza.local

# Check SSH key permissions
chmod 600 ~/.ssh/id_ed25519
chmod 644 ~/.ssh/id_ed25519.pub
```

---

## Quick Commands Once Connected

```bash
# System info
uname -a
df -h
free -h

# Docker
docker-compose ps
docker-compose logs -f

# Network
ifconfig
hostname -I

# Run setup
bash ~/pi-zero-setup.sh
```

---

## Recommended Workflow

1. **First time**: Use Method 1 (direct SSH with password)
2. **Setup keys**: Use Method 3 (SSH keys)
3. **Daily use**: Use Method 1 or 4 (no password needed)
4. **File transfer**: Use Method 6 (SCP)

---

## Still Having Issues?

Try these diagnostics:

```bash
# Check if Pi is on network
ping penza.local

# Check SSH service on Pi
ssh pi@penza.local "sudo systemctl status ssh"

# Check SSH logs on Pi
ssh pi@penza.local "tail -20 /var/log/auth.log"

# Restart SSH on Pi
ssh pi@penza.local "sudo systemctl restart ssh"
```
