# JWT Authentication Fixed

## What Was Wrong

The authentication system was generating simple hash tokens instead of proper JWT tokens. PostgREST requires JWT tokens with three parts (header.payload.signature), but the old system was only generating a single hash string.

## What Was Fixed

1. **Updated `authenticate_user` function** to generate proper JWT tokens
2. **Added `generate_jwt_token` function** that creates RFC-compliant JWT tokens
3. **Updated consumer-app `.env.local`** to include the API URL
4. **Fixed `dataService.ts`** to properly send the Authorization header

## Next Steps

### 1. Restart the Consumer App

The consumer app needs to be restarted to:
- Pick up the new `VITE_API_URL` environment variable
- Clear the old invalid token from localStorage

```bash
cd consumer-app
npm run dev
```

### 2. Clear Browser Storage

Before logging in again, clear your browser's localStorage:

1. Open browser DevTools (F12)
2. Go to Application tab (Chrome) or Storage tab (Firefox)
3. Click on "Local Storage" → "http://localhost:5173"
4. Delete `auth_token` and `auth_user` entries
5. Refresh the page

### 3. Login Again

Use the test credentials:
- Meter Number: `METER-001`
- Password: `password123`

The system will now generate a proper JWT token that PostgREST will accept.

## Technical Details

The new JWT token includes:
- **Header**: Algorithm (HS256) and type (JWT)
- **Payload**: User ID, meter number, role, issued at, expiration
- **Signature**: HMAC-SHA256 signature using the JWT secret

Example token structure:
```
eyJhbGciOiAiSFMyNTYiLCAidHlwIiA6ICJKV1QifQ.
eyJzdWIiOiAiZjMzZDk4YTctZjQ3Ny00Njc1LWFkMDctZmMzOTc5YTIxNDUxIiwgIm1ldGVyX251bWJlciI6ICJNRVRFUC0wMDEiLCAicm9sZSI6ICJhdXRoZW50aWNhdGVkIiwgImlhdCI6IDE3NzUzODQxOTQsICJleHAiOiAxNzc1NDcwNTk0fQ.
hFVEXbRyxJsV0TL3kN1Pcb0bTamip-UFJcSd8q9-BzA
```

## Verification

After logging in, check the browser console. You should see:
- "Token being used: eyJ..." (a long JWT token)
- No more "Invalid number of parts" errors
- Successful API calls to `/devices`
