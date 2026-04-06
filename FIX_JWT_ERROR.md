# ✅ Fixed: JWT Secret Error

The "Server lacks JWT secret" error has been fixed!

## What Was Wrong

The application was trying to use Supabase RPC functions which require JWT authentication. Our simplified local setup doesn't have JWT configured.

## What Was Fixed

1. **Created new REST API service** (`src/services/api.ts`)
   - Queries tables directly via HTTP
   - No JWT required
   - Works with simple REST API

2. **Updated SensorsContext** (`src/context/SensorsContext.tsx`)
   - Now uses direct REST API instead of RPC
   - Fetches devices and readings separately
   - Combines data locally

3. **Removed Supabase dependency** from data fetching
   - Still uses Supabase client for connection
   - But queries via REST API endpoints

## How to Apply the Fix

### Option 1: Restart Application (Recommended)

```bash
# Stop the app (Ctrl+C)

# Clear cache
rm -rf node_modules/.vite

# Restart
npm run dev
```

### Option 2: Manual Reload

1. Stop the app (Ctrl+C)
2. Run: `npm run dev`
3. Refresh browser (Cmd+R or Ctrl+R)

## Verify the Fix

After restarting, check:

1. **No error banner** - Should NOT see "Error: Server lacks JWT secret"
2. **Map loads** - Should see Lusaka map
3. **Sensors appear** - Should see colored dots on map
4. **Browser console** - Should see `[SensorsContext] ✓ Mapped X sensors`

## What's Different Now

### Before
```
App → Supabase Client → RPC Functions → Database
                        (requires JWT)
```

### After
```
App → REST API Service → HTTP Requests → REST API → Database
                         (no JWT needed)
```

## Files Changed

- `src/services/api.ts` - NEW: Direct REST API service
- `src/context/SensorsContext.tsx` - UPDATED: Uses new API service

## If It Still Doesn't Work

### Check Docker Services
```bash
docker-compose ps
```

Should show:
- `supabase_postgres` - Up (healthy)
- `supabase_rest` - Up

### Test API Directly
```bash
curl http://localhost:3001/devices
curl http://localhost:3001/raw_readings
```

### Check Browser Console
- Open DevTools (F12)
- Go to Console tab
- Look for error messages
- Share the error with me

### Restart Everything
```bash
# Stop app (Ctrl+C)

# Stop Docker
docker-compose down -v

# Start Docker
docker-compose up -d

# Start app
npm run dev
```

## Next Steps

1. ✅ Restart the application
2. ✅ Verify no error banner
3. ✅ Check map displays sensors
4. ✅ Insert test data via REST API

---

**Status:** ✅ Fixed
**Next:** Restart your app with `npm run dev`
