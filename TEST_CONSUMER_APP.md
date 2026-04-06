# Consumer App - Testing Guide

## Pre-Flight Checks

### 1. Docker Services
```bash
docker ps
```

Expected output:
```
CONTAINER ID   IMAGE                    STATUS
...            postgres:15-alpine       Up X minutes
...            postgrest/postgrest      Up X minutes
```

### 2. Database Connection
```bash
psql -h localhost -U postgres -d postgres -c "SELECT 1;"
```

Expected: `1`

### 3. PostgREST API
```bash
curl http://localhost:3001/devices
```

Expected: JSON array of devices

### 4. Authentication Function
```bash
curl -X POST http://localhost:3001/rpc/authenticate_user \
  -H "Content-Type: application/json" \
  -d '{"p_meter_number":"METER-001","p_password":"password123"}'
```

Expected: JSON with user object and token

---

## Manual Testing

### Test 1: Login
1. Open http://localhost:5173
2. Enter Meter Number: `METER-001`
3. Enter Password: `password123`
4. Click Login
5. Should redirect to dashboard

### Test 2: Dashboard Load
1. After login, verify dashboard loads
2. Check all components render:
   - Energy Overview (4 cards)
   - Consumption Chart
   - Cost Calculator (3 cards)
   - Buying Patterns (3 cards)
   - Historical Analysis
   - Export Data (3 buttons)

### Test 3: Data Display
1. Energy Overview should show:
   - Current Power: ~1200W
   - Today's Usage: ~24 kWh
   - Estimated Cost: ~3.60 ZMW
   - Energy Rate: ~0.15 ZMW/kWh

2. Consumption Chart should show:
   - Line chart with power and energy
   - Time range selector working

3. Cost Calculator should show:
   - Daily cost
   - Monthly cost
   - Yearly cost

### Test 4: Time Range Selection
1. Click "Last 24 Hours"
2. Chart updates
3. Click "Last 7 Days"
4. Chart updates
5. Click "Last 30 Days"
6. Chart updates
7. Click "Last Year"
8. Chart updates

### Test 5: CSV Export
1. Click "Last 30 Days" export button
2. File downloads: `Test Meter_30d_2026-03-28.csv`
3. Open file and verify:
   - Headers present
   - Data rows present
   - Correct format

### Test 6: Logout
1. Click logout button
2. Should redirect to login page
3. Session should be cleared

### Test 7: Session Persistence
1. Login with METER-001
2. Refresh page (F5)
3. Should stay logged in
4. Dashboard should load

### Test 8: Mobile Responsive
1. Open DevTools (F12)
2. Toggle device toolbar
3. Test on:
   - iPhone 12 (390x844)
   - iPad (768x1024)
   - Desktop (1920x1080)
4. All elements should be visible and clickable

---

## API Testing

### Test Authentication
```bash
# Correct credentials
curl -X POST http://localhost:3001/rpc/authenticate_user \
  -H "Content-Type: application/json" \
  -d '{"p_meter_number":"METER-001","p_password":"password123"}'

# Wrong password
curl -X POST http://localhost:3001/rpc/authenticate_user \
  -H "Content-Type: application/json" \
  -d '{"p_meter_number":"METER-001","p_password":"wrong"}'

# Non-existent user
curl -X POST http://localhost:3001/rpc/authenticate_user \
  -H "Content-Type: application/json" \
  -d '{"p_meter_number":"METER-999","p_password":"password123"}'
```

### Test Data Endpoints
```bash
# Get devices
curl http://localhost:3001/devices

# Get readings
curl "http://localhost:3001/raw_readings?device_id=eq.c365089f-a8c2-49ce-9f7c-783b3bca823c&limit=5"

# Get daily aggregates
curl "http://localhost:3001/daily_aggregates?device_id=eq.c365089f-a8c2-49ce-9f7c-783b3bca823c&limit=5"

# Get energy price
curl http://localhost:3001/current_energy_price
```

---

## Performance Testing

### Load Time
1. Open DevTools (F12)
2. Go to Network tab
3. Refresh page
4. Check:
   - Page load: < 2 seconds
   - API calls: < 500ms each
   - Total: < 3 seconds

### Chart Rendering
1. Open DevTools (F12)
2. Go to Performance tab
3. Click "Last 30 Days"
4. Check rendering time: < 1 second

### Data Fetching
1. Open DevTools (F12)
2. Go to Network tab
3. Click time range selector
4. Check API response time: < 500ms

---

## Error Handling Testing

### Test 1: API Down
1. Stop Docker: `docker-compose down`
2. Try to login
3. Should show error: "Failed to fetch"
4. Start Docker: `docker-compose up -d`
5. Try again - should work

### Test 2: Invalid Credentials
1. Enter wrong password
2. Click Login
3. Should show error: "Invalid meter number or password"

### Test 3: Network Error
1. Open DevTools (F12)
2. Go to Network tab
3. Throttle to "Offline"
4. Try to load data
5. Should show error message
6. Set back to "Online"

---

## Browser Compatibility

Test on:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Safari (iOS)
- [ ] Chrome Mobile (Android)

---

## Accessibility Testing

### Keyboard Navigation
1. Tab through all elements
2. All buttons should be focusable
3. Forms should be submittable with Enter

### Screen Reader
1. Use screen reader (NVDA, JAWS, VoiceOver)
2. All text should be readable
3. Buttons should have labels
4. Charts should have descriptions

### Color Contrast
1. Use contrast checker
2. All text should have sufficient contrast
3. Charts should be distinguishable

---

## Security Testing

### Test 1: XSS Prevention
1. Try to inject script in meter number field
2. Should not execute
3. Should display as text

### Test 2: CSRF Protection
1. Check for CSRF tokens
2. API calls should be protected

### Test 3: Token Security
1. Open DevTools (F12)
2. Go to Application tab
3. Check localStorage
4. Token should be present
5. Token should be valid JWT format

### Test 4: Session Timeout
1. Login
2. Wait 1 hour (or modify token expiry)
3. Try to use app
4. Should redirect to login

---

## Data Validation Testing

### Test 1: Empty Fields
1. Leave meter number empty
2. Click Login
3. Should show validation error

### Test 2: Invalid Format
1. Enter invalid meter number
2. Click Login
3. Should show error

### Test 3: SQL Injection
1. Try SQL injection in meter number
2. Should not execute
3. Should show error

---

## Regression Testing

After each change, verify:
- [ ] Login works
- [ ] Dashboard loads
- [ ] Data displays correctly
- [ ] Charts render
- [ ] Export works
- [ ] Logout works
- [ ] Mobile responsive
- [ ] No console errors
- [ ] No network errors
- [ ] Performance acceptable

---

## Test Results Template

```
Date: ___________
Tester: ___________
Version: 1.0.0

Test Case: ___________
Status: [ ] Pass [ ] Fail
Notes: ___________

Test Case: ___________
Status: [ ] Pass [ ] Fail
Notes: ___________

Overall Status: [ ] Pass [ ] Fail
Issues Found: ___________
```

---

## Known Issues

None at this time.

---

## Sign-Off

- [ ] All tests passed
- [ ] No critical issues
- [ ] Ready for production
- [ ] Approved by: ___________
- [ ] Date: ___________

---

**Last Updated:** March 28, 2026
