# Implementation Plan

- [x] 1. Set up project structure and configuration



  - Create root directory structure with frontend and backend folders
  - Initialize Node.js project with package.json
  - Install dependencies: express, @supabase/supabase-js, dotenv, bcrypt, jsonwebtoken, cors
  - Create .env file with Supabase credentials and configuration
  - Set up .gitignore to exclude node_modules and .env
  - Create basic server.js file with Express initialization

  - _Requirements: All requirements depend on proper project setup_



- [ ] 2. Configure Supabase database schema
  - [ ] 2.1 Create users table with authentication fields
    - Write SQL migration to create users table with id, username, full_name, password_hash, role, is_active, timestamps


    - Add CHECK constraint for role validation (Admin, Staff, Viewer)
    - Create unique index on username
    - _Requirements: 9.2, 9.3, 9.4, 9.5_
  
  - [x] 2.2 Create items table with inventory fields


    - Write SQL migration to create items table with id, item_name, unit, category, reorder_level, status, created_by, timestamps
    - Add CHECK constraint for status validation (Active, Inactive)
    - Create foreign key to users table for created_by
    - Create index on category and status for filtering
    - _Requirements: 2.2, 2.6_


  
  - [ ] 2.3 Create transactions table for stock movements
    - Write SQL migration to create transactions table with id, item_id, transaction_type, transaction_date, quantity, source_destination, adjustment_type, remarks, created_by, timestamps
    - Add CHECK constraints for transaction_type (IN, OUT, ADJUSTMENT) and adjustment_type (Over, Short, NULL)
    - Create foreign keys to items and users tables


    - Create indexes on item_id, transaction_date, and transaction_type
    - _Requirements: 3.2, 4.2, 5.2_
  
  - [ ] 2.4 Create balances table for running balance tracking
    - Write SQL migration to create balances table with id, item_id, balance_date, previous_balance, stock_in, stock_out, adjustment, current_balance, timestamps


    - Add UNIQUE constraint on (item_id, balance_date)
    - Create foreign key to items table
    - Create index on balance_date for reporting
    - _Requirements: 6.1, 6.2, 6.3, 6.4_


  
  - [ ] 2.5 Create physical_counts table for variance tracking
    - Write SQL migration to create physical_counts table with id, count_date, item_id, system_count, actual_count, variance, variance_status, is_reconciled, counted_by, timestamps

    - Add CHECK constraint for variance_status (Balanced, Over, Short)


    - Create foreign keys to items and users tables
    - Create index on count_date and is_reconciled
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_
  
  - [ ] 2.6 Create audit_logs table for accountability
    - Write SQL migration to create audit_logs table with id, user_id, action, resource_type, resource_id, details (JSONB), ip_address, created_at
    - Create foreign key to users table
    - Create indexes on user_id, resource_type, and created_at


    - _Requirements: 9.6, 9.7_
  
  - [ ] 2.7 Create month_end_snapshots table for period tracking
    - Write SQL migration to create month_end_snapshots table with id, snapshot_date, item_id, ending_balance, created_at
    - Add UNIQUE constraint on (snapshot_date, item_id)


    - Create foreign key to items table
    - _Requirements: 10.1, 10.3_

- [x] 3. Implement database triggers and functions

  - [x] 3.1 Create balance update trigger function


    - Write PostgreSQL function update_balance_on_transaction() that calculates new balance based on transaction type
    - Implement logic to insert or update balances table with computed values
    - Handle IN transactions: add quantity to current_balance
    - Handle OUT transactions: subtract quantity from current_balance
    - Handle ADJUSTMENT transactions: add or subtract based on adjustment_type


    - Create trigger that fires AFTER INSERT on transactions table
    - Write unit tests to verify balance calculations
    - _Requirements: 6.1, 6.2, 6.3, 6.5_
  
  - [x] 3.2 Create audit logging trigger function


    - Write PostgreSQL function log_audit_trail() that captures user actions
    - Implement logic to insert into audit_logs with user_id, action type, resource details
    - Create triggers on items, transactions, and users tables
    - Write tests to verify audit logs are created correctly
    - _Requirements: 9.6, 9.7_
  
  - [x] 3.3 Create month-end snapshot function

    - Write PostgreSQL function create_month_end_snapshot(snapshot_date) that copies ending balances
    - Implement logic to insert current balances into month_end_snapshots table
    - Add error handling for duplicate snapshots
    - Write tests to verify snapshot creation
    - _Requirements: 10.1, 10.5_




