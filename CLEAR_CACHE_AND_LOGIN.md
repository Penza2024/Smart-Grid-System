# Clear Cache and Re-Login

The JWT authentication has been fixed! Follow these steps to get your app working:

## Step 1: Clear Browser Cache and Storage

1. Open your browser's Developer Tools (F12 or Cmd+Option+I)
2. Go to the **Application** tab
3. Click **Local Storage** in the left sidebar
4. Find `http://localhost:5173` and click it
5. Delete all entries (or just delete `auth_token` and `auth_user`)
6. Close DevTools

## Step 2: Hard Refresh the Page

- **Mac**: Cmd + Shift + R
- **Windows/Linux**: Ctrl + Shift + R

## Step 3: Login Again

Use these credentials:
- **Meter Number**: `METER-001`
- **Password**: `password123`

## What Changed

The backend now generates proper JWT tokens with 3 parts (header.payload.signature) instead of invalid single-part tokens. The old tokens in your browser's localStorage are invalid and need to be cleared.

## If It Still Doesn't Work

1. Check the browser console (F12 → Console tab)
2. Look for any error messages
3. Verify the token in localStorage has 3 parts separated by dots

## Verify It's Working

After login, you should see:
- ✅ No 401 errors in console
- ✅ Devices load on the dashboard
- ✅ Energy readings display
- ✅ No "JWSError" messages

---

**Status**: ✅ JWT Fix Applied to Database
**Next**: Clear cache and re-login
