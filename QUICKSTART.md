# Quick Start Guide

Get the Being Suites Inventory Management System up and running in minutes!

## Prerequisites

- Node.js (v14 or higher)
- Supabase account (free tier works)
- Basic knowledge of SQL

## 5-Minute Setup

### Step 1: Install Dependencies (1 minute)

```bash
npm install
```

### Step 2: Create Supabase Project (2 minutes)

1. Go to https://supabase.com and sign up/login
2. Click "New Project"
3. Fill in project details and wait for setup to complete
4. Go to Project Settings > API
5. Copy your project URL and service_role key

### Step 3: Configure Environment (30 seconds)

Create `.env` file:

```bash
cp .env.example .env
```

Edit `.env` and add your Supabase credentials:

```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key-here
JWT_SECRET=change-this-to-a-random-string
```

### Step 4: Setup Database (1 minute) ⚠️ CRITICAL STEP

**This is why you can't login yet!**

1. Go to https://supabase.com and open your project
2. Click **"SQL Editor"** in the left sidebar
3. Click **"New Query"**
4. Open the file `database/setup-all.sql` in your code editor
5. **Copy ALL the content** (Ctrl+A, Ctrl+C)
6. **Paste** into Supabase SQL Editor (Ctrl+V)
7. Click **"Run"** button (or Ctrl+Enter)
8. Wait for "Success. No rows returned"

**Verify it worked:**
```bash
npm run test-db
```

You should see: ✅ Database is ready!

### Step 5: Start the Application (30 seconds)

```bash
npm start
```

Open your browser to `http://localhost:3000`

## First Login

- **Username**: admin
- **Password**: admin123 (or whatever you used)

## What's Next?

### Add Your First Item

1. Click "Items" in the navigation
2. Click "Add New Item"
3. Fill in:
   - Item Name: Coffee Beans
   - Unit: kg
   - Category: Drinks
   - Reorder Level: 5
4. Click "Save Item"

### Record a Stock In Transaction

1. Click "Transactions"
2. Click "Stock In"
3. Select your item
4. Enter quantity: 10
5. Enter supplier name
6. Click "Submit"

### Check Your Dashboard

1. Click "Dashboard"
2. See your inventory statistics
3. View stock movements

## Common Issues

### "Cannot connect to database"
- Check your SUPABASE_URL and SUPABASE_SERVICE_KEY in .env
- Ensure database migrations were run successfully

### "Login failed"
- Verify admin user exists in database
- Check password hash was generated correctly
- Ensure JWT_SECRET is set in .env

### "Port 3000 already in use"
- Change PORT in .env to another port (e.g., 3001)
- Or stop the process using port 3000

## Need Help?

Check the full README.md for:
- Detailed setup instructions
- API documentation
- Troubleshooting guide
- Security best practices

## System Features

✅ Real-time inventory tracking
✅ Automatic balance calculations
✅ Low stock alerts
✅ Stock In/Out/Adjustment transactions
✅ Physical count and variance detection
✅ User management with roles
✅ Audit logging
✅ Month-end snapshots
✅ Clean white and blue UI

Enjoy using Being Suites Inventory Management System!
