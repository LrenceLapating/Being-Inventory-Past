const ExcelJS = require('exceljs');
const supabase = require('../utils/supabase');

// Export Stock Room data (custom date range)
exports.exportStockRoom = async (req, res) => {
    try {
        // Get date range from query parameters
        const { start_date, end_date } = req.query;
        
        if (!start_date || !end_date) {
            return res.status(400).json({ error: 'start_date and end_date are required' });
        }
        
        const startDate = new Date(start_date);
        const endDate = new Date(end_date);
        
        // Calculate number of days
        const daysDiff = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

        // Get all stock room transactions in date range
        const { data: transactions, error } = await supabase
            .from('transactions')
            .select(`
                *,
                items (
                    item_name,
                    category,
                    unit
                )
            `)
            .gte('transaction_date', start_date)
            .lte('transaction_date', end_date)
            .order('transaction_date', { ascending: true });

        if (error) throw error;

        // Get all active items
        const { data: items, error: itemsError } = await supabase
            .from('items')
            .select('*')
            .eq('status', 'Active')
            .order('item_name');

        if (itemsError) throw itemsError;

        // Get previous month's ending balance for each item
        const prevDate = new Date(startDate);
        prevDate.setDate(prevDate.getDate() - 1);
        
        const { data: prevBalances } = await supabase
            .from('balances')
            .select('*')
            .lte('balance_date', prevDate.toISOString().split('T')[0]);

        // Create workbook
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Stock Room Inventory');

        // Build data structure: item -> day -> {in, out}
        const itemData = {};
        
        items.forEach(item => {
            itemData[item.id] = {
                name: item.item_name,
                unit: item.unit,
                category: item.category,
                prevBalance: 0,
                days: {}
            };
            
            // Initialize all days in the range
            for (let i = 0; i < daysDiff; i++) {
                itemData[item.id].days[i + 1] = { in: 0, out: 0 };
            }
        });

        // Get previous balances
        if (prevBalances) {
            const itemBalances = {};
            prevBalances.forEach(bal => {
                if (!itemBalances[bal.item_id] || new Date(bal.balance_date) > new Date(itemBalances[bal.item_id].balance_date)) {
                    itemBalances[bal.item_id] = bal;
                }
            });
            
            Object.keys(itemBalances).forEach(itemId => {
                if (itemData[itemId]) {
                    itemData[itemId].prevBalance = itemBalances[itemId].current_balance || 0;
                }
            });
        }

        // Fill in transaction data
        transactions.forEach(tx => {
            if (!tx.item_id || !itemData[tx.item_id]) return;
            
            const txDate = new Date(tx.transaction_date);
            const dayOfPeriod = Math.floor((txDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
            
            if (dayOfPeriod >= 1 && dayOfPeriod <= daysDiff) {
                const type = tx.transaction_type.toUpperCase();
                if (type === 'IN') {
                    itemData[tx.item_id].days[dayOfPeriod].in += parseFloat(tx.quantity) || 0;
                } else if (type === 'OUT') {
                    itemData[tx.item_id].days[dayOfPeriod].out += parseFloat(tx.quantity) || 0;
                }
            }
        });

        // Set up Excel layout
        // Row 1: Title
        worksheet.mergeCells(1, 1, 1, 3 + (daysDiff * 2) + 6);
        const titleCell = worksheet.getCell(1, 1);
        titleCell.value = 'BEING SUITES STOCK ROOM INVENTORY';
        titleCell.font = { size: 14, bold: true };
        titleCell.alignment = { horizontal: 'center', vertical: 'middle' };

        // Row 2: Date range
        worksheet.mergeCells(2, 1, 2, 3 + (daysDiff * 2) + 6);
        const dateCell = worksheet.getCell(2, 1);
        dateCell.value = `${startDate.toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' })} - ${endDate.toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' })}`;
        dateCell.font = { size: 11 };
        dateCell.alignment = { horizontal: 'center', vertical: 'middle' };

        // Row 3: Empty
        // Row 4: Main headers
        const row4 = worksheet.getRow(4);
        row4.values = ['ITEM NAME', 'UNIT', 'PREV', ...Array(daysDiff).fill(''), 'IN', ...Array(daysDiff).fill(''), 'OUT', 'TOTAL', '', '', '', ''];
        
        // Row 5: Sub headers - day numbers starting from actual start date
        const row5 = worksheet.getRow(5);
        const dayNumbers = [];
        for (let i = 0; i < daysDiff; i++) {
            const currentDate = new Date(startDate);
            currentDate.setDate(currentDate.getDate() + i);
            dayNumbers.push(currentDate.getDate()); // Day of month
        }
        const subHeaders = ['', '', '', ...dayNumbers, '', ...dayNumbers, '', 'IN', 'OUT', 'NET', 'PREV', 'ADJUSTED', 'ACTUAL'];
        row5.values = subHeaders;

        // Style headers
        [row4, row5].forEach(row => {
            row.font = { bold: true, size: 9 };
            row.alignment = { horizontal: 'center', vertical: 'middle' };
            row.height = 20;
        });

        // Add data rows grouped by category with category header rows
        let currentRow = 6;
        const groupedByCategory = {};
        Object.values(itemData).forEach(item => {
            const cat = (item.category || 'Other').toUpperCase();
            if (!groupedByCategory[cat]) groupedByCategory[cat] = [];
            groupedByCategory[cat].push(item);
        });

        const sortedCategories = Object.keys(groupedByCategory).sort();
        sortedCategories.forEach(cat => {
            const headerRow = worksheet.getRow(currentRow);
            headerRow.values = [
                cat,
                '',
                '',
                ...Array(daysDiff).fill(''),
                '',
                ...Array(daysDiff).fill(''),
                '',
                '',
                '',
                '',
                '',
                ''
            ];
            headerRow.font = { bold: true, size: 10 };
            headerRow.alignment = { horizontal: 'left', vertical: 'middle' };
            currentRow++;

            groupedByCategory[cat].forEach(item => {
                const row = worksheet.getRow(currentRow);
                
                const inValues = [];
                const outValues = [];
                let totalIn = 0;
                let totalOut = 0;
                
                for (let day = 1; day <= daysDiff; day++) {
                    const dayIn = item.days[day]?.in || 0;
                    const dayOut = item.days[day]?.out || 0;
                    inValues.push(dayIn || '');
                    outValues.push(dayOut || '');
                    totalIn += dayIn;
                    totalOut += dayOut;
                }
                
                const net = totalIn - totalOut;
                const currentStock = item.prevBalance + totalIn - totalOut;
                const adjusted = currentStock;
                const actual = 0;
                
                row.values = [
                    item.name,
                    item.unit,
                    item.prevBalance || 0,
                    ...inValues,
                    totalIn || 0,
                    ...outValues,
                    totalOut || 0,
                    totalIn || 0,
                    totalOut || 0,
                    net,
                    item.prevBalance || 0,
                    adjusted,
                    actual
                ];
                
                row.alignment = { horizontal: 'center', vertical: 'middle' };
                row.font = { size: 9 };
                
                currentRow++;
            });
        });

        // Set column widths
        worksheet.getColumn(1).width = 25; // Item name
        worksheet.getColumn(2).width = 10; // Unit
        for (let i = 3; i <= 3 + (daysDiff * 2) + 6; i++) {
            worksheet.getColumn(i).width = 6;
        }

        // Add borders to all cells
        worksheet.eachRow((row, rowNumber) => {
            if (rowNumber >= 4) {
                row.eachCell((cell) => {
                    cell.border = {
                        top: { style: 'thin' },
                        left: { style: 'thin' },
                        bottom: { style: 'thin' },
                        right: { style: 'thin' }
                    };
                });
            }
        });

        // Generate buffer
        const buffer = await workbook.xlsx.writeBuffer();

        // Send file
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=Stock_Room_Inventory_${start_date}_to_${end_date}.xlsx`);
        res.send(buffer);

    } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({ error: error.message });
    }
};

// Export Café Stock data (custom date range)
exports.exportCafeStock = async (req, res) => {
    try {
        // Get date range from query parameters
        const { start_date, end_date } = req.query;
        
        if (!start_date || !end_date) {
            return res.status(400).json({ error: 'start_date and end_date are required' });
        }
        
        const startDate = new Date(start_date);
        const endDate = new Date(end_date);
        
        // Calculate number of days
        const daysDiff = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

        // Get all café transactions in date range
        const { data: transactions, error } = await supabase
            .from('cafe_transactions')
            .select(`
                *,
                cafe_items (
                    item_name,
                    category,
                    unit
                )
            `)
            .gte('transaction_date', start_date)
            .lte('transaction_date', end_date)
            .order('transaction_date', { ascending: true });

        if (error) throw error;

        // Get all active café items
        const { data: items, error: itemsError } = await supabase
            .from('cafe_items')
            .select('*')
            .eq('status', 'Active')
            .order('item_name');

        if (itemsError) throw itemsError;

        // Get previous month's ending balance for each item
        const prevDate = new Date(startDate);
        prevDate.setDate(prevDate.getDate() - 1);
        
        const { data: prevBalances } = await supabase
            .from('cafe_balances')
            .select('*')
            .lte('balance_date', prevDate.toISOString().split('T')[0]);

        // Create workbook
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Café Stock Inventory');

        // Build data structure: item -> day -> {in, out}
        const itemData = {};
        
        items.forEach(item => {
            itemData[item.id] = {
                name: item.item_name,
                unit: item.unit,
                category: item.category,
                prevBalance: 0,
                days: {}
            };
            
            // Initialize all days in the range
            for (let i = 0; i < daysDiff; i++) {
                itemData[item.id].days[i + 1] = { in: 0, out: 0 };
            }
        });

        // Get previous balances
        if (prevBalances) {
            const itemBalances = {};
            prevBalances.forEach(bal => {
                if (!itemBalances[bal.cafe_item_id] || new Date(bal.balance_date) > new Date(itemBalances[bal.cafe_item_id].balance_date)) {
                    itemBalances[bal.cafe_item_id] = bal;
                }
            });
            
            Object.keys(itemBalances).forEach(itemId => {
                if (itemData[itemId]) {
                    itemData[itemId].prevBalance = itemBalances[itemId].current_balance || 0;
                }
            });
        }

        // Fill in transaction data
        transactions.forEach(tx => {
            if (!tx.cafe_item_id || !itemData[tx.cafe_item_id]) return;
            
            const txDate = new Date(tx.transaction_date);
            const dayOfPeriod = Math.floor((txDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
            
            if (dayOfPeriod >= 1 && dayOfPeriod <= daysDiff) {
                const type = tx.transaction_type.toLowerCase();
                if (type === 'in') {
                    itemData[tx.cafe_item_id].days[dayOfPeriod].in += parseFloat(tx.quantity) || 0;
                } else if (type === 'out') {
                    itemData[tx.cafe_item_id].days[dayOfPeriod].out += parseFloat(tx.quantity) || 0;
                }
            }
        });

        // Set up Excel layout
        // Row 1: Title
        worksheet.mergeCells(1, 1, 1, 3 + (daysDiff * 2) + 6);
        const titleCell = worksheet.getCell(1, 1);
        titleCell.value = 'BEING SUITES CAFÉ INVENTORY';
        titleCell.font = { size: 14, bold: true };
        titleCell.alignment = { horizontal: 'center', vertical: 'middle' };

        // Row 2: Date range
        worksheet.mergeCells(2, 1, 2, 3 + (daysDiff * 2) + 6);
        const dateCell = worksheet.getCell(2, 1);
        dateCell.value = `${startDate.toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' })} - ${endDate.toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' })}`;
        dateCell.font = { size: 11 };
        dateCell.alignment = { horizontal: 'center', vertical: 'middle' };

        // Row 3: Empty
        // Row 4: Main headers
        const row4 = worksheet.getRow(4);
        row4.values = ['ITEM NAME', 'UNIT', 'PREV', ...Array(daysDiff).fill(''), 'IN', ...Array(daysDiff).fill(''), 'OUT', 'TOTAL', '', '', '', ''];
        
        // Row 5: Sub headers - day numbers starting from actual start date
        const row5 = worksheet.getRow(5);
        const dayNumbers = [];
        for (let i = 0; i < daysDiff; i++) {
            const currentDate = new Date(startDate);
            currentDate.setDate(currentDate.getDate() + i);
            dayNumbers.push(currentDate.getDate()); // Day of month
        }
        const subHeaders = ['', '', '', ...dayNumbers, '', ...dayNumbers, '', 'IN', 'OUT', 'NET', 'PREV', 'ADJUSTED', 'ACTUAL'];
        row5.values = subHeaders;

        // Style headers
        [row4, row5].forEach(row => {
            row.font = { bold: true, size: 9 };
            row.alignment = { horizontal: 'center', vertical: 'middle' };
            row.height = 20;
        });

        // Add data rows grouped by category with category header rows
        let currentRow = 6;
        const groupedByCategory = {};
        Object.values(itemData).forEach(item => {
            const cat = (item.category || 'Other').toUpperCase();
            if (!groupedByCategory[cat]) groupedByCategory[cat] = [];
            groupedByCategory[cat].push(item);
        });

        const sortedCategories = Object.keys(groupedByCategory).sort();
        sortedCategories.forEach(cat => {
            const headerRow = worksheet.getRow(currentRow);
            headerRow.values = [
                cat,
                '',
                '',
                ...Array(daysDiff).fill(''),
                '',
                ...Array(daysDiff).fill(''),
                '',
                '',
                '',
                '',
                '',
                ''
            ];
            headerRow.font = { bold: true, size: 10 };
            headerRow.alignment = { horizontal: 'left', vertical: 'middle' };
            currentRow++;

            groupedByCategory[cat].forEach(item => {
                const row = worksheet.getRow(currentRow);
                
                const inValues = [];
                const outValues = [];
                let totalIn = 0;
                let totalOut = 0;
                
                for (let day = 1; day <= daysDiff; day++) {
                    const dayIn = item.days[day]?.in || 0;
                    const dayOut = item.days[day]?.out || 0;
                    inValues.push(dayIn || '');
                    outValues.push(dayOut || '');
                    totalIn += dayIn;
                    totalOut += dayOut;
                }
                
                const net = totalIn - totalOut;
                const currentStock = item.prevBalance + totalIn - totalOut;
                const adjusted = currentStock;
                const actual = 0;
                
                row.values = [
                    item.name,
                    item.unit,
                    item.prevBalance || 0,
                    ...inValues,
                    totalIn || 0,
                    ...outValues,
                    totalOut || 0,
                    totalIn || 0,
                    totalOut || 0,
                    net,
                    item.prevBalance || 0,
                    adjusted,
                    actual
                ];
                
                row.alignment = { horizontal: 'center', vertical: 'middle' };
                row.font = { size: 9 };
                
                currentRow++;
            });
        });

        // Set column widths
        worksheet.getColumn(1).width = 25; // Item name
        worksheet.getColumn(2).width = 10; // Unit
        for (let i = 3; i <= 3 + (daysDiff * 2) + 6; i++) {
            worksheet.getColumn(i).width = 6;
        }

        // Add borders to all cells
        worksheet.eachRow((row, rowNumber) => {
            if (rowNumber >= 4) {
                row.eachCell((cell) => {
                    cell.border = {
                        top: { style: 'thin' },
                        left: { style: 'thin' },
                        bottom: { style: 'thin' },
                        right: { style: 'thin' }
                    };
                });
            }
        });

        // Generate buffer
        const buffer = await workbook.xlsx.writeBuffer();

        // Send file
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=Cafe_Stock_Inventory_${start_date}_to_${end_date}.xlsx`);
        res.send(buffer);

    } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({ error: error.message });
    }
};
