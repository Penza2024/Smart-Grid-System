# Utility Analytics - Deployment Checklist

## Pre-Deployment

### Credentials & Access
- [ ] Have Supabase project credentials ready
- [ ] Can access Supabase Dashboard
- [ ] Have database connection string
- [ ] Have API keys (anon key)
- [ ] Verified credentials work with psql

### Environment Setup
- [ ] Node.js installed (v16+)
- [ ] npm installed
- [ ] Git configured
- [ ] Docker running (if using local Supabase)

### Code Ready
- [ ] All files created successfully
- [ ] No syntax errors in code
- [ ] Dependencies listed in package.json

---

## Deployment Steps

### Step 1: Update Environment Variables
- [ ] Update `.env.local` with Supabase credentials
- [ ] Verify `VITE_SUPABASE_URL` is correct
- [ ] Verify `VITE_SUPABASE_PUBLISHABLE_KEY` is correct
- [ ] Verify `VITE_API_URL` is correct
- [ ] Verify `DATABASE_URL` is correct

### Step 2: Apply Database Schema
- [ ] Open Supabase Dashboard
- [ ] Go to SQL Editor
- [ ] Create new query
- [ ] Copy `sql/utility_analytics_schema_remote.sql`
- [ ] Paste into SQL editor
- [ ] Click Run
- [ ] Wait for "Success" message
- [ ] Verify no errors in output

### Step 3: Verify Tables Created
- [ ] Run verification query in SQL Editor:
  ```sql
  SELECT COUNT(*) as table_count 
  FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name IN (
    'customer_segments', 'customer_classification', 'demand_forecast',
    'grid_health_metrics', 'anomaly_detection_log', 'peak_demand_events',
    'renewable_integration', 'pricing_strategy', 'demand_response_program',
    'customer_enrollment', 'grid_capacity_planning'
  );
  ```
- [ ] Result should be: 11 tables

### Step 4: Seed Initial Data
- [ ] Run seed data script in SQL Editor
- [ ] Verify no errors
- [ ] Check row counts:
  - [ ] customer_segments: 4 rows
  - [ ] pricing_strategy: 2 rows
  - [ ] demand_response_program: 2 rows
  - [ ] grid_capacity_planning: 4 rows

### Step 5: Generate Sample Data
- [ ] Run sample data generation script in SQL Editor
- [ ] Verify no errors
- [ ] Check row counts:
  - [ ] demand_forecast: 168 rows (7 days × 24 hours)
  - [ ] grid_health_metrics: 720 rows (30 days × 24 hours)
  - [ ] renewable_integration: 720 rows (30 days × 24 hours)
  - [ ] peak_demand_events: ~180 rows (30% of peak hours)

### Step 6: Test API Access
- [ ] Test with curl:
  ```bash
  curl -H "Authorization: Bearer [YOUR-ANON-KEY]" \
    "https://[YOUR-PROJECT-ID].supabase.co/rest/v1/customer_segments" \
    -H "apikey: [YOUR-ANON-KEY]"
  ```
- [ ] Should return JSON array of segments
- [ ] No authentication errors

### Step 7: Install Dependencies
- [ ] Navigate to smart-grid-react directory
- [ ] Run: `npm install recharts`
- [ ] Verify installation successful
- [ ] Check package.json includes recharts

### Step 8: Start Development Server
- [ ] Run: `npm run dev`
- [ ] Wait for "Local: http://localhost:5173"
- [ ] No build errors
- [ ] No console errors

### Step 9: Test Dashboard
- [ ] Navigate to: `http://localhost:5173/utility`
- [ ] Dashboard loads without errors
- [ ] All 7 tabs visible:
  - [ ] Overview
  - [ ] Demand
  - [ ] Health
  - [ ] Anomalies
  - [ ] Renewable
  - [ ] Pricing
  - [ ] Capacity

### Step 10: Verify Data Display
- [ ] Overview tab shows metrics
- [ ] Demand tab shows forecast chart
- [ ] Health tab shows metrics chart
- [ ] Anomalies tab shows trends
- [ ] Renewable tab shows generation mix
- [ ] Pricing tab shows strategies
- [ ] Capacity tab shows regions

### Step 11: Test Interactivity
- [ ] Click between tabs - no errors
- [ ] Charts render correctly
- [ ] Data loads on page refresh
- [ ] No console errors
- [ ] No network errors in DevTools

### Step 12: Performance Check
- [ ] Dashboard loads in < 3 seconds
- [ ] Charts render in < 1 second
- [ ] No lag when switching tabs
- [ ] Responsive on different screen sizes
- [ ] Mobile view works correctly

---

## Post-Deployment

