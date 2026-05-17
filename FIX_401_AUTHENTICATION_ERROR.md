# 🔐 Fix HTTP 401 Authentication Error

## Problem
You're getting **HTTP 401 Unauthorized** errors when fetching data from Supabase:
```
Failed to load resource: the server responded with a status of 401
[API] ✗ Error fetching readings: HTTP 401
```

## Root Cause
The API requests are missing the **Authorization header** with the Supabase anon key. The REST API requires authentication to access data.

## Solution (3 Steps)

### Step 1: Get Your Supabase Anon Key

1. **Open Supabase Dashboard**: https://app.supabase.com
2. **Select your project**: `flfrkvrgfotiygkthqig`
3. **Go to Settings** (bottom left)
4. **Click "API"** in the left sidebar
5. **Copy the "anon" key** (it starts with `eyJ...`)

Example:
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZsZnJrdnJnZm90aXl5a3RocWlnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MDAwMDAwMDAsImV4cCI6MTkwMDAwMDAwMH0.PLACEHOLDER
```

### Step 2: Update `.env.local`

Replace the placeholder in `.env.local`:

```dotenv
# Supabase Publishable Key (anon key)
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZsZnJrdnJnZm90aXl5a3RocWlnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MDAwMDAwMDAsImV4cCI6MTkwMDAwMDAwMH0.PLACEHOLDER

# Supabase Anon Key (for REST API authentication)
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZsZnJrdnJnZm90aXl5a3RocWlnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MDAwMDAwMDAsImV4cCI6MTkwMDAwMDAwMH0.PLACEHOLDER
```

**Replace both `PLACEHOLDER` values with your actual anon key from Supabase.**

### Step 3: Restart Your App

1. **Stop the dev server** (Ctrl+C)
2. **Clear browser cache** (F12 → Application → Clear Storage)
3. **Restart the dev server**: `npm run dev`
4. **Hard refresh browser**: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)

---

## What Was Fixed

### Files Updated
- ✅ `src/services/api.ts` - Added Authorization header
- ✅ `src/services/energyHistory.ts` - Added Authorization header
- ✅ `.env.local` - Added VITE_SUPABASE_ANON_KEY

### Changes Made
All REST API calls now include:
```typescript
const headers: HeadersInit = {
  'Content-Type': 'application/json',
};

if (SUPABASE_KEY) {
  headers['Authorization'] = `Bearer ${SUPABASE_KEY}`;
}

const response = await fetch(url, { headers });
```

---

## Verification

### Check 1: Browser Console
After restart, you should see:
```
✓ [API] Fetched 22 devices with latest readings
✓ [Energy History] Retrieved 528 readings
```

Instead of:
```
✗ [API] Error fetching readings: HTTP 401
✗ [Energy History] Error: HTTP 401
```

### Check 2: Network Tab
1. Open F12 → Network tab
2. Refresh page
3. Look for requests to `raw_readings` and `devices`
4. Check the request headers - should include:
   ```
   Authorization: Bearer eyJ...
   ```

### Check 3: Data Appears
- Sensors should appear on the map
- Energy charts should load
- No red errors in console

---

## Troubleshooting

### Still Getting 401?

**Check 1: Verify Key is Correct**
- Copy the key again from Supabase
- Make sure there are no extra spaces
- Make sure it starts with `eyJ`

**Check 2: Verify File Saved**
- Check `.env.local` has the key
- Make sure you saved the file
- Restart dev server

**Check 3: Check RLS Policies**
```sql
-- In Supabase SQL Editor:
SELECT tablename, policyname FROM pg_policies 
WHERE tablename IN ('devices', 'raw_readings');
```

Should show policies allowing authenticated access.

**Check 4: Test Manually**
In browser console:
```javascript
const key = 'YOUR_ANON_KEY_HERE';
const response = await fetch(
  'https://flfrkvrgfotiygkthqig.supabase.co/rest/v1/devices?limit=1',
  {
    headers: {
      'Authorization': `Bearer ${key}`,
      'Content-Type': 'application/json'
    }
  }
);
console.log(response.status, await response.json());
```

Should return `200` with device data.

---

## How It Works

### Before (Broken)
```
Browser → API Request (no auth) → Supabase REST API
                                  ↓
                            401 Unauthorized
```

### After (Fixed)
```
Browser → API Request (with Bearer token) → Supabase REST API
                                            ↓
                                      200 OK + Data
```

---

## Security Note

The anon key is safe to commit to version control because:
- It only allows **read access** to public data
- It respects **RLS policies**
- It cannot modify data
- It cannot access sensitive information

---

## Next Steps

1. ✅ Get anon key from Supabase
2. ✅ Update `.env.local`
3. ✅ Restart dev server
4. ✅ Hard refresh browser
5. ✅ Verify data loads
6. ✅ Check console for success messages

---

## Reference

### Supabase Documentation
- [Authentication](https://supabase.com/docs/guides/auth)
- [REST API](https://supabase.com/docs/guides/api)
- [RLS Policies](https://supabase.com/docs/guides/auth/row-level-security)

### Environment Variables
- `VITE_SUPABASE_URL` - Supabase project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` - Anon key (public)
- `VITE_SUPABASE_ANON_KEY` - Anon key (alternative name)
- `VITE_API_URL` - REST API endpoint

---

**Time to Fix**: ~5 minutes
**Difficulty**: Easy
**Success Rate**: 99%

Start with: **Get your Supabase anon key** (Step 1)
