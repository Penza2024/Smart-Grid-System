# Frontend Remote Connection Guide

## Current Status

✅ **Environment Variables Set:**
- `VITE_SUPABASE_URL` → Remote Supabase project
- `VITE_SUPABASE_PUBLISHABLE_KEY` → Your publishable key
- `VITE_API_URL` → Remote REST API endpoint

✅ **Supabase Client Updated:**
- `src/lib/supabaseClient.ts` now uses remote credentials

⚠️ **Frontend Services Need Updates:**
- `dataService.ts` - Updated version provided
- `authService.ts` - Needs authentication method decision

## What's Happening Now

Your frontend is fetching from the remote API at:
```
https://flfrkvrgfotiygkthqig.supabase.co/rest/v1
```

**Data Flow:**
1. User logs in via `authService.ts`
2. Token is stored in localStorage
3. `dataService.ts` includes token in all API requests
4. Supabase REST API returns data (filtered by RLS policies)

## Issues to Fix

### 1. Authentication Method

Your current `authService.ts` calls `/rpc/authenticate_user` which doesn't exist yet.

**Option A: Use Supabase Auth (Recommended)**
- Supabase handles JWT tokens automatically
- Better security and built-in features
- Simpler implementation

**Option B: Custom RPC Function**
- Use the function in `sql/create_auth_function.sql`
- More control but requires manual token management

### 2. Data Service Updates

The updated `dataService.ts.updated` file includes:
- Proper headers with Supabase API key
- Correct field names matching your schema
- Better error handling
- Support for inserting readings

## Step-by-Step Setup

### Step 1: Set Up Remote Database

1. Go to Supabase dashboard
2. Run `sql/remote_migration.sql` to create schema and RLS policies
3. Verify all tables exist

### Step 2: Choose Authentication Method

#### Option A: Supabase Auth (Recommended)

1. In Supabase dashboard, go to **Authentication** → **Providers**
2. Enable Email provider
3. Create a test user:
   - Go to **Authentication** → **Users**
   - Click **Add user**
   - Email: `test@example.com`
   - Password: `TestPassword123!`

4. Update `consumer-app/src/services/authService.ts`:

```typescript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
);

export const authService = {
  async login(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) throw error;
    
    // Store user info
    localStorage.setItem('auth_user', JSON.stringify(data.user));
    localStorage.setItem('auth_token', data.session?.access_token || '');
    
    return data;
  },

  getCurrentUser() {
    const userStr = localStorage.getItem('auth_user');
    return userStr ? JSON.parse(userStr) : null;
  },

  getToken() {
    return localStorage.getItem('auth_token');
  },

  isAuthenticated() {
    return !!localStorage.getItem('auth_token');
  },

  logout() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    supabase.auth.signOut();
  },
};
```

#### Option B: Custom RPC Function

1. Run `sql/create_auth_function.sql` in Supabase SQL Editor
2. Keep current `authService.ts` but update the endpoint

### Step 3: Update Data Service

1. Replace `consumer-app/src/services/dataService.ts` with the updated version:
   ```bash
   cp consumer-app/src/services/dataService.ts.updated consumer-app/src/services/dataService.ts
   ```

2. Or manually update the key changes:
   - Add `apikey` header with Supabase publishable key
   - Update field names to match schema (e.g., `total_energy_kwh` → `total_kwh`)
   - Remove client-side filtering (RLS handles it)

### Step 4: Test Connection

1. Restart dev server:
   ```bash
   npm run dev
   ```

2. Check browser console for:
   ```
   [Supabase Client] ✓ Client created successfully
   [Supabase Client] Using: REMOTE SUPABASE
   ```

3. Try logging in with test credentials

4. Check Network tab in DevTools:
   - Requests should go to `https://flfrkvrgfotiygkthqig.supabase.co`
   - Should include `Authorization: Bearer [token]` header
   - Should include `apikey: [publishable_key]` header

## Troubleshooting

### "401 Unauthorized" errors
- Token is missing or invalid
- Check localStorage for `auth_token`
- Verify token is included in request headers
- Check Supabase API key is correct

### "403 Forbidden" errors
- RLS policy is blocking the request
- Verify user is authenticated
- Check RLS policies in Supabase dashboard
- Ensure `user_id` in devices matches authenticated user

### "404 Not Found" errors
- Table doesn't exist
- Run migration script again
- Verify table names match exactly

### "CORS" errors
- Supabase should handle CORS automatically
- Check browser console for specific error
- Verify Supabase URL is correct

### No data returned
- RLS policies might be too restrictive
- Insert test data first
- Check that user owns the devices
- Verify policies in Supabase dashboard

## Verification Checklist

- [ ] Remote database schema created (run migration)
- [ ] RLS policies enabled on all tables
- [ ] Authentication method chosen (Supabase Auth or RPC)
- [ ] Test user created in Supabase Auth
- [ ] `dataService.ts` updated with correct field names
- [ ] Environment variables set correctly
- [ ] Dev server restarted
- [ ] Can log in successfully
- [ ] Can fetch devices without errors
- [ ] Network requests go to remote Supabase

## Files to Update

1. **consumer-app/src/services/authService.ts**
   - Update to use Supabase Auth or RPC function

2. **consumer-app/src/services/dataService.ts**
   - Use updated version provided
   - Or manually update field names and headers

3. **consumer-app/src/pages/LoginPage.tsx**
   - Update login form to match auth method
   - Add error handling

## Next Steps

1. ✅ Run remote migration script
2. ✅ Choose authentication method
3. ✅ Update auth service
4. ✅ Update data service
5. ✅ Create test user
6. ✅ Test login and data fetching
7. ✅ Insert test data if needed
8. ✅ Deploy to production

## API Reference

### Supabase REST API Endpoints

All endpoints require authentication header:
```
Authorization: Bearer [token]
apikey: [publishable_key]
```

**GET /devices**
- Returns user's devices (filtered by RLS)

**GET /raw_readings?device_id=eq.[id]**
- Returns readings for a device

**GET /daily_aggregates?device_id=eq.[id]**
- Returns daily summaries

**GET /energy_prices**
- Returns energy pricing data

**POST /raw_readings**
- Insert new reading

**GET /device_summary?id=eq.[id]**
- Returns device summary view

## Support

If you encounter issues:
1. Check Supabase dashboard for errors
2. Review browser console for client-side errors
3. Check Network tab for API responses
4. Verify RLS policies are correct
5. Ensure test data exists
