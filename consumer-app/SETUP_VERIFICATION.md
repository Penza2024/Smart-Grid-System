# Consumer App - Setup Verification Checklist

Use this checklist to verify your consumer app setup is complete and working correctly.

## Pre-Installation Checklist

- [ ] Node.js 18+ installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] Git installed (`git --version`)
- [ ] Supabase running locally or accessible
- [ ] Database schema loaded
- [ ] Test data inserted

## Installation Checklist

- [ ] Navigated to `consumer-app` directory
- [ ] Ran `npm install` successfully
- [ ] No dependency conflicts
- [ ] `node_modules` folder created
- [ ] `package-lock.json` generated

## Configuration Checklist

- [ ] Created `.env.local` from `.env.example`
- [ ] Set `VITE_SUPABASE_URL` correctly
- [ ] Set `VITE_SUPABASE_ANON_KEY` correctly
- [ ] No syntax errors in `.env.local`
- [ ] Environment variables are accessible

## Development Server Checklist

- [ ] Ran `npm run dev` successfully
- [ ] Dev server started on `http://localhost:5174`
- [ ] Browser opened automatically
- [ ] No console errors
- [ ] No build warnings
- [ ] Hot module replacement working

## Database Setup Checklist

- [ ] Test user created in `users` table
- [ ] Test device created in `devices` table
- [ ] Test data inserted in `raw_readings` table
- [ ] Daily aggregates calculated
- [ ] Energy prices set
- [ ] RLS policies configured

## Authentication Checklist

- [ ] Login page displays correctly
- [ ] Meter number input field works
- [ ] Password input field works
- [ ] Login button functional
- [ ] Can login with test credentials
- [ ] Session created successfully
- [ ] Redirected to dashboard

## Dashboard Checklist

- [ ] Dashboard loads without errors
- [ ] Header displays correctly
- [ ] Device name shown in header
- [ ] User name shown in header
- [ ] Notification bell visible
- [ ] Logout button visible

## Components Checklist

### Energy Overview
- [ ] Current power displays
- [ ] Today's usage displays
- [ ] Estimated cost displays
- [ ] Energy rate displays
- [ ] All values are numbers (not NaN)
- [ ] Real-time updates working

### Consumption Chart
- [ ] Chart renders without errors
- [ ] Time range buttons visible
- [ ] Can switch between time ranges
- [ ] Chart updates when time range changes
- [ ] Data points visible
- [ ] Legend displays correctly

### Buying Patterns
- [ ] Peak hours usage displays
- [ ] Off-peak usage displays
- [ ] Percentage calculation correct
- [ ] Recommendation text shows
- [ ] Values are reasonable

### Cost Calculator
- [ ] Daily cost displays
- [ ] Monthly cost displays
- [ ] Yearly cost displays
- [ ] All values are numbers
- [ ] Costs are reasonable

### Historical Analysis
- [ ] This month usage displays
- [ ] Last month usage displays
- [ ] Percentage change calculates
- [ ] Comparison shows correctly
- [ ] Trend indicator (↑/↓) displays

### CSV Export
- [ ] Export buttons visible
- [ ] Can click export buttons
- [ ] CSV file downloads
- [ ] File has correct name
- [ ] File contains data
- [ ] Data is properly formatted

### Notifications
- [ ] Notification bell clickable
- [ ] Notifications panel opens
- [ ] Notifications display
- [ ] Can mark as read
- [ ] Unread count updates

## Styling Checklist

- [ ] Page layout is responsive
- [ ] Colors display correctly
- [ ] Fonts render properly
- [ ] Buttons are clickable
- [ ] Hover effects work
- [ ] Mobile view works (resize browser)
- [ ] No layout shifts
- [ ] No missing images/icons

## Real-Time Features Checklist

- [ ] WebSocket connection established
- [ ] Real-time updates working
- [ ] New data appears automatically
- [ ] No connection errors
- [ ] Auto-reconnect working
- [ ] Notifications appear in real-time

