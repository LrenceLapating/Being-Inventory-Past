# Requirements Document

## Introduction

This feature enhances the existing cascading category system by implementing a three-level navigation interface for the Stock Room. Instead of showing all items at once with dropdown filters, users will navigate through a hierarchical structure: Main Category → Subcategory → Product List. This provides a more intuitive browsing experience and better organization of inventory items.

## Requirements

### Requirement 1: Three-Level Category Navigation in Stock Room View

**User Story:** As a user, I want to browse inventory by clicking through main categories and subcategories, so that I can easily find and view related products without being overwhelmed by the full inventory list.

#### Acceptance Criteria

1. WHEN the user opens the Stock Room page THEN the system SHALL display three main category buttons: "📦 Pantry Items", "❄️ Frozen Food", and "🥤 Drinks"
2. WHEN the user clicks a main category button THEN the system SHALL display all subcategories for that main category
3. WHEN the user clicks a subcategory THEN the system SHALL display all products belonging to that subcategory
4. WHEN viewing products in a subcategory THEN the system SHALL show a breadcrumb navigation (e.g., "Frozen Food > Beef Products")
5. WHEN the user clicks on the breadcrumb THEN the system SHALL navigate back to the previous level
6. WHEN viewing the product list THEN the system SHALL display all item details (name, unit, prev balance, total in, total out, current balance, reorder level)

### Requirement 2: Three-Level Navigation in Add Item Modal

**User Story:** As a user adding a new item, I want to select the category through a three-level navigation system, so that I can accurately categorize new inventory items.

#### Acceptance Criteria

1. WHEN the user opens the "Add New Item" modal THEN the system SHALL display the category selection as a three-level interface
2. WHEN the user selects a main category THEN the system SHALL show available subcategories
3. WHEN the user selects a subcategory THEN the system SHALL store the full category path (e.g., "Frozen - Beef")
4. WHEN the user submits the form THEN the system SHALL validate that both main category and subcategory are selected
5. IF the user has not selected a subcategory THEN the system SHALL display an error message "Please select a subcategory"

### Requirement 3: Three-Level Navigation in Stock In Modal

**User Story:** As a user recording stock in transactions, I want to select items through a three-level navigation system, so that I can quickly find the item I'm receiving.

#### Acceptance Criteria

1. WHEN the user opens the "Stock In" modal THEN the system SHALL display main category buttons
2. WHEN the user clicks a main category THEN the system SHALL display subcategories for that category
3. WHEN the user clicks a subcategory THEN the system SHALL display a dropdown of all items in that subcategory
4. WHEN the user selects an item THEN the system SHALL populate the item details and allow quantity entry
5. WHEN the user submits the transaction THEN the system SHALL record the stock in with the selected item

### Requirement 4: Three-Level Navigation in Stock Out Modal

**User Story:** As a user recording stock out transactions, I want to select items through a three-level navigation system, so that I can quickly find the item I'm using or selling.

#### Acceptance Criteria

1. WHEN the user opens the "Stock Out" modal THEN the system SHALL display main category buttons
2. WHEN the user clicks a main category THEN the system SHALL display subcategories for that category
3. WHEN the user clicks a subcategory THEN the system SHALL display a dropdown of all items in that subcategory
4. WHEN the user selects an item THEN the system SHALL populate the item details and allow quantity entry
5. WHEN the user submits the transaction THEN the system SHALL record the stock out with the selected item

### Requirement 5: Three-Level Navigation in Adjustment Modal

**User Story:** As a user making inventory adjustments, I want to select items through a three-level navigation system, so that I can quickly find the item I need to adjust.

#### Acceptance Criteria

1. WHEN the user opens the "Adjustment" modal THEN the system SHALL display main category buttons
2. WHEN the user clicks a main category THEN the system SHALL display subcategories for that category
3. WHEN the user clicks a subcategory THEN the system SHALL display a dropdown of all items in that subcategory
4. WHEN the user selects an item THEN the system SHALL populate the current balance and allow new quantity entry
5. WHEN the user submits the adjustment THEN the system SHALL record the adjustment with the selected item

### Requirement 6: Three-Level Navigation in Batch Transaction Modal

**User Story:** As a user recording batch transactions, I want to select multiple items through a three-level navigation system, so that I can efficiently add multiple items from different categories.

#### Acceptance Criteria

1. WHEN the user opens the "Batch Transaction" modal THEN the system SHALL display main category buttons for each item row
2. WHEN the user clicks a main category for an item row THEN the system SHALL display subcategories for that category
3. WHEN the user clicks a subcategory THEN the system SHALL display a dropdown of all items in that subcategory
4. WHEN the user adds another item row THEN the system SHALL provide the same three-level navigation for that row
5. WHEN the user submits the batch transaction THEN the system SHALL record all transactions with their selected items

### Requirement 7: Search Functionality Across All Levels

**User Story:** As a user, I want to search for items across all categories, so that I can quickly find specific products without navigating through the hierarchy.

#### Acceptance Criteria

1. WHEN the user enters text in the search box THEN the system SHALL search across all items regardless of category
2. WHEN search results are displayed THEN the system SHALL show the full category path for each item
3. WHEN the user clears the search THEN the system SHALL return to the category navigation view
4. WHEN no results are found THEN the system SHALL display "No items found matching your search"

### Requirement 8: Visual Design and User Experience

**User Story:** As a user, I want the three-level navigation to be visually clear and intuitive, so that I can easily understand where I am in the hierarchy.

#### Acceptance Criteria

1. WHEN viewing main categories THEN the system SHALL display them as large, clearly labeled buttons with icons
2. WHEN viewing subcategories THEN the system SHALL display them as a grid or list of clickable cards
3. WHEN viewing products THEN the system SHALL display them in a table format with all relevant details
4. WHEN navigating between levels THEN the system SHALL provide smooth transitions without page reloads
5. WHEN at any level THEN the system SHALL display a breadcrumb showing the current location
6. WHEN hovering over navigation elements THEN the system SHALL provide visual feedback (hover effects)
