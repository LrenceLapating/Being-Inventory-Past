# Design Document

## Overview

The Being Suites Inventory Management System is a full-stack web application built with a modern, lightweight architecture. The system uses a three-tier architecture: a frontend layer (HTML/CSS/JavaScript), a backend API layer (Node.js with Express.js), and a database layer (Supabase PostgreSQL). The design emphasizes simplicity, real-time data synchronization, and a clean user interface with white backgrounds and blue accents.

The system will be deployed as a single-page application (SPA) with client-side routing, communicating with the backend via RESTful APIs. Supabase provides both the PostgreSQL database and real-time subscriptions for live updates across the dashboard.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Client Browser                        │
│  ┌────────────────────────────────────────────────────────┐ │
│  │         Frontend (HTML/CSS/JavaScript)                 │ │
│  │  - Dashboard UI                                        │ │
│  │  - Item Management UI                                  │ │
│  │  - Transaction Forms                                   │ │
│  │  - Reports UI                                          │ │
│  │  - Client-side Routing                                 │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTPS/REST API
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backend Server (Node.js)                  │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              Express.js API Layer                      │ │
│  │  - Authentication Middleware                           │ │
│  │  - Route Handlers                                      │ │
│  │  - Business Logic                                      │ │
│  │  - Validation Layer                                    │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ Supabase Client SDK
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Supabase (Database Layer)                 │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              PostgreSQL Database                       │ │
│  │  - Tables & Relationships                              │ │
│  │  - Stored Procedures                                   │ │
│  │  - Triggers for Balance Updates                        │ │
│  │  - Row Level Security                                  │ │
│  └────────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              Supabase Auth                             │ │
│  │  - User Authentication                                 │ │
│  │  - Session Management                                  │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack Justification

**Frontend: HTML/CSS/JavaScript (Vanilla)**
- Lightweight and fast with no framework overhead
- Direct DOM manipulation for simple UI updates
- Easy to maintain and deploy
- Sufficient for the application's complexity level

**Backend: Node.js with Express.js**
- JavaScript consistency across frontend and backend
- Express provides simple, flexible routing
- Large ecosystem of middleware for validation, authentication, etc.
- Excellent performance for I/O-bound operations like database queries

**Database: Supabase (PostgreSQL)**
- Managed PostgreSQL with built-in authentication
- Real-time subscriptions for live dashboard updates
- RESTful API auto-generated from database schema
- Row-level security for access control
- Built-in user management

## Components and Interfaces

### Frontend Components

#### 1. Authentication Module
- **Login Page**: User authentication form
- **Session Manager**: Handles token storage and validation
- **Auth Guard**: Protects routes based on user roles

#### 2. Dashboard Module
- **Stats Cards**: Display total items, monthly in/out, stock value
- **Low Stock Alerts**: List items below reorder level
- **Top Items Chart**: Visual representation of most-used items
- **Real-time Updates**: WebSocket connection for live data

#### 3. Item Management Module
- **Item List View**: Searchable/filterable table of all items
- **Item Form**: Add/edit item with validation
- **Delete Confirmation Modal**: Prevents accidental deletions

#### 4. Transaction Module
- **Stock In Form**: Record incoming deliveries
- **Stock Out Form**: Record item issuance
- **Adjustment Form**: Record over/short corrections
- **Transaction History**: View past transactions with filters

#### 5. Physical Count Module
- **Count Entry Form**: Input actual quantities
- **Variance Display**: Show system vs actual with color coding
- **Reconciliation Action**: Create adjustment from variance

#### 6. Reports Module
- **Report Generator**: Select report type and filters
- **Report Viewer**: Display generated reports
- **Export Handler**: Generate PDF/Excel downloads

#### 7. User Management Module (Admin Only)
- **User List**: Display all users with roles
- **User Form**: Create/edit users
- **Audit Log Viewer**: Display user actions

### Backend API Endpoints

