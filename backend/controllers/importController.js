const ExcelJS = require('exceljs');
const supabase = require('../utils/supabase');

// Category mapping based on product names
function assignCategory(productName) {
    const name = productName.toUpperCase();
    
    // FROZEN FOOD - Beef
    if (name.includes('BEEF') || name.includes('BULALO') || name.includes('GROUND BEEF') || 
        name.includes('BEEF SHANK')) {
        return 'Frozen - Beef';
    }
    
    // FROZEN FOOD - Pork
    if (name.includes('PORK') || name.includes('PATA') || name.includes('SISIG')) {
        return 'Frozen - Pork';
    }
    
    // FROZEN FOOD - Chicken
    if (name.includes('CHICKEN') || name.includes('TINOLANG MANOK') || 
        name.includes('MARINATED CHICKEN')) {
        return 'Frozen - Chicken';
    }
    
    // FROZEN FOOD - Seafood
    if (name.includes('TUNA') || name.includes('SALMON') || name.includes('BANGUS') ||
        name.includes('SQUID') || name.includes('SHRIMP') || name.includes('GAMBAS') ||
        name.includes('MALASUGIT') || name.includes('TAHONG') || name.includes('PERNA') ||
        name.includes('SINIGANG SHRIMP') || name.includes('CRAB STICK')) {
        return 'Frozen - Seafood';
    }
    
    // FROZEN FOOD - Cheese/Dairy
    if (name.includes('MOZZARELLA') || name.includes('CREAM CHEESE') || 
        name.includes('PROCHIZ') || name.includes('CHEDDAR') || name.includes('BLUE CHEESE') ||
        name.includes('EASYMELT')) {
        return 'Frozen - Cheese';
    }
    
    // FROZEN FOOD - Breads
    if (name.includes('FRENCH BREAD') || name.includes('LOAF BREAD') || 
        name.includes('BURGER BUN') || name.includes('BURGER PATTY')) {
        return 'Frozen - Breads';
    }
    
    // FROZEN FOOD - Fries & Sides
    if (name.includes('FRENCH FRIES') || name.includes('FRIES')) {
        return 'Frozen - Fries';
    }
    
    // FROZEN FOOD - Others
    if (name.includes('BACON') || name.includes('LUNCHEON MEAT') || name.includes('HAM') ||
        name.includes('BUTTER') || name.includes('MARGARINE') || name.includes('MOLO WRAP') ||
        name.includes('FROZEN GREEN') || name.includes('KAARAGE')) {
        return 'Frozen - Others';
    }
    
    // DRINKS - Softdrinks
    if (name.includes('COKE') || name.includes('SPRITE') || name.includes('PEPSI')) {
        return 'Drinks - Softdrinks';
    }
    
    // DRINKS - Juices
    if (name.includes('JUICE') || name.includes('DEL MONTE') || name.includes('NESTLE CUCUMBER') ||
        name.includes('PINEAPPLE') || name.includes('MANGO') || name.includes('ORANGE')) {
        return 'Drinks - Juices';
    }
    
    // DRINKS - Alcohol
    if (name.includes('ALFONSO') || name.includes('WINE') || name.includes('HEINEKEN') ||
        name.includes('PALE PILSEN') || name.includes('SM LIGHT') || name.includes('SM APPLE') ||
        name.includes('STALLION') || name.includes('RED HORSE') || name.includes('SMIRNOFF') ||
        name.includes('JOSE CUERVO') || name.includes('JHONNY WALKER')) {
        return 'Drinks - Alcohol';
    }
    
    // DRINKS - Water
    if (name.includes('WATER') || name.includes('NATURE SPRING') || name.includes('MINERAL')) {
        return 'Drinks - Water';
    }
    
    // PANTRY - Baking & Dry Goods
    if (name.includes('FLOUR') || name.includes('BAKING POWDER') || name.includes('BAKING SODA') ||
        name.includes('CORN STARCH') || name.includes('RICE FLOUR') || name.includes('PANCAKE') ||
        name.includes('GRAHAM') || name.includes('SUGAR')) {
        return 'Pantry - Baking';
    }
    
    // PANTRY - Canned Goods
    if (name.includes('ALASKA') || name.includes('BRAVO') || name.includes('CENTURY TUNA') ||
        name.includes('DM PINEAPPLE') || name.includes('DM TOMATO') || name.includes('DONNA ELENA') ||
        name.includes('MUSHROOM') || name.includes('CORN') || name.includes('LUNCHEON MEAT') ||
        name.includes('CONDENSADA') || name.includes('EVAPORADA')) {
        return 'Pantry - Canned Goods';
    }
    
    // PANTRY - Condiments & Sauces
    if (name.includes('VINEGAR') || name.includes('LEA & PERRIN') || name.includes('HOT SAUCE') ||
        name.includes('OYSTER SAUCE') || name.includes('PATIS') || name.includes('KETCHUP') ||
        name.includes('LIQUID SEASONING') || name.includes('MIRIN') || name.includes('MARINARA')) {
        return 'Pantry - Condiments';
    }
    
    // PANTRY - Spices & Seasoning
    if (name.includes('PEPPER') || name.includes('GARLIC POWDER') || name.includes('CAYENNE') ||
        name.includes('CORIANDER') || name.includes('CUMIN') || name.includes('FIVE SPICE') ||
        name.includes('STAR ANISE') || name.includes('OREGANO') || name.includes('PAPRIKA') ||
        name.includes('ROSEMARY') || name.includes('MUSTARD SEED') || name.includes('NUTMEG') ||
        name.includes('UMAMI') || name.includes('VITSEN') || name.includes('AJINOMOTO') ||
        name.includes('MAGGI')) {
        return 'Pantry - Spices';
    }
    
    // PANTRY - Milk, Cream & Dairy
    if (name.includes('ALL PURPOSE CREAM') || name.includes('MAYONNAISE') || 
        name.includes('NON-DAIRY CREAMER') || name.includes('COFFEEMATE') || 
        name.includes('FRESH MILK')) {
        return 'Pantry - Dairy';
    }
    
    // PANTRY - Pasta / Noodles
    if (name.includes('BIHON') || name.includes('CANTON') || name.includes('SOTANGHON') ||
        name.includes('PASTA') || name.includes('SPAG')) {
        return 'Pantry - Pasta';
    }
    
    // PANTRY - Coffee
    if (name.includes('COFFEE') || name.includes('BACOFA') || name.includes('CURVE') ||
        name.includes('DA VINCI') || name.includes('NESCAFE')) {
        return 'Pantry - Coffee';
    }
    
    // PANTRY - Beans
    if (name.includes('BLACK BEANS') || name.includes('KIDNEY BEANS') || 
        name.includes('CHICKPEAS') || name.includes('GBANZO')) {
        return 'Pantry - Beans';
    }
    
    // PANTRY - Specialty Ingredients
    if (name.includes('GATA') || name.includes('COCONUT MILK') || name.includes('GOCHUJANG') ||
        name.includes('MANGO PUREE') || name.includes('SYRUP') || name.includes('OLIVE OIL') ||
        name.includes('SESAME')) {
        return 'Pantry - Specialty';
    }
    
    // Default
    return 'Pantry - Others';
}

