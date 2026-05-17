# Utility Analytics Dashboard - CORS & API Errors Fix

## Problem Summary

The Utility Analytics Dashboard is showing multiple CORS (Cross-Origin Resource Sharing) errors in the browser console. The errors indicate that API requests are being blocked by the browser's CORS policy.

### Root Causes

1. **Incorrect API URL Configuration**: The service was defaulting to `http://localhost:3001` instead of using the remote Supabase URL
2. **Missing CORS Headers**: Local PostgREST service doesn't have proper CORS headers configured
3. **Missing Database Tables**: The utility analytics tables may not exist on the remote Supabase instance
4. **Missing API Key**: The service wasn't using the correct Supabase publishable key

### Errors Observed

```
Access to fetch at 'http://localhost:3001/...' from origin 'http://localhost:5173' 
has been blocked by CORS policy: Request header field apikey is not allowed by 
Access-Control-Allow-Headers in preflight response.
```

---

## Solution

### Step 1: Update Service Configuration ✅ DONE

The `utilityAnalyticsService.ts` has been updated to use the correct remote Supabase URL and API key:

**File**: `smart-grid-react/src/services/utilityAnalyticsService.ts`

```typescript
// BEFORE (incorrect)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const API_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';

// AFTER (correct)
const API_URL = import.meta.env.VITE_API_URL || 'https://flfrkvrgfotiygkthqig.supabase.co/rest/v1';
const API_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_b0vIXg-z2rrlO1P3SnUESQ_doSDaKuL';
```

### Step 2: Verify Environment Variables

Your `.env.local` is correctly configured:

```env
VITE_SUPABASE_URL=https://flfrkvrgfotiygkthqig.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_b0vIXg-z2rrlO1P3SnUESQ_doSDaKuL
VITE_API_URL=https://flfrkvrgfotiygkthqig.supabase.co/rest/v1
```

✅ These are already set correctly.

### Step 3: Deploy Database Schema to Remote Supabase

The utility analytics tables need to be created on your remote Supabase instance.

**Steps:**

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project: `flfrkvrgfotiygkthqig`
3. Navigate to **SQL Editor**
4. Click **New Query**
5. Copy the entire contents of `sql/utility_analytics_schema_remote.sql`
6. Paste into the SQL Editor
7. Click **Run**
8. Wait for completion (should see "Success" message)

**What gets created:**
- `customer_segments` - Customer profile categories
- `customer_classification` - Customer-to-segment mapping
- `demand_forecast` - Demand predictions
- `grid_health_metrics` - Grid stability metrics
- `anomaly_detection_log` - Detected issues
- `peak_demand_events` - Peak demand events
- `renewable_integration` - Renewable generation data
- `pricing_strategy` - Pricing models
- `demand_response_program` - DR programs
- `customer_enrollment` - Program participation
- `grid_capacity_planning` - Capacity analysis

### Step 4: Seed Initial Data

After creating the schema, seed the database with initial data:

1. In Supabase SQL Editor, create a new query
2. Copy contents from `sql/utility_analytics_seed_data.sql` (if it exists)
3. Or manually insert sample data:

```sql
-- Insert customer segments
INSERT INTO public.customer_segments (segment_name, description, avg_daily_consumption_kwh, peak_hour_usage, typical_profile)
VALUES 
  ('Residential', 'Household consumers', 15.5, '18:00-22:00', 'Evening peak usage'),
  ('Commercial', 'Office and retail', 45.2, '09:00-17:00', 'Business hours peak'),
  ('Industrial', 'Manufacturing facilities', 250.0, '06:00-18:00', 'Continuous operation'),
  ('Agricultural', 'Farming operations', 30.0, '06:00-12:00', 'Morning irrigation');

-- Insert pricing strategies
INSERT INTO public.pricing_strategy (strategy_name, description, base_rate_zmw, peak_multiplier, off_peak_discount, peak_hours, off_peak_hours, active)
VALUES 
  ('Standard Rate', 'Fixed rate pricing', 2.50, 1.0, 0.0, '00:00-23:59', 'N/A', true),
  ('Time-of-Use', 'Peak and off-peak rates', 2.50, 1.5, 0.7, '18:00-22:00', '22:00-18:00', true);

-- Insert demand response programs
INSERT INTO public.demand_response_program (program_name, description, target_reduction_mw, incentive_per_kwh_zmw, enrolled_customers, active)
VALUES 
  ('Peak Shaving', 'Reduce consumption during peak hours', 50.0, 0.50, 150, true),
  ('Load Shifting', 'Shift consumption to off-peak hours', 30.0, 0.35, 200, true);

-- Insert grid capacity planning
INSERT INTO public.grid_capacity_planning (region_name, current_capacity_mw, peak_demand_mw, utilization_percentage, projected_growth_percentage, recommended_investment_zmw, priority_level)
VALUES 
  ('North Region', 500.0, 420.0, 84.0, 5.0, 50000000, 'HIGH'),
  ('South Region', 400.0, 320.0, 80.0, 3.0, 30000000, 'MEDIUM'),
  ('East Region', 300.0, 240.0, 80.0, 4.0, 25000000, 'MEDIUM'),
  ('West Region', 350.0, 280.0, 80.0, 2.0, 15000000, 'LOW');
```

