# 📏 Unit Measurement System Guide

## Overview

The inventory system now includes a comprehensive unit measurement system organized by categories, with support for package sizes.

## Unit Categories

### 1. Count / Pieces
General counting units for discrete items:
- **pcs** (pieces) - general items (apples, eggs, bread)
- **units** - same as pieces
- **piece** - individual items
- **bunch** - bananas, herbs, vegetables
- **bundle** - green onions, asparagus
- **box** - eggs, chocolates
- **pack** - instant noodles, biscuits
- **tray** - eggs, sushi
- **crate** - fruits, vegetables
- **bag** - rice, potatoes, beans
- **net** - onions, citrus fruits
- **roll** - paper towels, sausages
- **stick** - butter, cheese
- **slice** - cheese, bread, ham
- **head** - fish, lettuce

### 2. Weight / Mass
For items measured by weight:
- **g** (grams) - spices, small amounts
- **kg** (kilograms) - meat, fish, rice, fruits, vegetables
- **mg** (milligrams) - additives, seasonings
- **lb** (pounds) - meat, bulk products
- **oz** (ounces) - meat, cheese, small packaged goods

### 3. Volume / Liquid
For liquids and volume-based items:
- **ml** (milliliters) - sauces, beverages, milk
- **l** (liters) - milk, juice, cooking oil
- **cl** (centiliters) - small drinks
- **fl oz** (fluid ounces) - imported beverages
- **gal** (gallons) - large liquid containers
- **bottle** - water, soda, cooking oil
- **can** - canned goods, drinks
- **jar** - jam, peanut butter
- **cup** - for local portioning (rice, sugar)

### 4. Packages / Commercial Units
For packaged goods:
- **carton** - milk, eggs, juice packs
- **pack** - noodles, chips
- **tray** - eggs, bakery
- **bag** - flour, rice, beans
- **box** - chocolates, biscuits, eggs
- **pouch** - snacks, condiments, coffee
- **tin** - canned goods (meat, milk, fish)
- **drum** / **barrel** - oils, bulk liquids

### 5. Meat / Fish / Produce Specific
Specialized units for fresh produce:
- **kilo** / **kg** - fish, meat, vegetables, fruits
- **gram** / **g** - small portions (spices, fish slices)
- **lb** / **pound** - meat, bulk imported goods
- **fillet** - fish / meat portions
- **slab** - meat portion (pork belly, beef)

### 6. Bakery / Prepared Foods
For bakery and prepared items:
- **slice** - bread, cake, cheese
- **loaf** - bread
- **piece** - cake, pastry, pie
- **pack** - muffins, donuts
- **tray** - bread rolls, buns

## Package Size Feature

### When to Use Package Size

For units that typically come in specific sizes, you can specify the package size:

**Units that support package size:**
- ml, l, cl (liquids)
- g, kg, mg (weight)
- bottle, can, jar (containers)
- pack, box, bag, pouch (packages)

### How It Works

1. **Select Unit Type**: Choose from dropdown (e.g., "ml")
2. **Package Size Field Appears**: Enter the size (e.g., "500")
3. **Final Unit**: System combines them → "500ml"

### Examples

| Item | Unit Type | Package Size | Final Unit | Display |
|------|-----------|--------------|------------|---------|
| Coca Cola | bottle | 500ml | 500mlbottle | 500mlbottle |
| Fresh Milk | l | 1.5 | 1.5l | 1.5l |
| Coffee Beans | kg | 5 | 5kg | 5kg |
| Instant Noodles | pack | 10pcs | 10pcspack | 10pcspack |
| Cooking Oil | bottle | 1L | 1Lbottle | 1Lbottle |
| Sugar | bag | 5kg | 5kgbag | 5kgbag |
| Tomato Sauce | can | 400g | 400gcan | 400gcan |

### Without Package Size

For units that don't need size specification:
- **pcs** - just "pcs"
- **bunch** - just "bunch"
- **head** - just "head"
- **slice** - just "slice"

