# Being Suites Inventory Management System

A computerized stock monitoring platform designed to automate manual recording and reconciliation processes for stockroom operations.

## Features

- Real-time dashboard with stock statistics
- Item management with categories and reorder levels
- Stock transactions (In, Out, Adjustments)
- Physical count and variance detection
- Comprehensive reporting (PDF/Excel export)
- User management with role-based access control
- Month-end processing and snapshots

## Technology Stack

- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Backend**: Node.js with Express.js
- **Database**: Supabase (PostgreSQL)

## Project Structure

```
being-suites-inventory/
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   └── app.js
│   ├── components/
│   └── utils/
├── backend/
│   ├── routes/
│   ├── middleware/
│   ├── controllers/
│   └── utils/
├── database/
│   └── migrations/
├── server.js
├── package.json
└── .env
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and update with your Supabase credentials:

```bash
cp .env.example .env
```

Edit `.env` with your actual values:
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key
JWT_SECRET=your-secret-key-change-this-in-production
JWT_EXPIRY=30m
PORT=3000
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:3000
```

### 3. Generate Admin Password Hash

Generate a bcrypt hash for your admin password:

```bash
npm run generate-hash admin123
```

Copy the generated hash and use it in the next step.

### 4. Set Up Database

**IMPORTANT**: This step is required before you can login!

#### Quick Method (Recommended):
1. Go to your Supabase project dashboard (https://supabase.com)
2. Click **SQL Editor** in the left sidebar
3. Click **New Query**
4. Open `database/setup-all.sql` and copy ALL the content
5. Paste into Supabase SQL Editor
6. Click **Run** (or press Ctrl+Enter)
7. Wait for "Success. No rows returned" message

#### Verify Setup:
```bash
npm run test-db
```

You should see all green checkmarks ✅

#### Alternative Method:
Run each migration file individually from `database/migrations/` folder (001 through 010).

See `SETUP_DATABASE.md` for detailed troubleshooting.

### 5. Start the Server

```bash
npm start
```

The application will be available at `http://localhost:3000`

### 6. Login

Use the default credentials:
- **Username**: admin
- **Password**: admin123 (or the password you used when generating the hash)

**IMPORTANT**: Change the admin password immediately after first login!

## Development

For development with auto-reload, you can use nodemon:

```bash
npm install -g nodemon
nodemon server.js
```

## User Roles

- **Admin**: Full access to all features including user management
- **Staff**: Access to transactions, items, and reports
- **Viewer**: Read-only access to dashboard and reports

## Color Theme

- Primary Background: White (#FFFFFF)
- Primary Accent: Blue (#2563EB)
- Success: Green (#10B981)
- Warning: Yellow (#F59E0B)
- Error: Red (#EF4444)

## Usage Guide

### Dashboard
- View real-time inventory statistics
- Monitor low stock alerts
- See top 5 most used items for the current month

### Item Management
- Add new inventory items with categories and reorder levels
- Edit existing items
- Set items as Active or Inactive
- Search and filter items by category

### Stock Transactions

**Stock In**: Record incoming deliveries
- Select item, enter quantity, supplier, and date
- System automatically updates running balance

**Stock Out**: Record item issuance
- Select item, enter quantity, recipient/department, and date
- System warns if quantity exceeds available stock
- Balance is automatically deducted

**Adjustments**: Reconcile discrepancies
- Select Over (surplus) or Short (deficit)
- Enter quantity and remarks
- Used for physical count reconciliation

### Physical Count & Variance
- Enter actual physical counts for all items
- System calculates variance (Actual - System)
- Items marked as Balanced, Over, or Short
- Create adjustment transactions to reconcile variances

### Reports
- Stock Movement Report: View all transactions by date range
- Monthly Ending Inventory: Summary of beginning balance, in, out, and ending balance
- Variance Report: Physical count discrepancies

### User Management (Admin Only)
- Create new users with roles (Admin, Staff, Viewer)
- Manage user permissions
- View audit logs of all user actions

## API Endpoints

### Authentication
- POST `/api/auth/login` - User login
- POST `/api/auth/logout` - User logout
- GET `/api/auth/me` - Get current user

### Items
- GET `/api/items` - Get all items
- GET `/api/items/:id` - Get single item
- POST `/api/items` - Create item
- PUT `/api/items/:id` - Update item
- DELETE `/api/items/:id` - Delete item

### Transactions
- GET `/api/transactions` - Get all transactions
- POST `/api/transactions/in` - Create stock in
- POST `/api/transactions/out` - Create stock out
- POST `/api/transactions/adjust` - Create adjustment

### Balances
- GET `/api/balances` - Get current balances
- GET `/api/balances/:itemId` - Get balance history
- GET `/api/balances/low-stock/alert` - Get low stock items

### Physical Counts
- GET `/api/counts/current` - Get current system counts
- GET `/api/counts` - Get physical count records
- POST `/api/counts` - Create physical count
- POST `/api/counts/:id/reconcile` - Reconcile variance

### Dashboard
- GET `/api/dashboard/stats` - Get dashboard statistics

## Troubleshooting

### Cannot login
- Verify database migrations are run correctly
- Check that admin user exists in users table
- Ensure password hash is generated correctly
- Verify JWT_SECRET is set in .env

### Balance not updating
- Check that balance update trigger is created
- Verify trigger function exists in database
- Check database logs for errors

### API returns 401 Unauthorized
- Token may have expired (default 30 minutes)
- Login again to get new token
- Check JWT_SECRET matches between sessions

### Frontend not loading
- Ensure server is running on correct port
- Check browser console for errors
- Verify API endpoints are accessible

## Security Best Practices

1. Change default admin password immediately
2. Use strong JWT_SECRET in production
3. Enable HTTPS in production
4. Set appropriate CORS origins
5. Regularly backup database
6. Review audit logs periodically
7. Use environment-specific .env files
8. Never commit .env to version control

## License

ISC