- [ ] 4. Build backend authentication system
  - [ ] 4.1 Create authentication middleware
    - Write middleware function to verify JWT tokens from Supabase
    - Extract user information from token and attach to request object
    - Return 401 error for invalid or missing tokens


    - Write unit tests for token validation
    - _Requirements: 9.1, 12.6_
  
  - [ ] 4.2 Create authorization middleware
    - Write middleware function to check user role against required permissions
    - Implement role hierarchy (Admin > Staff > Viewer)

    - Return 403 error for insufficient permissions
    - Write unit tests for role-based access control
    - _Requirements: 9.3, 9.4, 9.5, 9.8_
  
  - [ ] 4.3 Implement login endpoint
    - Create POST /api/auth/login route handler
    - Validate username and password from request body
    - Query users table and verify password using bcrypt

    - Generate JWT token with user info and role
    - Return token and user details on success
    - Write integration tests for login flow
    - _Requirements: 9.2_
  
  - [ ] 4.4 Implement logout and session endpoints
    - Create POST /api/auth/logout route handler
    - Create GET /api/auth/me route to return current user info

    - Implement session validation logic
    - Write integration tests for session management
    - _Requirements: 12.6_

- [ ] 5. Build item management API endpoints
  - [x] 5.1 Create validation middleware for items

    - Write validation schema for item fields (name, unit, category, reorder_level, status)

    - Implement middleware to validate request body against schema
    - Return 400 error with detailed field errors
    - Write unit tests for validation logic
    - _Requirements: 2.3, 12.1, 12.2_
  
  - [ ] 5.2 Implement GET /api/items endpoint
    - Create route handler to fetch all items from database


    - Implement query parameters for filtering (category, status, search)
    - Implement pagination (50 items per page)
    - Return items array with total count
    - Write integration tests with various filters
    - _Requirements: 2.6, 2.7_
  
  - [ ] 5.3 Implement POST /api/items endpoint
    - Create route handler to insert new item into database

    - Apply validation middleware
    - Require Staff or Admin role using authorization middleware
    - Set created_by to current user
    - Return created item with 201 status
    - Write integration tests for item creation
    - _Requirements: 2.1, 2.2, 2.3_
  
  - [ ] 5.4 Implement PUT /api/items/:id endpoint
    - Create route handler to update existing item

    - Apply validation middleware
    - Require Staff or Admin role
    - Update updated_at timestamp
    - Return updated item
    - Write integration tests for item updates
    - _Requirements: 2.1, 2.2_
  
  - [x] 5.5 Implement DELETE /api/items/:id endpoint

    - Create route handler to soft delete item (set status to Inactive)
    - Check if item has existing transactions
    - Return 400 error if transactions exist
    - Require Admin role only
    - Write integration tests for deletion validation
    - _Requirements: 2.4, 2.5_


- [x] 6. Build transaction API endpoints


  - [ ] 6.1 Create validation middleware for transactions
    - Write validation schema for transaction fields (item_id, date, quantity, source/destination)
    - Validate quantity is positive number
    - Validate date format
    - Return 400 error with field-specific messages
    - Write unit tests for validation

    - _Requirements: 3.5, 4.5, 5.5, 12.1, 12.2_
  
  - [ ] 6.2 Implement POST /api/transactions/in endpoint
    - Create route handler for stock in transactions
    - Apply validation middleware
    - Insert transaction with type 'IN'

    - Set created_by to current user
    - Trigger will automatically update balance
    - Return created transaction with updated balance
    - Write integration tests verifying balance updates
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

  


  - [ ] 6.3 Implement POST /api/transactions/out endpoint
    - Create route handler for stock out transactions
    - Apply validation middleware
    - Check if sufficient stock available
    - Display warning if quantity exceeds stock but allow with confirmation

    - Insert transaction with type 'OUT'
    - Return created transaction with updated balance
    - Write integration tests including low stock scenarios
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_
  
  - [ ] 6.4 Implement POST /api/transactions/adjust endpoint
    - Create route handler for adjustment transactions
    - Apply validation middleware
    - Validate adjustment_type is 'Over' or 'Short'

    - Insert transaction with type 'ADJUSTMENT'
    - Return created transaction with updated balance
    - Write integration tests for both adjustment types
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_
  
  - [ ] 6.5 Implement GET /api/transactions endpoint
    - Create route handler to fetch transaction history
    - Implement filters (date range, item, transaction type, user)
    - Implement pagination
    - Join with items and users tables for complete data
    - Return transactions with item names and user names
    - Write integration tests with various filters
    - _Requirements: 8.6_

