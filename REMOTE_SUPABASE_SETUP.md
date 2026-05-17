# Remote Supabase Setup Guide

## Overview
Your remote Supabase project is configured at: `https://flfrkvrgfotiygkthqig.supabase.co`

This guide walks you through setting up the database schema and RLS policies.

## Step 1: Access Supabase Dashboard

1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Sign in with your account
3. Select your project: `flfrkvrgfotiygkthqig`
4. Navigate to **SQL Editor** in the left sidebar

## Step 2: Run the Migration Script

1. In the SQL Editor, click **New Query**
2. Copy the entire contents of `sql/remote_migration.sql`
3. Paste it into the SQL editor
4. Click **Run** (or press `Cmd+Enter`)

The script will:
- Create all required tables (users, devices, raw_readings, energy_prices, daily_aggregates, notifications_log, alerts)
- Set up proper indexes for performance
- Enable Row Level Security (RLS) on all tables
- Create RLS policies to ensure users only see their own data
- Create views for data summaries
- Grant appropriate permissions

## Step 3: Verify Setup

After running the migration, you should see:

```
✓ 7 tables created
✓ RLS enabled on all tables
✓ 15+ policies created
✓ Indexes created for performance
```

The verification queries at the end will show:
- All tables with primary keys
- RLS status (should be `t` for true)
- All policies by table

## Step 4: Test Connection

### From Your App

1. Restart your development server:
   ```bash
   npm run dev
   ```

2. Check browser console for connection logs:
   ```
   [Supabase Client] Initializing with: {
     url: "https://flfrkvrgfotiygkthqig...",
     isRemote: true,
     hasKey: true
   }
   [Supabase Client] ✓ Client created successfully
   [Supabase Client] Using: REMOTE SUPABASE
   ```

### From Supabase Dashboard

1. Go to **Table Editor**
2. You should see all 7 tables listed
3. Click on `users` table - it should be empty initially
4. Click on `energy_prices` - it should have 1 fallback price entry

## Step 5: Insert Test Data (Optional)

To test the system with sample data:

1. In SQL Editor, create a new query
2. Run this to create a test user:

```sql
-- Create a test user
INSERT INTO public.users (email, name)
VALUES ('test@example.com', 'Test User')
ON CONFLICT DO NOTHING;

-- Get the user ID
SELECT id, email FROM public.users WHERE email = 'test@example.com';
```

3. Copy the returned user ID and use it to create a test device:

```sql
-- Replace [USER_ID] with the ID from above
INSERT INTO public.devices (user_id, name, device_eui, location)
VALUES (
  '[USER_ID]'::uuid,
  'Test Device',
  'TEST-ESP32-001',
  'Test Location'
);
```

## Environment Configuration

Your apps are already configured to use the remote Supabase:

**Root `.env.local`:**
```
VITE_SUPABASE_URL=https://flfrkvrgfotiygkthqig.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_b0vIXg-z2rrlO1P3SnUESQ_doSDaKuL
VITE_API_URL=https://flfrkvrgfotiygkthqig.supabase.co/rest/v1
```

**Consumer App `.env.local`:**
```
VITE_SUPABASE_URL=https://flfrkvrgfotiygkthqig.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_b0vIXg-z2rrlO1P3SnUESQ_doSDaKuL
VITE_API_URL=https://flfrkvrgfotiygkthqig.supabase.co/rest/v1
```

## Troubleshooting

### "Permission denied" errors
- Ensure RLS policies were created successfully
- Check that your user is authenticated (has a valid JWT token)
- Verify the user ID in the JWT matches the `user_id` in your devices

### "Table does not exist" errors
- Re-run the migration script
- Check the verification queries to confirm tables exist
- Clear browser cache and restart dev server

### "No rows returned" errors
- This is normal if you haven't inserted data yet
- Use the test data insertion steps above
- Check RLS policies aren't blocking your queries

### Connection timeout
- Verify your internet connection
- Check that the Supabase URL is correct
- Ensure the publishable key is valid
- Check Supabase status page for any incidents

## Database Schema Reference

### Tables

| Table | Purpose | Key Fields |
|-------|---------|-----------|
| `users` | User accounts | id, email, name |
| `devices` | Energy meters | id, user_id, name, device_eui, location |
| `raw_readings` | Meter readings | id, device_id, timestamp, voltage, current, power_w, energy_kwh |
| `energy_prices` | Pricing data | id, timestamp, price_per_kwh_zmw, tariff_type |
| `daily_aggregates` | Daily summaries | id, device_id, date, total_kwh, peak_power, avg_power, cost_estimated |
| `notifications_log` | User notifications | id, user_id, device_id, type, message, read |
| `alerts` | Device alerts | id, device_id, alert_type, severity, message, resolved |

### RLS Policies

All tables have RLS enabled with policies that ensure:
- Users can only see their own profile
- Users can only see devices they own
- Users can only see readings/aggregates/alerts from their devices
- Users can only see their own notifications
- Energy prices are readable by all authenticated users

## Next Steps

1. ✅ Run the migration script
2. ✅ Verify tables and policies exist
3. ✅ Restart your dev server
4. ✅ Test the connection from your app
5. ✅ Insert test data if needed
6. ✅ Start building your features

## Support

If you encounter issues:
1. Check the Supabase dashboard for error messages
2. Review the verification queries output
3. Check browser console for client-side errors
4. Verify environment variables are set correctly