#### Authentication Endpoints
```
POST   /api/auth/login          - User login
POST   /api/auth/logout         - User logout
GET    /api/auth/me             - Get current user info
```

#### Item Endpoints
```
GET    /api/items               - Get all items (with filters)
GET    /api/items/:id           - Get single item
POST   /api/items               - Create new item
PUT    /api/items/:id           - Update item
DELETE /api/items/:id           - Delete item (soft delete)
```

#### Transaction Endpoints
```
GET    /api/transactions        - Get all transactions (with filters)
GET    /api/transactions/:id    - Get single transaction
POST   /api/transactions/in     - Create stock in transaction
POST   /api/transactions/out    - Create stock out transaction
POST   /api/transactions/adjust - Create adjustment transaction
```

#### Balance Endpoints
```
GET    /api/balances            - Get current balances for all items
GET    /api/balances/:itemId    - Get balance history for item
GET    /api/balances/low-stock  - Get items below reorder level
```

#### Physical Count Endpoints
```
GET    /api/counts              - Get all physical counts
POST   /api/counts              - Create new physical count
GET    /api/counts/:id/variance - Get variance for specific count
POST   /api/counts/:id/reconcile - Create adjustment from variance
```

#### Report Endpoints
```
POST   /api/reports/stock-movement    - Generate stock movement report
POST   /api/reports/monthly-ending    - Generate monthly ending inventory
POST   /api/reports/variance          - Generate variance report
GET    /api/reports/export/:id        - Export report as PDF/Excel
```

#### User Management Endpoints
```
GET    /api/users               - Get all users (Admin only)
POST   /api/users               - Create user (Admin only)
PUT    /api/users/:id           - Update user (Admin only)
DELETE /api/users/:id           - Deactivate user (Admin only)
GET    /api/audit-logs          - Get audit logs (Admin only)
```

### Middleware Components

#### 1. Authentication Middleware
- Validates JWT tokens from Supabase
- Attaches user info to request object
- Returns 401 for invalid/missing tokens

#### 2. Authorization Middleware
- Checks user role against required permissions
- Returns 403 for insufficient permissions

#### 3. Validation Middleware
- Validates request body against schemas
- Returns 400 with detailed error messages

#### 4. Error Handler Middleware
- Catches all errors
- Logs errors for debugging
- Returns user-friendly error responses

#### 5. Audit Logger Middleware
- Logs all state-changing operations
- Records user, timestamp, action, and affected resources

## Data Models

### Database Schema

#### users table
```sql
users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username VARCHAR(50) UNIQUE NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('Admin', 'Staff', 'Viewer')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
)
```

#### items table
```sql
items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  item_name VARCHAR(100) NOT NULL,
  unit VARCHAR(20) NOT NULL,
  category VARCHAR(50) NOT NULL,
  reorder_level DECIMAL(10,2) NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
)
```

#### transactions table
```sql
transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  item_id UUID NOT NULL REFERENCES items(id),
  transaction_type VARCHAR(20) NOT NULL CHECK (transaction_type IN ('IN', 'OUT', 'ADJUSTMENT')),
  transaction_date DATE NOT NULL,
  quantity DECIMAL(10,2) NOT NULL,
  source_destination VARCHAR(100),  -- Supplier for IN, Department for OUT
  adjustment_type VARCHAR(10) CHECK (adjustment_type IN ('Over', 'Short', NULL)),
  remarks TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
)
```

#### balances table
```sql
balances (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  item_id UUID NOT NULL REFERENCES items(id),
  balance_date DATE NOT NULL,
  previous_balance DECIMAL(10,2) NOT NULL DEFAULT 0,
  stock_in DECIMAL(10,2) NOT NULL DEFAULT 0,
  stock_out DECIMAL(10,2) NOT NULL DEFAULT 0,
  adjustment DECIMAL(10,2) NOT NULL DEFAULT 0,
  current_balance DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(item_id, balance_date)
)
```