## Usage Examples

### Example 1: Adding Bottled Water
```
Item Name: Mineral Water
Unit Type: bottle
Package Size: 500ml
Category: Drinks
Final Unit: 500mlbottle
```

### Example 2: Adding Coffee Beans
```
Item Name: Arabica Coffee Beans
Unit Type: kg
Package Size: 5
Category: Supplies
Final Unit: 5kg
```

### Example 3: Adding Fresh Eggs
```
Item Name: Fresh Eggs
Unit Type: tray
Package Size: (leave empty)
Category: Breakfast
Final Unit: tray
```

### Example 4: Adding Instant Noodles
```
Item Name: Lucky Me Instant Noodles
Unit Type: pack
Package Size: 10pcs
Category: Supplies
Final Unit: 10pcspack
```

### Example 5: Adding Bananas
```
Item Name: Saba Bananas
Unit Type: bunch
Package Size: (leave empty)
Category: Fruits
Final Unit: bunch
```

## Smart Hints

The system provides context-specific hints when you select a unit:

- **ml**: "e.g., 500 (for 500ml bottle)"
- **l**: "e.g., 1.5 (for 1.5L bottle)"
- **g**: "e.g., 250 (for 250g pack)"
- **kg**: "e.g., 5 (for 5kg bag)"
- **bottle**: "e.g., 500ml, 1L"
- **can**: "e.g., 330ml, 500ml"
- **jar**: "e.g., 250g, 500g"
- **pack**: "e.g., 10pcs, 500g"
- **box**: "e.g., 12pcs, 1kg"
- **bag**: "e.g., 5kg, 10kg"
- **pouch**: "e.g., 100g, 250g"

## Benefits

### ✅ Standardization
- Consistent unit naming across all items
- Easy to understand and use
- Reduces errors

### ✅ Flexibility
- Support for various measurement types
- Optional package size specification
- Covers all common inventory items

### ✅ Clarity
- Clear categorization
- Helpful hints
- Easy to find the right unit

### ✅ Accuracy
- Precise measurements
- Package size tracking
- Better inventory control

## Best Practices

### 1. Choose the Most Specific Unit
- Use "kg" instead of "kilo"
- Use "ml" instead of "milliliters"
- Use "pcs" instead of "pieces"

### 2. Always Specify Package Size for Liquids
- ✅ Good: 500ml, 1.5l, 330ml
- ❌ Bad: ml, l (without size)

### 3. Use Standard Sizes
- Common bottle sizes: 330ml, 500ml, 1L, 1.5L
- Common can sizes: 330ml, 400g, 500ml
- Common bag sizes: 5kg, 10kg, 25kg

### 4. Be Consistent
- If you use "500mlbottle" for one drink, use it for all similar drinks
- Maintain consistency within categories

### 5. Consider Your Workflow
- Use units that match how you receive stock
- Use units that match how you issue stock
- Use units that make counting easy

## Editing Existing Items

When editing an item:
1. The system automatically parses the existing unit
2. Separates size and type
3. Pre-fills the form fields
4. You can modify either part

Example:
- Existing unit: "500ml"
- Parsed as: Size="500", Type="ml"
- You can change to: Size="1", Type="l" → "1l"

## Transaction Recording

When recording transactions, the unit is displayed for reference:
- "Stock In: 10 x 500mlbottle"
- "Stock Out: 5 x 5kgbag"
- "Current Stock: 25 x pcs"

## Reporting

Reports show units clearly:
- "Coffee Beans: 50kg in stock"
- "Mineral Water: 100 x 500mlbottle"
- "Fresh Eggs: 20 trays"

## Tips

1. **Start Simple**: Begin with basic units, add package sizes as needed
2. **Be Consistent**: Use the same units for similar items
3. **Think Ahead**: Choose units that work for both receiving and issuing
4. **Use Hints**: Pay attention to the hints provided
5. **Test First**: Add a few items to see how units display

Enjoy the comprehensive unit system! 📏