### Documentation
- [ ] Read `UTILITY_ANALYTICS_IMPLEMENTATION.md`
- [ ] Understand data flow
- [ ] Know how to add new features
- [ ] Understand RLS policies

### Monitoring
- [ ] Set up error logging
- [ ] Monitor API response times
- [ ] Track database query performance
- [ ] Monitor user activity

### Maintenance
- [ ] Schedule regular backups
- [ ] Monitor disk space
- [ ] Update dependencies monthly
- [ ] Review security policies

### Enhancement
- [ ] Plan ML model implementation
- [ ] Design alert system
- [ ] Plan report generation
- [ ] Design mobile app

---

## Troubleshooting

### Issue: Dashboard shows "Loading..." forever

**Checklist:**
- [ ] Check browser console for errors
- [ ] Verify API URL in `.env.local`
- [ ] Verify API key is correct
- [ ] Check network tab for failed requests
- [ ] Verify database has data
- [ ] Check RLS policies allow SELECT

**Solution:**
1. Open DevTools (F12)
2. Check Console tab for errors
3. Check Network tab for failed requests
4. Verify credentials in `.env.local`
5. Restart dev server

### Issue: No data in charts

**Checklist:**
- [ ] Verify sample data was inserted
- [ ] Check RLS policies
- [ ] Verify user is authenticated
- [ ] Check API response in Network tab
- [ ] Verify data format matches schema

**Solution:**
1. Run verification query in SQL Editor
2. Check row counts in each table
3. Verify RLS policies with:
   ```sql
   SELECT * FROM pg_policies WHERE tablename = 'demand_forecast';
   ```
4. Check API response format

### Issue: Charts not rendering

**Checklist:**
- [ ] Verify Recharts installed: `npm list recharts`
- [ ] Check browser console for errors
- [ ] Verify data is not empty
- [ ] Check data format matches Recharts expectations

**Solution:**
1. Reinstall Recharts: `npm install recharts`
2. Restart dev server
3. Clear browser cache
4. Check console for specific errors

### Issue: Slow performance

**Checklist:**
- [ ] Check database query performance
- [ ] Verify indexes are created
- [ ] Check for N+1 queries
- [ ] Monitor API response times
- [ ] Check browser DevTools Performance tab

**Solution:**
1. Add indexes to frequently queried columns
2. Implement pagination
3. Cache frequently accessed data
4. Optimize API queries

### Issue: Authentication errors

**Checklist:**
- [ ] Verify API key is correct
- [ ] Check RLS policies
- [ ] Verify user is authenticated
- [ ] Check token expiration

**Solution:**
1. Get fresh API key from Supabase Dashboard
2. Update `.env.local`
3. Restart dev server
4. Clear browser cache

---

## Rollback Plan

If deployment fails:

### Step 1: Identify Issue
- [ ] Check error messages
- [ ] Review logs
- [ ] Identify root cause

### Step 2: Rollback Database
```sql
-- Drop all utility analytics tables
DROP TABLE IF EXISTS public.customer_enrollment CASCADE;
DROP TABLE IF EXISTS public.grid_capacity_planning CASCADE;
DROP TABLE IF EXISTS public.demand_response_program CASCADE;
DROP TABLE IF EXISTS public.pricing_strategy CASCADE;
DROP TABLE IF EXISTS public.renewable_integration CASCADE;
DROP TABLE IF EXISTS public.peak_demand_events CASCADE;
DROP TABLE IF EXISTS public.anomaly_detection_log CASCADE;
DROP TABLE IF EXISTS public.grid_health_metrics CASCADE;
DROP TABLE IF EXISTS public.demand_forecast CASCADE;
DROP TABLE IF EXISTS public.customer_classification CASCADE;
DROP TABLE IF EXISTS public.customer_segments CASCADE;
```

### Step 3: Restore Previous State
- [ ] Restore from backup if available
- [ ] Revert code changes
- [ ] Restart services

### Step 4: Investigate
- [ ] Review error logs
- [ ] Check database logs
- [ ] Verify credentials
- [ ] Test in staging first

---

## Sign-Off

- [ ] All deployment steps completed
- [ ] All tests passed
- [ ] Dashboard functional
- [ ] Data displaying correctly
- [ ] No errors in console
- [ ] Performance acceptable
- [ ] Documentation reviewed
- [ ] Team trained on system

**Deployment Date**: _______________

**Deployed By**: _______________

**Verified By**: _______________

---

## Contact & Support

For issues or questions:
1. Check `REMOTE_SUPABASE_FIX.md` for troubleshooting
2. Review `UTILITY_ANALYTICS_IMPLEMENTATION.md` for details
3. Check browser console for specific errors
4. Review Supabase logs for database issues

---

**Deployment Complete!** 🎉

Your utility analytics system is now live and ready to support grid operations and decision-making.
