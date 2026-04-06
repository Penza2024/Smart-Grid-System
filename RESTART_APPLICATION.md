# 🚀 Restart Application with Local Database

Your application has been updated to use the local Supabase instance. Follow these steps to restart it.

## Prerequisites

Ensure Docker services are running:

```bash
# Check if services are running
docker ps | grep supabase

# If not running, start them
docker-compose up -d

# Verify both containers are healthy
docker-compose ps
```

Expected output:
```
supabase_postgres  Up X minutes (healthy)
supabase_rest      Up X minutes
```

## Step 1: Stop the Current Application

If the app is running on port 5173:

```bash
# Press Ctrl+C in the terminal where the app is running
# Or kill the process
lsof -ti:5173 | xargs kill -9
```

## Step 2: Clear Node Cache (Optional but Recommended)

```bash
# Clear node modules cache
rm -rf node_modules/.vite
```

## Step 3: Restart the Application

```bash
# Start the development server
npm run dev
```

The app will start on `http://localhost:5173`

## Step 4: Verify Connection

Open your browser and check:

1. **Application loads** - http://localhost:5173
2. **No error banner** - Should NOT see "Error: Supabase configuration missing"
3. **Map displays** - Should show Lusaka map with sensor locations
4. **Data loads** - Should see sensor data points on the map

## Environment Variables Loaded

The application now uses:

```env
VITE_API_URL=http://localhost:3001
```

This is read from `.env.local` and passed to the Supabase client.

## Troubleshooting

### Still seeing "Supabase configuration missing"

1. **Check .env.local exists:**
   ```bash
   cat .env.local
   ```
   Should show: `VITE_API_URL=http://localhost:3001`

2. **Restart Vite dev server:**
   ```bash
   # Stop the app (Ctrl+C)
   # Clear cache
   rm -rf node_modules/.vite
   # Restart
   npm run dev
   ```

3. **Check browser console:**
   - Open DevTools (F12)
   - Go to Console tab
   - Look for messages starting with `[Supabase Client]`
   - Should see: `Using: LOCAL API`

### API not responding

1. **Check Docker services:**
   ```bash
   docker-compose ps
   ```

2. **Check REST API directly:**
   ```bash
   curl http://localhost:3001/users
   ```

3. **View logs:**
   ```bash
   docker-compose logs -f rest
   ```

### Port 5173 already in use

```bash
# Find and kill the process
lsof -ti:5173 | xargs kill -9

# Or use a different port
npm run dev -- --port 5174
```

## What Changed

### Before
- App connected to remote Supabase: `https://thrzfrtqfaootnbitaud.supabase.co`
- Used JWT authentication
- Depended on external services

### After
- App connects to local REST API: `http://localhost:3001`
- Uses local PostgreSQL database
- All data stored locally in Docker volume
- No external dependencies

## Files Modified

- `src/lib/supabaseClient.ts` - Updated to use local API
- `.env.local` - Updated with local API URL
- `.env.supabase` - Simplified to local-only config

## Next Steps

1. ✅ Restart the application
2. ✅ Verify it connects to local database
3. ✅ Test the dashboard at http://localhost:5173
4. ✅ Insert test data via REST API or dashboard

## Quick Commands

```bash
# Start everything
docker-compose up -d && npm run dev

# Stop everything
npm run dev  # Ctrl+C
docker-compose down

# View logs
docker-compose logs -f

# Test API
curl http://localhost:3001/users
curl http://localhost:3001/devices
curl http://localhost:3001/raw_readings
```

---

**Status:** Ready to restart
**Next:** Run `npm run dev` and open http://localhost:5173