#### physical_counts table
```sql
physical_counts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  count_date DATE NOT NULL,
  item_id UUID NOT NULL REFERENCES items(id),
  system_count DECIMAL(10,2) NOT NULL,
  actual_count DECIMAL(10,2) NOT NULL,
  variance DECIMAL(10,2) NOT NULL,
  variance_status VARCHAR(20) NOT NULL CHECK (variance_status IN ('Balanced', 'Over', 'Short')),
  is_reconciled BOOLEAN DEFAULT false,
  counted_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
)
```

#### audit_logs table
```sql
audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  action VARCHAR(50) NOT NULL,
  resource_type VARCHAR(50) NOT NULL,
  resource_id UUID,
  details JSONB,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT NOW()
)
```

#### month_end_snapshots table
```sql
month_end_snapshots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  snapshot_date DATE NOT NULL,
  item_id UUID NOT NULL REFERENCES items(id),
  ending_balance DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(snapshot_date, item_id)
)
```

### Database Triggers and Functions

#### 1. Update Balance Trigger
```sql
-- Automatically update balances table when transaction is inserted
CREATE OR REPLACE FUNCTION update_balance_on_transaction()
RETURNS TRIGGER AS $$
BEGIN
  -- Logic to update current balance based on transaction type
  -- Insert or update balances table
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER transaction_balance_update
AFTER INSERT ON transactions
FOR EACH ROW
EXECUTE FUNCTION update_balance_on_transaction();
```

#### 2. Audit Log Trigger
```sql
-- Automatically log changes to critical tables
CREATE OR REPLACE FUNCTION log_audit_trail()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_logs (user_id, action, resource_type, resource_id, details)
  VALUES (current_user_id(), TG_OP, TG_TABLE_NAME, NEW.id, row_to_json(NEW));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

#### 3. Month-End Snapshot Function
```sql
-- Create snapshot of all ending balances
CREATE OR REPLACE FUNCTION create_month_end_snapshot(snapshot_date DATE)
RETURNS void AS $$
BEGIN
  INSERT INTO month_end_snapshots (snapshot_date, item_id, ending_balance)
  SELECT snapshot_date, item_id, current_balance
  FROM balances
  WHERE balance_date = snapshot_date;
END;
$$ LANGUAGE plpgsql;
```

### Data Relationships

```
users (1) ──────────── (many) transactions
users (1) ──────────── (many) items (created_by)
users (1) ──────────── (many) physical_counts
users (1) ──────────── (many) audit_logs

