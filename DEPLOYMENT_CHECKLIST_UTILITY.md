# Utility Analytics Dashboard - Deployment Checklist

## Pre-Deployment ✅

- [x] Identified root cause of CORS errors
- [x] Updated service configuration
- [x] Verified environment variables
- [x] Prepared database schema
- [x] Prepared seed data
- [x] Created documentation

---

## Deployment Steps

### Step 1: Deploy Database Schema

**Time**: ~2 minutes

**Checklist**:
- [ ] Open [Supabase Dashboard](https://app.supabase.com)
- [ ] Select project: `flfrkvrgfotiygkthqig`
- [ ] Navigate to **SQL Editor**
- [ ] Click **New Query**
- [ ] Open file: `sql/utility_analytics_schema_remote.sql`
- [ ] Copy entire file contents
- [ ] Paste into SQL Editor
- [ ] Click **Run**
- [ ] Wait for "Success" message
- [ ] Verify no errors in output

**Expected Result**:
```
Query executed successfully
11 tables created
3 views created
Row-level security enabled
```

**Verify Tables Created**:
- [ ] Go to **Database** → **Tables**
- [ ] Verify these tables exist:
  - [ ] customer_segments
  - [ ] customer_classification
  - [ ] demand_forecast
  - [ ] grid_health_metrics
  - [ ] anomaly_detection_log
  - [ ] peak_demand_events
  - [ ] renewable_integration
  - [ ] pricing_strategy
  - [ ] demand_response_program
  - [ ] customer_enrollment
  - [ ] grid_capacity_planning

---

### Step 2: Seed Initial Data

**Time**: ~1 minute

**Checklist**:
- [ ] In same SQL Editor, create **New Query**
- [ ] Copy seed data SQL from `DEPLOY_UTILITY_ANALYTICS_NOW.md` (Step 3)
- [ ] Paste into SQL Editor
- [ ] Click **Run**
- [ ] Wait for "Success" message
- [ ] Verify no errors in output

**Expected Result**:
```
Query executed successfully
4 customer segments inserted
2 pricing strategies inserted
2 demand response programs inserted
4 grid capacity regions inserted
168 demand forecasts inserted
168 grid health metrics inserted
168 renewable integration records inserted
42 peak demand events inserted
```

**Verify Data Inserted**:
- [ ] Go to **Database** → **Tables**
- [ ] Click on `customer_segments`
- [ ] Verify 4 rows exist
- [ ] Click on `demand_forecast`
- [ ] Verify 168+ rows exist
- [ ] Click on `grid_health_metrics`
- [ ] Verify 168+ rows exist
- [ ] Click on `renewable_integration`
- [ ] Verify 168+ rows exist

---

### Step 3: Clear Browser Cache

**Time**: ~1 minute

**Checklist**:
- [ ] Open browser
- [ ] Press **F12** to open DevTools
- [ ] Go to **Application** tab
- [ ] Click **Clear site data**
- [ ] Confirm deletion
- [ ] Close DevTools

---

### Step 4: Reload Dashboard

**Time**: ~1 minute

**Checklist**:
- [ ] Navigate to Utility Analytics Dashboard
- [ ] Hard refresh page:
  - [ ] Mac: **Cmd + Shift + R**
  - [ ] Windows: **Ctrl + Shift + R**
- [ ] Wait for page to load completely
- [ ] Check browser console (F12 → Console)

---

### Step 5: Verify Dashboard

**Time**: ~1 minute

**Checklist**:

**Console Check**:
- [ ] Open DevTools (F12)
- [ ] Go to **Console** tab
- [ ] Verify **NO CORS errors**
- [ ] Verify **NO TypeError** messages
- [ ] Verify **NO network errors**

**Dashboard Tabs**:
- [ ] **Overview** tab loads
  - [ ] Grid Health Score displays
  - [ ] Forecast Accuracy displays
  - [ ] Renewable % displays
  - [ ] Capacity Utilization displays
  - [ ] Unresolved Anomalies count displays
  - [ ] Peak Events count displays
  - [ ] Top 10 Consumers list displays

- [ ] **Demand** tab loads
  - [ ] 7-Day Forecast chart displays
  - [ ] Peak Events list displays
  - [ ] Contributing Factors display
  - [ ] Response Actions display
  - [ ] Cost Impact displays

- [ ] **Health** tab loads
  - [ ] Power Factor Trends chart displays
  - [ ] Frequency Trends chart displays
  - [ ] Equipment Stress Levels display
  - [ ] Voltage Stability displays

- [ ] **Anomalies** tab loads
  - [ ] Anomaly Trends chart displays
  - [ ] Unresolved Issues list displays
  - [ ] Severity Levels display
  - [ ] Investigation Status displays

- [ ] **Renewable** tab loads
  - [ ] Generation Mix chart displays
  - [ ] Solar/Wind/Hydro breakdown displays
  - [ ] Renewable Percentage Trend displays
  - [ ] Battery Charge Level displays

- [ ] **Pricing** tab loads
  - [ ] Active Pricing Strategies display
  - [ ] Peak/Off-Peak Rates display
  - [ ] Demand Response Programs display
  - [ ] Incentive Rates display
  - [ ] Enrolled Customers display

- [ ] **Capacity** tab loads
  - [ ] Regional Capacity Cards display
  - [ ] Utilization Percentages display
  - [ ] Growth Projections display
  - [ ] Investment Recommendations display
  - [ ] Priority Levels display

**Performance Check**:
- [ ] Dashboard loads in < 3 seconds
- [ ] Charts render smoothly
- [ ] No lag when switching tabs
- [ ] Data updates correctly

---

## Post-Deployment

### Verification

- [ ] All 7 tabs functional
- [ ] All charts rendering
- [ ] All data displaying
- [ ] No console errors
- [ ] No network errors
- [ ] Responsive on mobile
- [ ] API calls successful

### Documentation

- [ ] Read [UTILITY_ANALYTICS_QUICK_START.md](UTILITY_ANALYTICS_QUICK_START.md)
- [ ] Understand dashboard features
- [ ] Know how to use each tab
- [ ] Understand data sources

### Monitoring

- [ ] Set up error logging
- [ ] Monitor API performance
- [ ] Track data freshness
- [ ] Plan maintenance schedule

### Next Steps

- [ ] Deploy to production
- [ ] Set up automated backups
- [ ] Configure alerts
- [ ] Plan enhancements

---

## Troubleshooting

### If CORS Errors Still Appear

**Checklist**:
- [ ] Verify `.env.local` has correct URL
- [ ] Verify API key is correct
- [ ] Clear browser cache again
- [ ] Try incognito/private window
- [ ] Check Supabase dashboard for service status
- [ ] Test API endpoint with curl:
  ```bash
  curl -H "apikey: sb_publishable_b0vIXg-z2rrlO1P3SnUESQ_doSDaKuL" \
    https://flfrkvrgfotiygkthqig.supabase.co/rest/v1/customer_segments
  ```

### If Tables Not Found

**Checklist**:
- [ ] Go to Supabase Dashboard
- [ ] Check **Database** → **Tables**
- [ ] Verify all 11 tables listed
- [ ] If missing, re-run schema SQL
- [ ] Check for SQL errors in output

### If No Data Showing

**Checklist**:
- [ ] Go to Supabase Dashboard
- [ ] Click on each table
- [ ] Verify rows exist
- [ ] If empty, re-run seed data SQL
- [ ] Check for SQL errors in output

### If API Key Issues

**Checklist**:
- [ ] Go to Supabase **Settings** → **API**
- [ ] Copy **anon/public** key
- [ ] Update `.env.local` with key
- [ ] Restart dev server
- [ ] Clear browser cache
- [ ] Reload page

### If Performance Issues

**Checklist**:
- [ ] Check browser DevTools Performance tab
- [ ] Look for slow API calls
- [ ] Check Supabase query performance
- [ ] Verify database indexes created
- [ ] Consider adding caching

---

## Rollback Plan

If deployment fails:

1. **Revert Service Changes**:
   ```bash
   git checkout smart-grid-react/src/services/utilityAnalyticsService.ts
   ```

2. **Drop Database Tables** (if needed):
   ```sql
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

3. **Clear Cache and Reload**:
   - DevTools → Application → Clear site data
   - Hard refresh page

---

## Success Criteria

✅ **All of the following must be true**:

- [ ] No CORS errors in console
- [ ] No TypeError messages
- [ ] All 7 tabs load data
- [ ] All charts render
- [ ] Dashboard loads < 3 seconds
- [ ] Responsive on mobile
- [ ] API calls successful
- [ ] Database queries optimized

---

## Sign-Off

- [ ] Deployment completed
- [ ] All tests passed
- [ ] Documentation reviewed
- [ ] Team notified
- [ ] Monitoring enabled
- [ ] Ready for production

---

## Timeline

| Step | Time | Status |
|------|------|--------|
| Deploy Schema | 2 min | ⏳ |
| Seed Data | 1 min | ⏳ |
| Clear Cache | 1 min | ⏳ |
| Reload | 1 min | ⏳ |
| Verify | 1 min | ⏳ |
| **Total** | **~6 min** | ⏳ |

---

## Contact & Support

- **Documentation**: See [UTILITY_ANALYTICS_INDEX.md](UTILITY_ANALYTICS_INDEX.md)
- **Quick Start**: See [DEPLOY_UTILITY_ANALYTICS_NOW.md](DEPLOY_UTILITY_ANALYTICS_NOW.md)
- **Troubleshooting**: See [UTILITY_ANALYTICS_CORS_FIX.md](UTILITY_ANALYTICS_CORS_FIX.md)

---

**Ready to deploy?** Start with Step 1 above! 🚀

**Last Updated**: April 22, 2026