- [ ] 7. Build balance and monitoring API endpoints
  - [ ] 7.1 Implement GET /api/balances endpoint
    - Create route handler to fetch current balances for all items
    - Join with items table to include item details
    - Calculate total stock value if item has price
    - Return balances array sorted by item name
    - Write integration tests
    - _Requirements: 6.4_
  
  - [ ] 7.2 Implement GET /api/balances/:itemId endpoint
    - Create route handler to fetch balance history for specific item
    - Return time series of balances with dates
    - Include transaction details for each balance change
    - Write integration tests
    - _Requirements: 6.5_
  
  - [ ] 7.3 Implement GET /api/balances/low-stock endpoint
    - Create route handler to fetch items below reorder level
    - Query items where current_balance < reorder_level
    - Return items with current balance and reorder level
    - Write integration tests
    - _Requirements: 1.2_

- [ ] 8. Build physical count and variance API endpoints
  - [ ] 8.1 Implement GET /api/counts/current endpoint
    - Create route handler to fetch all items with current system counts
    - Join items with latest balances
    - Return items ready for physical count entry
    - Write integration tests
    - _Requirements: 7.1_
  
  - [ ] 8.2 Implement POST /api/counts endpoint
    - Create route handler to record physical count
    - Accept array of items with actual counts
    - Calculate variance for each item (actual - system)
    - Determine variance_status (Balanced, Over, Short)
    - Insert records into physical_counts table
    - Return count results with variance details
    - Write integration tests for all variance scenarios
    - _Requirements: 7.2, 7.3, 7.4, 7.5, 7.6_
  
  - [ ] 8.3 Implement POST /api/counts/:id/reconcile endpoint
    - Create route handler to create adjustment from variance
    - Fetch physical count record
    - Create adjustment transaction based on variance
    - Mark physical count as reconciled
    - Return adjustment transaction
    - Write integration tests
    - _Requirements: 7.8_

- [ ] 9. Build reports API endpoints
  - [ ] 9.1 Implement POST /api/reports/stock-movement endpoint
    - Create route handler to generate stock movement report
    - Accept date range, item filter, department filter
    - Query transactions with filters
    - Group by item and transaction type
    - Calculate totals for IN, OUT, ADJUSTMENT
    - Return formatted report data
    - Write integration tests with various filters
    - _Requirements: 8.2_
  
  - [ ] 9.2 Implement POST /api/reports/monthly-ending endpoint
    - Create route handler to generate monthly ending inventory
    - Accept month and year parameters
    - Query beginning balance, total in, total out, adjustments, ending balance for each item
    - Calculate totals across all items
    - Return formatted report data
    - Write integration tests
    - _Requirements: 8.3_
  

  - [ ] 9.3 Implement POST /api/reports/variance endpoint
    - Create route handler to generate variance report
    - Accept date range parameter
    - Query physical_counts table with filters
    - Group by variance_status
    - Calculate total variances
    - Return formatted report data
    - Write integration tests
    - _Requirements: 8.4_
  

  - [ ] 9.4 Implement report export functionality
    - Create utility function to convert report data to PDF using library (pdfkit or puppeteer)
    - Create utility function to convert report data to Excel using library (exceljs)
    - Create GET /api/reports/export/:id endpoint
    - Accept format parameter (pdf or excel)
    - Generate file and return as download
    - Write integration tests for both formats
    - _Requirements: 8.5_


- [ ] 10. Build user management API endpoints (Admin only)
  - [ ] 10.1 Implement GET /api/users endpoint
    - Create route handler to fetch all users
    - Require Admin role
    - Exclude password_hash from response
    - Return users array
    - Write integration tests with role validation

    - _Requirements: 9.1_

  
  - [ ] 10.2 Implement POST /api/users endpoint
    - Create route handler to create new user
    - Require Admin role
    - Validate username, password, full_name, role
    - Hash password using bcrypt

    - Insert user into database
    - Return created user (without password)
    - Write integration tests
    - _Requirements: 9.2_
  
  - [ ] 10.3 Implement PUT /api/users/:id endpoint
    - Create route handler to update user
    - Require Admin role
    - Allow updating full_name, role, is_active

    - Hash new password if provided
    - Return updated user
    - Write integration tests
    - _Requirements: 9.2_
  

  - [x] 10.4 Implement GET /api/audit-logs endpoint

    - Create route handler to fetch audit logs
    - Require Admin role
    - Implement filters (user, date range, action, resource type)
    - Implement pagination
    - Join with users table for user names
    - Return audit logs array
    - Write integration tests

    - _Requirements: 9.7_