items (1) ──────────── (many) transactions
items (1) ──────────── (many) balances
items (1) ──────────── (many) physical_counts
items (1) ──────────── (many) month_end_snapshots
```

## Error Handling

### Frontend Error Handling

#### 1. Network Errors
- Display toast notification: "Connection error. Please check your internet."
- Retry button for failed requests
- Queue operations for retry when connection restored

#### 2. Validation Errors
- Inline field validation with red borders
- Error messages below each invalid field
- Prevent form submission until all fields valid

#### 3. Authorization Errors
- Redirect to login page on 401
- Display "Access Denied" message on 403
- Log user out on session expiration

#### 4. Server Errors
- Display generic error message: "Something went wrong. Please try again."
- Log detailed error to console for debugging
- Provide "Report Issue" button for critical errors

### Backend Error Handling

#### 1. Validation Errors (400)
```javascript
{
  "error": "Validation Error",
  "details": [
    { "field": "quantity", "message": "Must be a positive number" }
  ]
}
```

#### 2. Authentication Errors (401)
```javascript
{
  "error": "Unauthorized",
  "message": "Invalid or expired token"
}
```

#### 3. Authorization Errors (403)
```javascript
{
  "error": "Forbidden",
  "message": "Insufficient permissions for this action"
}
```

#### 4. Not Found Errors (404)
```javascript
{
  "error": "Not Found",
  "message": "Item with ID xyz not found"
}
```

#### 5. Server Errors (500)
```javascript
{
  "error": "Internal Server Error",
  "message": "An unexpected error occurred",
  "requestId": "abc123"  // For support tracking
}
```

### Database Error Handling

#### 1. Constraint Violations
- Catch unique constraint violations
- Return user-friendly message: "Item name already exists"

#### 2. Foreign Key Violations
- Prevent deletion of items with transactions
- Return message: "Cannot delete item with existing transactions"

#### 3. Transaction Rollbacks
- Wrap multi-step operations in database transactions
- Rollback on any failure to maintain data consistency

## Testing Strategy

### Unit Testing

#### Backend Unit Tests
- Test each API endpoint independently
- Mock database calls using test fixtures
- Validate request/response formats
- Test error handling paths
- Tools: Jest, Supertest

#### Frontend Unit Tests
- Test utility functions (calculations, formatting)
- Test validation logic
- Test data transformation functions
- Tools: Jest

### Integration Testing

#### API Integration Tests
- Test complete request/response cycles
- Use test database with seed data
- Verify database state changes
- Test authentication and authorization flows
- Tools: Jest, Supertest, Test Supabase instance

#### Frontend Integration Tests
- Test user workflows (login, create transaction, etc.)
- Test form submissions and validations
- Test navigation between pages
- Tools: Playwright or Cypress

### End-to-End Testing

#### Critical User Flows
1. User login → View dashboard → Check low stock alerts
2. Create item → Record stock in → Verify balance update
3. Record stock out → Verify balance deduction → Check transaction history
4. Perform physical count → View variance → Create adjustment
5. Generate monthly report → Export to PDF

#### Testing Tools
- Playwright for browser automation
- Test data factories for consistent test scenarios

### Manual Testing Checklist

#### UI/UX Testing
- [ ] Verify white background and blue buttons across all pages
- [ ] Test responsive design on different screen sizes
- [ ] Verify smooth transitions and hover effects
- [ ] Check accessibility (keyboard navigation, screen readers)

#### Functional Testing
- [ ] Test all CRUD operations for each module
- [ ] Verify calculations (running balance, variance)
- [ ] Test role-based access control
- [ ] Verify report generation and exports

#### Performance Testing
- [ ] Test with large datasets (1000+ items, 10000+ transactions)
- [ ] Verify dashboard loads within 2 seconds
- [ ] Test concurrent user access

## Security Considerations

### Authentication & Authorization
- Use Supabase Auth with JWT tokens
- Implement role-based access control (RBAC)
- Store passwords using bcrypt hashing
- Implement session timeout (30 minutes of inactivity)
- Use HTTPS for all communications

### Data Protection
- Implement Row Level Security (RLS) in Supabase
- Sanitize all user inputs to prevent SQL injection
- Validate and escape data before rendering to prevent XSS
- Use parameterized queries for all database operations

### Audit Trail
- Log all state-changing operations
- Record user, timestamp, action, and affected resources
- Maintain immutable audit logs (no updates or deletes)

### API Security
- Rate limiting to prevent abuse (100 requests per minute per user)
- CORS configuration to allow only trusted origins
- Input validation on all endpoints
- Error messages that don't expose system internals

## Deployment Architecture

### Development Environment
- Local Node.js server on port 3000
- Supabase development project
- Environment variables in .env file

### Production Environment
- Node.js server deployed on cloud platform (Heroku, DigitalOcean, or AWS)
- Supabase production project with backups
- Environment variables configured in hosting platform
- SSL certificate for HTTPS
- CDN for static assets (optional)

### Environment Variables
```
# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key

# Server Configuration
PORT=3000
NODE_ENV=production

# JWT Configuration
JWT_SECRET=your-secret-key
JWT_EXPIRY=30m

