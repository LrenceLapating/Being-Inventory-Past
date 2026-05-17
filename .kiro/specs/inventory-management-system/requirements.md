# Requirements Document

## Introduction

The Being Suites Inventory Management System is a web-based platform designed to replace manual Excel-based stock tracking with an automated, real-time inventory monitoring solution. The system will serve stockroom staff and management by providing accurate stock tracking, automated calculations, variance detection, and comprehensive reporting capabilities. The system features a clean white background with blue accents for buttons and interactive elements, ensuring a smooth and unique user experience.

The primary goal is to eliminate manual computation errors, centralize inventory data, ensure accountability through user tracking, and provide instant access to stock levels and reports across multiple locations or departments.

## Requirements

### Requirement 1: Dashboard Overview

**User Story:** As a stockroom manager, I want to view a real-time dashboard of inventory status, so that I can quickly assess stock levels and identify issues without checking individual records.

#### Acceptance Criteria

1. WHEN the user accesses the dashboard THEN the system SHALL display the current total stock count for all items
2. WHEN stock levels fall below the defined reorder level THEN the system SHALL display low-stock alerts with item names and current quantities
3. WHEN the dashboard loads THEN the system SHALL display quick statistics including total number of items, total stock in for the current month, total stock out for the current month, and the top 5 most used items
4. WHEN the user views the dashboard THEN the system SHALL use a white background with blue buttons and interactive elements
5. WHEN data is updated in the system THEN the dashboard SHALL refresh automatically to show real-time information

### Requirement 2: Item Management

**User Story:** As a stockroom staff member, I want to manage item records in a central database, so that I can maintain accurate information about all inventory items.

#### Acceptance Criteria

1. WHEN the user accesses item management THEN the system SHALL provide options to add, edit, and delete item records
2. WHEN creating or editing an item THEN the system SHALL require the following fields: Item Name, Unit (pcs, ml, kg, etc.), Category (Drinks, Breakfast, Supplies, etc.), Reorder Level, and Status (Active/Inactive)
3. WHEN the user saves an item THEN the system SHALL validate that all required fields are completed
4. WHEN the user attempts to delete an item THEN the system SHALL prompt for confirmation before deletion
5. WHEN an item has existing transaction history THEN the system SHALL prevent deletion and display a warning message
6. WHEN viewing items THEN the system SHALL display all items in a searchable and filterable list
7. WHEN the user filters by category or status THEN the system SHALL display only matching items

### Requirement 3: Stock In Transactions

**User Story:** As a stockroom staff member, I want to record incoming stock deliveries, so that the system automatically updates inventory balances.

#### Acceptance Criteria

1. WHEN the user accesses Stock In THEN the system SHALL provide a form to record new deliveries or returns
2. WHEN recording a Stock In transaction THEN the system SHALL require the following fields: Date, Item, Quantity, Supplier/Source, and Remarks
3. WHEN the user submits a Stock In transaction THEN the system SHALL automatically add the quantity to the item's running balance
4. WHEN a Stock In transaction is saved THEN the system SHALL record the transaction with a timestamp and the user who performed it
5. WHEN the quantity field is entered THEN the system SHALL validate that it is a positive number
6. WHEN the user selects an item THEN the system SHALL display the current stock level for reference

### Requirement 4: Stock Out Transactions

**User Story:** As a stockroom staff member, I want to record stock issuance to cafés or departments, so that the system automatically deducts quantities from inventory.

#### Acceptance Criteria

1. WHEN the user accesses Stock Out THEN the system SHALL provide a form to record item issuance
2. WHEN recording a Stock Out transaction THEN the system SHALL require the following fields: Date, Item, Quantity, Recipient/Department, and Remarks
3. WHEN the user submits a Stock Out transaction THEN the system SHALL automatically deduct the quantity from the item's running balance
4. WHEN a Stock Out transaction is saved THEN the system SHALL record the transaction with a timestamp and the user who performed it
5. WHEN the quantity exceeds available stock THEN the system SHALL display a warning but allow the transaction to proceed with confirmation
6. WHEN the user selects an item THEN the system SHALL display the current stock level for reference

### Requirement 5: Stock Adjustments

**User Story:** As a stockroom staff member, I want to record stock adjustments for reconciliation, so that I can correct discrepancies found during physical counts.

#### Acceptance Criteria

1. WHEN the user accesses Stock Adjustment THEN the system SHALL provide a form to record over/short corrections
2. WHEN recording an adjustment THEN the system SHALL require the following fields: Date, Item, Adjustment Type (Over/Short), Quantity, and Remarks
3. WHEN the adjustment type is "Over" THEN the system SHALL add the quantity to the running balance
4. WHEN the adjustment type is "Short" THEN the system SHALL deduct the quantity from the running balance
5. WHEN an adjustment is saved THEN the system SHALL record the transaction with a timestamp and the user who performed it
6. WHEN viewing adjustments THEN the system SHALL clearly distinguish them from regular Stock In/Out transactions

### Requirement 6: Running Balance Computation

**User Story:** As a stockroom manager, I want the system to automatically calculate running balances, so that I always have accurate real-time stock levels without manual computation.

#### Acceptance Criteria

1. WHEN a Stock In transaction is recorded THEN the system SHALL compute the new balance as: Previous Balance + Stock In Quantity
2. WHEN a Stock Out transaction is recorded THEN the system SHALL compute the new balance as: Previous Balance - Stock Out Quantity
3. WHEN a Stock Adjustment is recorded THEN the system SHALL compute the new balance as: Previous Balance ± Adjustment Quantity
4. WHEN viewing an item's details THEN the system SHALL display the current running balance
5. WHEN multiple transactions occur THEN the system SHALL maintain transaction order and compute balances sequentially
6. WHEN the system computes a balance THEN the result SHALL be stored and displayed with appropriate decimal precision based on the item's unit type