- [ ] 11. Build dashboard API endpoint
  - Create GET /api/dashboard/stats endpoint
  - Calculate total number of items
  - Calculate total stock in for current month
  - Calculate total stock out for current month

  - Query top 5 most used items (highest stock out)

  - Query low stock items count
  - Return dashboard statistics object
  - Write integration tests
  - _Requirements: 1.1, 1.2, 1.3_

- [ ] 12. Implement error handling and logging
  - Create centralized error handler middleware

  - Handle different error types (validation, auth, database, server)
  - Return appropriate HTTP status codes and error messages
  - Log errors to console with stack traces
  - Implement request logging middleware
  - Write tests for error scenarios
  - _Requirements: 12.3, 12.4, 12.5_

- [x] 13. Create frontend project structure

  - Create frontend folder with index.html as entry point
  - Create css folder with styles.css for global styles
  - Create js folder with modular JavaScript files
  - Create components folder for reusable UI components
  - Create utils folder for helper functions
  - Set up client-side routing structure

  - _Requirements: 11.1, 11.5_

- [ ] 14. Implement frontend authentication UI
  - [ ] 14.1 Create login page HTML and CSS
    - Build login form with username and password fields
    - Style with white background and blue buttons
    - Add form validation styling
    - Create responsive layout
    - _Requirements: 11.1, 11.2, 11.4_

  
  - [ ] 14.2 Create authentication JavaScript module
    - Write function to handle login form submission
    - Make POST request to /api/auth/login
    - Store JWT token in localStorage
    - Redirect to dashboard on success
    - Display error messages on failure

    - Write function to check if user is authenticated

    - Write function to logout and clear token
    - _Requirements: 9.2, 12.6_
  
  - [ ] 14.3 Create auth guard for protected routes
    - Write function to verify token exists before loading pages
    - Redirect to login if not authenticated

    - Attach token to all API requests
    - Handle 401 responses by redirecting to login
    - _Requirements: 12.6_

- [ ] 15. Build dashboard UI
  - [ ] 15.1 Create dashboard HTML structure
    - Build stats cards for total items, monthly in/out
    - Create low stock alerts section
    - Create top items section

    - Style with white background and blue accents
    - Make responsive for mobile/tablet/desktop
    - _Requirements: 11.1, 11.2, 11.4, 11.8_
  
  - [ ] 15.2 Create dashboard JavaScript module
    - Write function to fetch dashboard stats from API
    - Write function to render stats cards with data
    - Write function to render low stock alerts list
    - Write function to render top items list

    - Implement auto-refresh every 30 seconds
    - Handle loading states and errors
    - _Requirements: 1.1, 1.2, 1.3, 1.5_

- [ ] 16. Build item management UI
  - [ ] 16.1 Create item list view HTML and CSS
    - Build table to display items with columns (name, unit, category, reorder level, status)

    - Add search input and category filter dropdown
    - Add "Add New Item" button
    - Style table with clean layout and hover effects
    - Make responsive with horizontal scroll on mobile
    - _Requirements: 11.1, 11.2, 11.4, 11.6, 11.8_
  
  - [ ] 16.2 Create item list JavaScript module
    - Write function to fetch items from API
    - Write function to render items table
    - Implement search functionality with debouncing
    - Implement category filter
    - Add click handlers for edit and delete buttons
    - Handle pagination if needed
    - _Requirements: 2.6, 2.7_
  
  - [ ] 16.3 Create item form modal HTML and CSS
    - Build modal with form fields (name, unit, category, reorder level, status)
    - Style form inputs with validation states
    - Add save and cancel buttons
    - Implement smooth modal open/close animations
    - _Requirements: 11.1, 11.2, 11.3, 11.4_
  
  - [ ] 16.4 Create item form JavaScript module
    - Write function to open modal for add/edit
    - Write function to populate form for editing
    - Implement client-side validation
    - Write function to submit form to API (POST or PUT)
    - Display success message on save
    - Refresh item list after save
    - Handle validation errors from API
    - _Requirements: 2.1, 2.2, 2.3, 12.1, 12.2_
  
  - [ ] 16.5 Create delete confirmation modal
    - Build confirmation modal with warning message
    - Add confirm and cancel buttons
    - Write function to handle delete confirmation
    - Make DELETE request to API
    - Display error if item has transactions
    - Refresh list on successful deletion
    - _Requirements: 2.4, 2.5_