# CORS Configuration
ALLOWED_ORIGINS=https://yourdomain.com
```

## Performance Optimization

### Frontend Optimization
- Lazy load modules not needed on initial page load
- Debounce search inputs to reduce API calls
- Cache frequently accessed data (items list) in localStorage
- Minimize DOM manipulations by batching updates
- Compress and minify JavaScript/CSS for production

### Backend Optimization
- Implement database connection pooling
- Add indexes on frequently queried columns (item_id, transaction_date, user_id)
- Use pagination for large result sets (50 items per page)
- Cache dashboard statistics (refresh every 5 minutes)
- Implement query optimization for complex reports

### Database Optimization
- Create composite indexes for common query patterns
- Use materialized views for complex aggregations
- Implement database query caching
- Regular VACUUM and ANALYZE operations
- Archive old transactions to separate table (older than 2 years)

## UI/UX Design Specifications

### Color Palette
- **Primary Background**: #FFFFFF (White)
- **Primary Accent**: #2563EB (Blue)
- **Secondary Accent**: #3B82F6 (Light Blue)
- **Success**: #10B981 (Green)
- **Warning**: #F59E0B (Yellow/Orange)
- **Error**: #EF4444 (Red)
- **Text Primary**: #1F2937 (Dark Gray)
- **Text Secondary**: #6B7280 (Medium Gray)
- **Border**: #E5E7EB (Light Gray)

### Typography
- **Font Family**: 'Inter', 'Segoe UI', system-ui, sans-serif
- **Headings**: 600 weight, sizes 24px (h1), 20px (h2), 18px (h3)
- **Body Text**: 400 weight, 14px
- **Small Text**: 400 weight, 12px

### Component Styles

#### Buttons
```css
Primary Button:
- Background: #2563EB
- Text: #FFFFFF
- Padding: 10px 20px
- Border-radius: 6px
- Hover: #1D4ED8
- Transition: all 0.2s ease

Secondary Button:
- Background: #FFFFFF
- Text: #2563EB
- Border: 1px solid #2563EB
- Padding: 10px 20px
- Border-radius: 6px
- Hover: #EFF6FF background
```

#### Forms
```css
Input Fields:
- Border: 1px solid #E5E7EB
- Border-radius: 6px
- Padding: 10px 12px
- Focus: #2563EB border, box-shadow
- Error: #EF4444 border

Labels:
- Font-weight: 500
- Color: #374151
- Margin-bottom: 6px
```

#### Cards
```css
- Background: #FFFFFF
- Border: 1px solid #E5E7EB
- Border-radius: 8px
- Padding: 20px
- Box-shadow: 0 1px 3px rgba(0,0,0,0.1)
```

#### Tables
```css
- Header: #F9FAFB background
- Borders: #E5E7EB
- Row hover: #F9FAFB
- Alternating rows: optional subtle stripe
```

### Layout Structure
- **Navigation**: Fixed top bar with logo and menu items
- **Sidebar**: Optional collapsible sidebar for main navigation
- **Content Area**: Max-width 1400px, centered, padding 24px
- **Responsive Breakpoints**: 
  - Mobile: < 640px
  - Tablet: 640px - 1024px
  - Desktop: > 1024px

### Animations
- Button hover: 0.2s ease
- Page transitions: 0.3s ease
- Modal open/close: 0.2s ease
- Toast notifications: slide-in from top, 0.3s ease

## Future Enhancements (Out of Scope for Initial Release)

1. **Barcode Scanning**: Integration with barcode scanners for faster data entry
2. **Mobile App**: Native iOS/Android apps for on-the-go access
3. **Advanced Analytics**: Predictive analytics for stock forecasting
4. **Multi-location Support**: Separate inventory tracking for multiple warehouses
5. **Supplier Management**: Track supplier information and purchase orders
6. **Email Notifications**: Automated alerts for low stock and variances
7. **API Integration**: Connect with accounting software or ERP systems
8. **Batch Operations**: Bulk import/export of items and transactions