### Requirement 7: Physical Count and Variance Detection

**User Story:** As a stockroom staff member, I want to enter actual physical counts and see variance calculations, so that I can identify and investigate discrepancies between system records and physical inventory.

#### Acceptance Criteria

1. WHEN the user accesses the Physical Count module THEN the system SHALL display a list of all active items with their current system counts
2. WHEN the user enters an actual count for an item THEN the system SHALL compute the variance as: Actual Count - System Count
3. WHEN variance is zero THEN the system SHALL mark the item as "✅ Balanced"
4. WHEN variance is positive THEN the system SHALL mark the item as "⚠️ Over" and display the overage amount
5. WHEN variance is negative THEN the system SHALL mark the item as "❌ Short" and display the shortage amount
6. WHEN the user saves a physical count THEN the system SHALL record the count date, actual quantity, system quantity, variance, and the user who performed the count
7. WHEN viewing variance results THEN the system SHALL highlight items with discrepancies for easy identification
8. WHEN the user confirms variance THEN the system SHALL optionally create an adjustment transaction to reconcile the difference

### Requirement 8: Reports and History

**User Story:** As a stockroom manager, I want to generate comprehensive reports, so that I can analyze inventory movements, review monthly summaries, and provide data for accounting purposes.

#### Acceptance Criteria

1. WHEN the user accesses the Reports module THEN the system SHALL provide options to generate reports by date range, item, or department
2. WHEN generating a Stock Movement Report THEN the system SHALL display all Stock In, Stock Out, and Adjustment transactions for the selected criteria
3. WHEN generating a Monthly Ending Inventory Report THEN the system SHALL display beginning balance, total in, total out, adjustments, and ending balance for each item
4. WHEN generating a Variance Report THEN the system SHALL display all physical count results with variances for the selected period
5. WHEN a report is generated THEN the system SHALL provide options to export as PDF or Excel format
6. WHEN viewing transaction history THEN the system SHALL display the date, item, transaction type, quantity, user, and remarks for each transaction
7. WHEN filtering reports THEN the system SHALL allow selection by date range, specific items, categories, or departments

### Requirement 9: User Management and Accountability

**User Story:** As a system administrator, I want to manage user accounts with different permission levels, so that I can control access and maintain accountability for all inventory actions.

#### Acceptance Criteria

1. WHEN the administrator accesses User Management THEN the system SHALL provide options to create, edit, and deactivate user accounts
2. WHEN creating a user THEN the system SHALL require username, password, full name, and role (Admin, Staff, Viewer)
3. WHEN a user has the "Admin" role THEN the system SHALL allow full access to all modules including user management, adjustments, and deletions
4. WHEN a user has the "Staff" role THEN the system SHALL allow access to transactions, item management, and reports but restrict user management and item deletion
5. WHEN a user has the "Viewer" role THEN the system SHALL allow read-only access to dashboard, items, and reports
6. WHEN any transaction is recorded THEN the system SHALL automatically log the username, timestamp, and action performed
7. WHEN viewing audit logs THEN the system SHALL display all user actions with timestamps for accountability
8. WHEN a user attempts an unauthorized action THEN the system SHALL display an access denied message

### Requirement 10: Month-End Processing

**User Story:** As a stockroom manager, I want the system to handle month-end transitions automatically, so that ending balances become beginning balances for the new period without manual intervention.

#### Acceptance Criteria

1. WHEN a new month begins THEN the system SHALL automatically set the previous month's ending balance as the current month's beginning balance for each item
2. WHEN viewing monthly reports THEN the system SHALL clearly distinguish between different accounting periods
3. WHEN the month transitions THEN the system SHALL maintain all historical transaction data from previous months
4. WHEN generating reports for a previous month THEN the system SHALL display accurate data for that specific period
5. WHEN the administrator initiates month-end closing THEN the system SHALL create a snapshot of all ending balances for audit purposes

### Requirement 11: User Interface Design

**User Story:** As a system user, I want a clean, smooth, and unique interface with consistent design, so that I can navigate and use the system efficiently.

#### Acceptance Criteria

1. WHEN the user accesses any page THEN the system SHALL use a white background as the primary color
2. WHEN displaying buttons and interactive elements THEN the system SHALL use blue as the accent color
3. WHEN the user hovers over buttons THEN the system SHALL provide visual feedback with smooth transitions
4. WHEN displaying forms THEN the system SHALL use clear labels, appropriate input types, and validation messages
5. WHEN the user navigates between modules THEN the system SHALL provide a consistent navigation menu
6. WHEN displaying data tables THEN the system SHALL use clean layouts with proper spacing and readable fonts
7. WHEN the system displays alerts or notifications THEN the system SHALL use appropriate colors (green for success, yellow for warnings, red for errors)
8. WHEN the user accesses the system on different screen sizes THEN the system SHALL provide a responsive design that adapts to the viewport

### Requirement 12: Data Validation and Error Handling

**User Story:** As a system user, I want the system to validate my inputs and handle errors gracefully, so that I can avoid mistakes and understand what went wrong when issues occur.

#### Acceptance Criteria

1. WHEN the user submits a form with missing required fields THEN the system SHALL display clear error messages indicating which fields need to be completed
2. WHEN the user enters invalid data types THEN the system SHALL prevent submission and display appropriate validation messages
3. WHEN a database error occurs THEN the system SHALL display a user-friendly error message without exposing technical details
4. WHEN the user attempts to perform an invalid operation THEN the system SHALL prevent the action and explain why it cannot be completed
5. WHEN network connectivity is lost THEN the system SHALL display a connection error message and allow retry
6. WHEN the user's session expires THEN the system SHALL redirect to the login page with a session timeout message