- [ ] 17. Build stock transaction UI
  - [ ] 17.1 Create transaction tabs HTML and CSS
    - Build tab navigation for Stock In, Stock Out, Adjustments
    - Style tabs with blue active state
    - Create tab content areas
    - Implement smooth tab switching
    - _Requirements: 11.1, 11.2, 11.4_
  
  - [ ] 17.2 Create stock in form
    - Build form with fields (date, item dropdown, quantity, supplier, remarks)
    - Add current stock display when item selected
    - Style form with validation states
    - Write JavaScript to handle form submission
    - Make POST request to /api/transactions/in
    - Display success message and reset form
    - Handle errors and display messages
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_
  
  - [ ] 17.3 Create stock out form
    - Build form with fields (date, item dropdown, quantity, department, remarks)
    - Add current stock display when item selected
    - Show warning if quantity exceeds stock
    - Write JavaScript to handle form submission
    - Make POST request to /api/transactions/out
    - Display success message and reset form
    - Handle low stock warnings
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_
  
  - [ ] 17.4 Create adjustment form
    - Build form with fields (date, item dropdown, adjustment type, quantity, remarks)
    - Add radio buttons for Over/Short
    - Write JavaScript to handle form submission
    - Make POST request to /api/transactions/adjust
    - Display success message and reset form
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

  
  - [ ] 17.5 Create transaction history view
    - Build table to display transaction history
    - Add filters for date range, item, transaction type
    - Implement pagination
    - Write JavaScript to fetch and render transactions
    - Color code transaction types (green for IN, red for OUT, yellow for ADJUST)
    - _Requirements: 8.6_

- [ ] 18. Build physical count UI
  - [ ] 18.1 Create physical count form HTML and CSS
    - Build table with columns (item name, unit, system count, actual count input, variance)
    - Style variance column with color coding (green/yellow/red)
    - Add "Calculate Variance" and "Save Count" buttons
    - Make responsive

    - _Requirements: 11.1, 11.2, 11.4, 11.6, 11.8_
  
  - [ ] 18.2 Create physical count JavaScript module
    - Write function to fetch items with current system counts
    - Write function to render count table
    - Implement actual count input handlers
    - Write function to calculate variance on input
    - Update variance display with color coding (✅ Balanced, ⚠️ Over, ❌ Short)
    - Write function to submit counts to API
    - Display variance summary
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7_
  
  - [ ] 18.3 Create reconciliation interface
    - Add "Reconcile" button for items with variance
    - Create confirmation modal for reconciliation
    - Write function to create adjustment from variance
    - Make POST request to /api/counts/:id/reconcile
    - Update UI to show reconciled status

    - _Requirements: 7.8_


- [ ] 19. Build reports UI
  - [ ] 19.1 Create reports page HTML and CSS
    - Build report type selector (Stock Movement, Monthly Ending, Variance)
    - Create filter form (date range, item, department)
    - Add "Generate Report" button
    - Create report display area
    - Add export buttons (PDF, Excel)
    - Style with clean layout
    - _Requirements: 11.1, 11.2, 11.4_
  
  - [x] 19.2 Create reports JavaScript module

    - Write function to handle report type selection
    - Write function to collect filter parameters
    - Write function to generate report via API
    - Write function to render report data in table format
    - Implement export functionality (download PDF/Excel)
    - Handle loading states during generation
    - Display error messages if generation fails


    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [ ] 20. Build user management UI (Admin only)
  - [ ] 20.1 Create user management page HTML and CSS
    - Build table to display users (username, full name, role, status)
    - Add "Add New User" button
    - Add edit and deactivate buttons for each user
    - Style with role badges (different colors for Admin/Staff/Viewer)


    - _Requirements: 11.1, 11.2, 11.4, 11.6_
  
  - [ ] 20.2 Create user management JavaScript module
    - Write function to fetch users from API
    - Write function to render users table
    - Check user role and hide page if not Admin
    - Implement add/edit user modal
    - Write function to submit user form
    - Implement deactivate user functionality
    - _Requirements: 9.1, 9.2, 9.8_
  
  - [ ] 20.3 Create audit log viewer
    - Build table to display audit logs
    - Add filters for user, date range, action type
    - Write function to fetch and render logs
    - Implement pagination
    - _Requirements: 9.7_