### Step 5: Clear Browser Cache and Reload

1. Open browser DevTools (F12)
2. Go to **Application** tab
3. Click **Clear site data**
4. Hard refresh the page (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows)

### Step 6: Verify the Fix

After completing the above steps:

1. Open the Utility Analytics Dashboard
2. Check the browser console (F12 → Console tab)
3. You should see **no CORS errors**
4. The dashboard should load data successfully
5. All 7 tabs should display data:
   - Overview
   - Demand
   - Health
   - Anomalies
   - Renewable
   - Pricing
   - Capacity

---

## Troubleshooting

### Still Getting CORS Errors?

**Check 1: Environment Variables**
```bash
# In your terminal, verify the env file is loaded
cat .env.local | grep VITE_API_URL
# Should output: VITE_API_URL=https://flfrkvrgfotiygkthqig.supabase.co/rest/v1
```

**Check 2: Browser Console**
- Open DevTools (F12)
- Go to Console tab
- Look for the actual error message
- Check the Network tab to see the failed request URL

**Check 3: Supabase Connection**
```bash
# Test the API endpoint directly
curl -H "apikey: sb_publishable_b0vIXg-z2rrlO1P3SnUESQ_doSDaKuL" \
  https://flfrkvrgfotiygkthqig.supabase.co/rest/v1/customer_segments
```

### Tables Not Found?

If you see "relation does not exist" errors:

1. Go to Supabase Dashboard
2. Check **Database** → **Tables**
3. Verify all utility analytics tables are listed
4. If missing, re-run the schema SQL from Step 3

### No Data Showing?

If tables exist but no data displays:

1. Go to Supabase Dashboard
2. Check **Database** → **Tables** → each table
3. Verify data exists (should see rows)
4. If empty, run the seed data SQL from Step 4

### API Key Issues?

If you see "Invalid API key" errors:

1. Go to Supabase Dashboard
2. Navigate to **Settings** → **API**
3. Copy the **anon/public** key
4. Update `.env.local`:
   ```env
   VITE_SUPABASE_PUBLISHABLE_KEY=<your-key-here>
   ```
5. Restart the dev server

---

## Configuration Reference

### Environment Variables

| Variable | Value | Purpose |
|----------|-------|---------|
| `VITE_SUPABASE_URL` | `https://flfrkvrgfotiygkthqig.supabase.co` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...` | API authentication key |
| `VITE_API_URL` | `https://flfrkvrgfotiygkthqig.supabase.co/rest/v1` | REST API endpoint |

### API Endpoints

All requests go to: `https://flfrkvrgfotiygkthqig.supabase.co/rest/v1`

**Headers required:**
```
Content-Type: application/json
apikey: sb_publishable_b0vIXg-z2rrlO1P3SnUESQ_doSDaKuL
```

**Example request:**
```bash
curl -H "apikey: sb_publishable_b0vIXg-z2rrlO1P3SnUESQ_doSDaKuL" \
  https://flfrkvrgfotiygkthqig.supabase.co/rest/v1/customer_segments
```

---

## Next Steps

1. ✅ Service configuration updated
2. ⏳ Deploy schema to remote Supabase (Step 3)
3. ⏳ Seed initial data (Step 4)
4. ⏳ Clear cache and reload (Step 5)
5. ⏳ Verify the fix (Step 6)

---

## Files Modified

- `smart-grid-react/src/services/utilityAnalyticsService.ts` - Updated API URL and key defaults

## Files to Deploy

- `sql/utility_analytics_schema_remote.sql` - Database schema (copy to Supabase SQL Editor)

## Related Documentation

- [UTILITY_ANALYTICS_QUICK_START.md](UTILITY_ANALYTICS_QUICK_START.md)
- [APPLY_UTILITY_SCHEMA_REMOTE.md](APPLY_UTILITY_SCHEMA_REMOTE.md)
- [UTILITY_ANALYTICS_IMPLEMENTATION.md](UTILITY_ANALYTICS_IMPLEMENTATION.md)

---

**Status**: Ready to deploy schema to Supabase ✅
