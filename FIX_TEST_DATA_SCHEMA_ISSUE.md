# Fix: Test Data Schema Issue

## Problem

When running `DASHBOARD_TEST_DATA.sql`, you got this error:

```
ERROR: null value in column "user_id" of relation "notifications_log" violates not-null constraint
```

This means the `notifications_log` table requires a `user_id` column, but the test data script wasn't providing it.

## Solution

Use the fixed test data script instead:

```bash
psql -h localhost -U postgres -d postgres < DASHBOARD_TEST_DATA_FIXED.sql
```

## What Changed

### Before (Broken)
```sql
INSERT INTO notifications_log (type, message, read)
VALUES ('price_alert', 'Electricity price increased...', false);
```

### After (Fixed)
```sql
DO $$
DECLARE
  v_user_id UUID;
BEGIN
  SELECT id INTO v_user_id FROM users LIMIT 1;
  
  IF v_user_id IS NOT NULL THEN
    INSERT INTO notifications_log (user_id, type, message, read)
    VALUES (v_user_id, 'price_alert', 'Electricity price increased...', false);
  END IF;
END $$;
```

## Key Improvements

1. **Automatic User ID Lookup**: Gets the first user from the database
2. **Error Handling**: Checks if user exists before inserting
3. **Schema Compliance**: Includes all required columns
4. **Informative Messages**: Shows what was inserted

## Database Schema

The `notifications_log` table requires:
- `user_id` (UUID, NOT NULL) - Reference to users table
- `type` (TEXT) - Notification type
- `message` (TEXT) - Notification message
- `read` (BOOLEAN) - Read status
- `created_at` (TIMESTAMPTZ) - Timestamp

## Prerequisites

Before running the test data script, ensure:

1. **Users exist in the database**:
   ```bash
   psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM users;"
   ```

2. **If no users exist, create one**:
   ```bash
   psql -h localhost -U postgres -d postgres -c "
   INSERT INTO users (email, password_hash, created_at)
   VALUES ('test@example.com', 'test_hash', NOW());
   "
   ```

3. **Verify user was created**:
   ```bash
   psql -h localhost -U postgres -d postgres -c "SELECT id, email FROM users;"
   ```

## Running the Fixed Script

```bash
# 1. Verify users exist
psql -h localhost -U postgres -d postgres -c "SELECT COUNT(*) FROM users;"

# 2. If no users, create one
psql -h localhost -U postgres -d postgres -c "
INSERT INTO users (email, password_hash, created_at)
VALUES ('test@example.com', 'test_hash', NOW());
"

# 3. Run the fixed test data script
psql -h localhost -U postgres -d postgres < DASHBOARD_TEST_DATA_FIXED.sql

# 4. Verify data was inserted
psql -h localhost -U postgres -d postgres -c "
SELECT COUNT(*) as notification_count FROM notifications_log;
SELECT COUNT(*) as price_count FROM energy_prices;
"
```

## Verification

After running the script, verify the data:

```bash
# Check notifications
psql -h localhost -U postgres -d postgres -c "
SELECT type, message, read FROM notifications_log ORDER BY created_at DESC LIMIT 5;
"

# Check prices
psql -h localhost -U postgres -d postgres -c "
SELECT price_per_kwh_zmw, tariff_type FROM energy_prices ORDER BY created_at DESC LIMIT 5;
"
```

## Dashboard Testing

After inserting test data:

1. Open `dashboard.html` in browser
2. Check status indicators (should be green)
3. Notifications panel should show unread alerts
4. Prices panel should show latest rates

## API Testing

Test the endpoints directly:

```bash
# Get unread notifications
curl "http://localhost:3001/notifications_log?read=eq.false&limit=10"

# Get latest prices
curl "http://localhost:3001/energy_prices?order=created_at.desc&limit=10"
```

## Files

- **DASHBOARD_TEST_DATA_FIXED.sql** - Fixed test data script (use this one)
- **DASHBOARD_TEST_DATA.sql** - Original script (has schema issues)

## Next Steps

1. Use `DASHBOARD_TEST_DATA_FIXED.sql` for test data
2. Verify data loads in dashboard
3. Review `DASHBOARD_QUICK_START.md` for next steps

## Support

If you still have issues:

1. Check that users table has data: `SELECT COUNT(*) FROM users;`
2. Check table schema: `\d notifications_log`
3. Check error messages in psql output
4. Review database logs: `docker-compose logs postgres`

## Summary

The issue was that the test data script didn't account for the `user_id` foreign key constraint. The fixed script automatically looks up a user and uses their ID when inserting notifications.

**Use**: `DASHBOARD_TEST_DATA_FIXED.sql`
**Status**: ✅ Ready to use