- [ ] 21. Implement navigation and routing
  - Create navigation bar with menu items (Dashboard, Items, Transactions, Physical Count, Reports, Users)
  - Style navigation with white background and blue active state
  - Implement client-side routing to switch between pages
  - Show/hide menu items based on user role
  - Add logout button
  - Make navigation responsive with hamburger menu on mobile
  - _Requirements: 11.1, 11.2, 11.5_

- [ ] 22. Create reusable UI components
  - [ ] 22.1 Create modal component
    - Write reusable modal HTML template
    - Write JavaScript class for modal functionality (open, close, content)
    - Add smooth animations
    - _Requirements: 11.4_
  
  - [ ] 22.2 Create toast notification component
    - Write toast notification HTML template
    - Write JavaScript class for showing success/error/warning messages
    - Implement auto-dismiss after 3 seconds
    - Add slide-in animation
    - _Requirements: 11.7_
  
  - [ ] 22.3 Create loading spinner component
    - Write loading spinner HTML and CSS
    - Write JavaScript function to show/hide spinner
    - Use during API calls
    - _Requirements: 11.4_
  
  - [ ] 22.4 Create confirmation dialog component
    - Write confirmation dialog HTML template
    - Write JavaScript class for showing confirmations
    - Return promise that resolves on confirm/cancel
    - _Requirements: 11.4_

- [ ] 23. Implement frontend validation utilities
  - Write validation functions for common fields (required, number, date, email)
  - Write function to display validation errors on forms
  - Write function to clear validation errors
  - Implement real-time validation on input blur
  - _Requirements: 12.1, 12.2_

- [ ] 24. Implement API client utility
  - Write API client class with methods for GET, POST, PUT, DELETE
  - Automatically attach JWT token to requests
  - Handle 401 responses by redirecting to login
  - Handle network errors with user-friendly messages
  - Implement request/response interceptors
  - _Requirements: 12.3, 12.5_

- [ ] 25. Implement frontend error handling
  - Write global error handler for uncaught errors
  - Display user-friendly error messages using toast notifications
  - Log errors to console for debugging
  - Handle network connectivity issues
  - Implement retry logic for failed requests
  - _Requirements: 12.3, 12.4, 12.5_

- [ ] 26. Add responsive design and mobile optimization
  - Test all pages on mobile, tablet, and desktop screen sizes
  - Adjust layouts for smaller screens
  - Implement hamburger menu for mobile navigation
  - Make tables horizontally scrollable on mobile
  - Ensure touch-friendly button sizes
  - Test on different browsers (Chrome, Firefox, Safari, Edge)
  - _Requirements: 11.8_

- [ ] 27. Implement month-end processing
  - Create admin page for month-end operations
  - Add button to create month-end snapshot
  - Write JavaScript to call snapshot API
  - Display confirmation before creating snapshot
  - Show success message with snapshot details
  - Prevent duplicate snapshots for same month
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

- [ ] 28. Add data seeding for development
  - Create seed script to populate database with sample data
  - Add sample users (admin, staff, viewer)
  - Add sample items across different categories
  - Add sample transactions for testing
  - Add sample physical counts with variances
  - Document how to run seed script
  - _Requirements: All requirements benefit from test data_

- [ ] 29. Write API documentation
  - Document all API endpoints with request/response examples
  - Include authentication requirements
  - Document error responses
  - Create Postman collection or OpenAPI spec
  - _Requirements: All API-related requirements_

- [ ] 30. Perform integration testing
  - Test complete user workflows end-to-end
  - Test login → dashboard → create item → stock in → view balance
  - Test stock out with low stock warning
  - Test physical count → variance → reconciliation
  - Test report generation and export
  - Test user management and role-based access
  - Test month-end snapshot creation
  - Verify all calculations are correct
  - _Requirements: All requirements_

- [ ] 31. Optimize performance
  - Add database indexes for frequently queried columns
  - Implement caching for dashboard statistics
  - Optimize SQL queries to reduce joins
  - Minify CSS and JavaScript for production
  - Test with large datasets (1000+ items, 10000+ transactions)
  - Measure and optimize page load times
  - _Requirements: All requirements benefit from performance optimization_

- [ ] 32. Deploy application
  - Set up production Supabase project
  - Configure environment variables for production
  - Deploy backend to hosting platform (Heroku, DigitalOcean, AWS)
  - Deploy frontend to static hosting or same server
  - Configure SSL certificate for HTTPS
  - Test production deployment
  - Create backup and restore procedures
  - _Requirements: All requirements_