// Import Excel file
exports.importExcel = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(req.file.buffer);
        
        const worksheet = workbook.worksheets[0];
        if (!worksheet) {
            return res.status(400).json({ error: 'No worksheet found in Excel file' });
        }
        
        console.log('Excel file loaded. Total rows:', worksheet.rowCount);
        console.log('First 10 rows:');
        for (let i = 1; i <= Math.min(10, worksheet.rowCount); i++) {
            const row = worksheet.getRow(i);
            console.log(`Row ${i}:`, row.getCell(1).value, '|', row.getCell(2).value, '|', row.getCell(3).value);
        }

        const importedItems = [];
        const errors = [];
        let transactionsCreated = 0;

        const headerRow = worksheet.getRow(5);
        let inCol = 0;
        let outCol = 0;
        let adjustedCol = 0;
        for (let c = 1; c <= worksheet.columnCount; c++) {
            const v = headerRow.getCell(c).value;
            const s = typeof v === 'string' ? v.trim().toUpperCase() : (typeof v === 'number' ? v.toString() : '');
            if (s === 'IN' && inCol === 0) inCol = c;
            else if (s === 'OUT' && outCol === 0) outCol = c;
            else if (s === 'ADJUSTED' && adjustedCol === 0) adjustedCol = c;
        }
        if (!inCol) inCol = 38;
        if (!outCol) outCol = 39;
        if (!adjustedCol) adjustedCol = 42;

        // Find where actual data starts (skip title rows)
        let dataStartRow = 6; // Default to row 6
        
        // Look for the first row that has product name and unit
        for (let i = 5; i <= 15; i++) {
            const row = worksheet.getRow(i);
            const firstCell = row.getCell(1).value;
            const secondCell = row.getCell(2).value;
            
            // Check if this looks like actual product data
            if (firstCell && secondCell && 
                firstCell.toString().trim() !== '' && 
                secondCell.toString().trim() !== '' &&
                !firstCell.toString().toUpperCase().includes('BEING') &&
                !firstCell.toString().toUpperCase().includes('STOCK ROOM') &&
                !firstCell.toString().toUpperCase().includes('INVENTORY') &&
                !firstCell.toString().toUpperCase().includes('NOVEMBER') &&
                firstCell.toString().toUpperCase() !== 'UNIT/ITEM NAME') {
                dataStartRow = i;
                console.log('Found data starting at row:', i, '- Item:', firstCell);
                break;
            }
        }
        
        console.log('Data starts at row:', dataStartRow);

        // Process each data row
        for (let rowIndex = dataStartRow; rowIndex <= worksheet.rowCount; rowIndex++) {
            const row = worksheet.getRow(rowIndex);
            
            // Get values from specific columns
            const itemName = row.getCell(1).value; // Column A - Item Name
            const unit = row.getCell(2).value; // Column B - Unit
            
            // Debug: Log all columns from 35 to 45 to see what's there
            if (rowIndex === dataStartRow) {
                console.log('\n=== Debugging columns for first data row ===');
                for (let col = 35; col <= 45; col++) {
                    const cellValue = row.getCell(col).value;
                    const colLetter = String.fromCharCode(64 + col); // Convert to letter
                    console.log(`Column ${colLetter} (${col}):`, cellValue);
                }
                console.log('===========================================\n');
            }
            
            // Helper function to get cell value (handles formulas)
            const getCellValue = (cell) => {
                const cellValue = cell.value;
                if (cellValue === null || cellValue === undefined) return 0;
                if (typeof cellValue === 'object' && cellValue.result !== undefined) {
                    return parseFloat(cellValue.result) || 0;
                }
                return parseFloat(cellValue) || 0;
            };
            
            // Column C (3) - Previous Stock
            const prevStock = getCellValue(row.getCell(3));
            
            const totalIn = getCellValue(row.getCell(inCol));
            const totalOut = getCellValue(row.getCell(outCol));
            const currentStock = getCellValue(row.getCell(adjustedCol));

            // Skip empty rows or header-like rows
            if (!itemName || itemName.toString().trim() === '' || 
                itemName.toString().toUpperCase().includes('BEING') ||
                itemName.toString().toUpperCase().includes('INVENTORY') ||
                itemName === null) {
                continue;
            }

            const itemNameStr = itemName.toString().trim();
            const unitStr = unit ? unit.toString().trim() : '';
            if (!unitStr) continue;
            
            console.log(`Processing row ${rowIndex}: ${itemNameStr} | ${unitStr} | Prev: ${prevStock} | IN: ${totalIn} | OUT: ${totalOut} | Current: ${currentStock}`);

            try {
                // Check if item already exists
                const { data: existingItem } = await supabase
                    .from('items')
                    .select('id')
                    .eq('item_name', itemNameStr)
                    .single();

                if (existingItem) {
                    errors.push(`Item "${itemNameStr}" already exists - skipped`);
                    continue;
                }

                // Auto-assign category
                const category = assignCategory(itemNameStr);

                // Create new item
                const { data: newItem, error: itemError } = await supabase
                    .from('items')
                    .insert({
                        item_name: itemNameStr,
                        unit: unitStr,
                        category: category,
                        reorder_level: 3,
                        status: 'Active'
                    })
                    .select()
                    .single();

                if (itemError) {
                    errors.push(`Failed to create item "${itemNameStr}": ${itemError.message}`);
                    continue;
                }

                importedItems.push(newItem);

                // Create balance records
                const today = new Date().toISOString().split('T')[0];
                
                // Compute previous month end snapshot date
                const now = new Date();
                const firstDayOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
                const lastDayOfPreviousMonth = new Date(firstDayOfCurrentMonth);
                lastDayOfPreviousMonth.setDate(lastDayOfPreviousMonth.getDate() - 1);
                const prevMonthEndStr = lastDayOfPreviousMonth.toISOString().split('T')[0];
                
                // Get the start of the selected period (to create previous balance transaction)
                const periodStart = new Date();
                periodStart.setDate(periodStart.getDate() - 30); // 30 days ago
                const periodStartStr = periodStart.toISOString().split('T')[0];
                
                // Create an initial IN transaction for the previous balance
                // This ensures prev_balance shows correctly in the frontend
                if (prevStock > 0) {
                    await supabase
                        .from('transactions')
                        .insert({
                            item_id: newItem.id,
                            transaction_type: 'IN',
                            transaction_date: periodStartStr,
                            quantity: prevStock,
                            source_destination: 'Opening Balance',
                            remarks: 'Previous balance from Excel import',
                            created_by: req.user.id
                        });
                }
                
                // Create previous month-end balance snapshot so frontend shows correct Prev
                if (prevStock > 0) {
                    const { data: existingPrevBal } = await supabase
                        .from('balances')
                        .select('id')
                        .eq('item_id', newItem.id)
                        .eq('balance_date', prevMonthEndStr)
                        .limit(1);
                    if (!existingPrevBal || existingPrevBal.length === 0) {
                        await supabase
                            .from('balances')
                            .insert({
                                item_id: newItem.id,
                                balance_date: prevMonthEndStr,
                                current_balance: prevStock
                            });
                    }
                }

                // Create current balance record
                await supabase
                    .from('balances')
                    .insert({
                        item_id: newItem.id,
                        balance_date: today,
                        current_balance: currentStock
                    });

                // Create IN transaction if Total IN > 0
                if (totalIn > 0) {
                    await supabase
                        .from('transactions')
                        .insert({
                            item_id: newItem.id,
                            transaction_type: 'IN',
                            transaction_date: today,
                            quantity: totalIn,
                            source_destination: 'Excel Import',
                            remarks: 'Imported from Excel file',
                            created_by: req.user.id
                        });
                    transactionsCreated++;
                }

                // Create OUT transaction if Total OUT > 0
                if (totalOut > 0) {
                    await supabase
                        .from('transactions')
                        .insert({
                            item_id: newItem.id,
                            transaction_type: 'OUT',
                            transaction_date: today,
                            quantity: totalOut,
                            source_destination: 'Excel Import',
                            remarks: 'Imported from Excel file',
                            created_by: req.user.id
                        });
                    transactionsCreated++;
                }

            } catch (error) {
                console.error(`Error processing item "${itemNameStr}":`, error);
                errors.push(`Error processing "${itemNameStr}": ${error.message}`);
            }
        }

        console.log('Import completed!');
        console.log('Items imported:', importedItems.length);
        console.log('Transactions created:', transactionsCreated);
        console.log('Errors:', errors.length);
        
        res.json({
            success: true,
            message: 'Stock Data Imported Successfully!',
            summary: {
                itemsImported: importedItems.length,
                transactionsCreated: transactionsCreated,
                errors: errors
            }
        });

    } catch (error) {
        console.error('Import error:', error);
        res.status(500).json({ 
            error: 'Import failed', 
            message: error.message 
        });
    }
};