## API Integration Checklist

- [ ] Supabase client initialized
- [ ] Authentication working
- [ ] Data fetching working
- [ ] RPC functions callable
- [ ] Subscriptions working
- [ ] Error handling working
- [ ] No CORS errors
- [ ] No authentication errors

## Performance Checklist

- [ ] Page loads in <2 seconds
- [ ] Charts render smoothly
- [ ] No lag when scrolling
- [ ] No lag when clicking buttons
- [ ] Real-time updates are fast
- [ ] No memory leaks
- [ ] Browser DevTools shows good performance

## Browser Compatibility Checklist

- [ ] Works in Chrome
- [ ] Works in Firefox
- [ ] Works in Safari
- [ ] Works in Edge
- [ ] Mobile browser works
- [ ] Touch interactions work
- [ ] Responsive design works

## Error Handling Checklist

- [ ] Login error shows message
- [ ] Network error shows message
- [ ] Invalid data shows message
- [ ] Missing data shows message
- [ ] Errors don't crash app
- [ ] Can recover from errors
- [ ] Error messages are helpful

## Security Checklist

- [ ] Password field is masked
- [ ] No sensitive data in console
- [ ] No sensitive data in localStorage
- [ ] HTTPS ready (for production)
- [ ] API keys not exposed
- [ ] Session tokens secure
- [ ] Auto-logout working
- [ ] No XSS vulnerabilities

## Build Checklist

- [ ] `npm run build` completes successfully
- [ ] `dist` folder created
- [ ] No build errors
- [ ] No build warnings
- [ ] Bundle size reasonable
- [ ] Source maps generated
- [ ] `npm run preview` works

## Deployment Readiness Checklist

- [ ] All features working
- [ ] No console errors
- [ ] No console warnings
- [ ] Performance acceptable
- [ ] Security measures in place
- [ ] Documentation complete
- [ ] Environment variables documented
- [ ] Ready for production

## Troubleshooting Checklist

If something isn't working:

- [ ] Check browser console for errors
- [ ] Check network tab for failed requests
- [ ] Verify Supabase is running
- [ ] Verify environment variables
- [ ] Check database for test data
- [ ] Verify RLS policies
- [ ] Clear browser cache
- [ ] Restart dev server
- [ ] Reinstall dependencies
- [ ] Check documentation

## Final Verification

### Test User Login
```
Meter Number: METER-001
Password: password123
```

### Expected Results
- [ ] Login successful
- [ ] Redirected to dashboard
- [ ] Dashboard displays data
- [ ] All components visible
- [ ] Real-time updates working
- [ ] Can interact with all features

### Test Data Verification
```sql
-- Check user exists
SELECT * FROM public.users WHERE meter_number = 'METER-001';

-- Check device exists
SELECT * FROM public.devices WHERE meter_number = 'METER-001';

-- Check readings exist
SELECT COUNT(*) FROM public.raw_readings;

-- Check aggregates exist
SELECT COUNT(*) FROM public.daily_aggregates;
```

## Sign-Off

- [ ] All checklist items completed
- [ ] App is fully functional
- [ ] Ready for use
- [ ] Ready for deployment
- [ ] Documentation reviewed
- [ ] Team trained

---

## Next Steps

If all items are checked:
1. ✅ App is ready to use
2. ✅ Can proceed with customization
3. ✅ Can proceed with deployment
4. ✅ Can proceed with user testing

If any items are not checked:
1. Review the troubleshooting section
2. Check the documentation
3. Review error messages
4. Check browser console
5. Verify configuration

---

## Support

For issues:
1. Check `consumer-app/README.md`
2. Check `CONSUMER_APP_QUICK_START.md`
3. Review component code
4. Check Supabase documentation
5. Review error messages

---

**Verification Date:** _______________  
**Verified By:** _______________  
**Status:** ✅ Ready / ❌ Issues Found

---

**Document Version:** 1.0  
**Last Updated:** March 27, 2026
