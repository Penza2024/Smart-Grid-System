# SSH into Pi Zero - Step by Step

## Quick Connect

Open your terminal and run:

```bash
ssh pi@penza.local
```

When prompted for password, type: `raspberry`

---

## If That Doesn't Work

### Try with IP address:

```bash
# Find the Pi's IP
ping penza.local

# Then SSH using the IP shown
ssh pi@192.168.x.x
```

---

## Setup SSH Keys (No Password Needed)

### Step 1: Generate SSH key (one time)

```bash
ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519 -N ""
```

### Step 2: Copy key to Pi

```bash
ssh-copy-id -i ~/.ssh/id_ed25519.pub pi@penza.local
```

When prompted, enter password: `raspberry`

### Step 3: Now SSH without password

```bash
ssh pi@penza.local
```

---

## Run Commands on Pi Without Interactive Shell

```bash
# Check if Pi is reachable
ssh pi@penza.local "echo 'Pi is online!'"

# Run setup script
ssh pi@penza.local "bash ~/pi-zero-setup.sh"

# Check Docker status
ssh pi@penza.local "docker-compose ps"

# View logs
ssh pi@penza.local "docker-compose logs -f"
```

---

## Troubleshooting

### "Connection refused"
- Wait 60+ seconds after powering on
- Check USB cable is in inner port (USB OTG)

### "Host key verification failed"
- Run: `ssh-keyscan -H penza.local >> ~/.ssh/known_hosts`
- Then try SSH again

### "Permission denied (publickey,password)"
- Make sure password is exactly: `raspberry`
- Try: `ssh -v pi@penza.local` for verbose output

---

## Once Connected

```bash
# Check system
uname -a

# Check Docker
docker-compose ps

# View logs
docker-compose logs -f

# Run setup
bash pi-zero-setup.sh
```
