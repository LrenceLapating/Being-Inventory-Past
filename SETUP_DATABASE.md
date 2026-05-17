# 🗄️ Database Setup - Step by Step

## The Issue
You're seeing a blank login page because the database tables haven't been created yet in Supabase.

## Quick Fix (5 minutes)

### Step 1: Open Supabase Dashboard
1. Go to https://supabase.com
2. Login to your account
3. Select your project: **kdluvyhsnohagnumkbwd**

### Step 2: Open SQL Editor
1. Click on **"SQL Editor"** in the left sidebar
2. Click **"New Query"**

### Step 3: Run the Setup Script
1. Open the file `database/setup-all.sql` in your code editor
2. **Copy ALL the content** (it's a long file with all tables and functions)
3. **Paste it** into the Supabase SQL Editor
4. Click the **"Run"** button (or press Ctrl+Enter)

### Step 4: Verify Setup
Wait for the script to complete (should take 5-10 seconds). You should see:
```
Success. No rows returned
```

### Step 5: Test the Connection
Run this command in your terminal:
```bash
npm run test-db
```

You should see:
```
✅ Connected to Supabase successfully!
✅ Admin user found!
✅ Password hash is valid!
✅ All tables exist
✅ Database is ready!
```

### Step 6: Start the Server
```bash
npm start
```

### Step 7: Login
1. Open http://localhost:3000
2. Login with:
   - **Username**: admin
   - **Password**: admin123

## What the Setup Script Does

The `setup-all.sql` script creates:

1. ✅ **users** table - with admin user (username: admin, password: admin123)
2. ✅ **items** table - for inventory items
3. ✅ **transactions** table - for stock movements
4. ✅ **balances** table - for running balances
5. ✅ **physical_counts** table - for variance tracking
6. ✅ **audit_logs** table - for audit trail
7. ✅ **month_end_snapshots** table - for period snapshots
8. ✅ **Triggers** - automatic balance updates
9. ✅ **Functions** - helper functions for queries

## Troubleshooting

### "Table already exists" error
If you see this error, it means some tables were partially created. You can either:
- **Option A**: Drop all tables and run again
- **Option B**: Run individual migration files that failed

### "Permission denied" error
Make sure you're using the **service_role** key in your .env file, not the anon key.

### Still can't login after setup
1. Verify admin user exists:
   ```sql
   SELECT * FROM users WHERE username = 'admin';
   ```
2. Check the password hash matches
3. Verify JWT_SECRET is set in .env
4. Check browser console for errors (F12)

## Alternative: Run Migrations Individually

If the all-in-one script doesn't work, run each file separately:

1. `001_create_users_table.sql`
2. `002_create_items_table.sql`
3. `003_create_transactions_table.sql`
4. `004_create_balances_table.sql`
5. `005_create_physical_counts_table.sql`
6. `006_create_audit_logs_table.sql`
7. `007_create_month_end_snapshots_table.sql`
8. `008_create_balance_update_trigger.sql`
9. `009_create_audit_logging_trigger.sql`
10. `010_create_month_end_snapshot_function.sql`

## After Setup

Once the database is set up, you can:
- ✅ Login to the system
- ✅ Add inventory items
- ✅ Record stock transactions
- ✅ View dashboard statistics
- ✅ Track inventory in real-time

## Need More Help?

Run the test command to diagnose issues:
```bash
npm run test-db
```

This will tell you exactly what's missing or wrong with your database setup.
