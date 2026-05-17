const supabase = require('../utils/supabase');

// Get all items with filtering and pagination
const getItems = async (req, res) => {
    try {
        const { 
            category, 
            status, 
            search, 
            page = 1, 
            limit = 50 
        } = req.query;
        
        let query = supabase
            .from('items')
            .select('*, created_by:users!items_created_by_fkey(username, full_name)', { count: 'exact' });
        
        // Apply filters
        if (category) {
            query = query.eq('category', category);
        }
        
        if (status) {
            query = query.eq('status', status);
        }
        
        if (search) {
            query = query.ilike('item_name', `%${search}%`);
        }
        
        // Apply pagination
        const offset = (page - 1) * limit;
        query = query.range(offset, offset + limit - 1);
        
        // Order by item name
        query = query.order('item_name', { ascending: true });
        
        const { data: items, error, count } = await query;
        
        if (error) {
            console.error('Get items error:', error);
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to fetch items'
            });
        }
        
        res.json({
            items,
            total: count,
            page: parseInt(page),
            limit: parseInt(limit),
            totalPages: Math.ceil(count / limit)
        });
        
    } catch (error) {
        console.error('Get items error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to fetch items'
        });
    }
};

// Get single item by ID
const getItemById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const { data: item, error } = await supabase
            .from('items')
            .select('*, created_by:users!items_created_by_fkey(username, full_name)')
            .eq('id', id)
            .single();
        
        if (error || !item) {
            return res.status(404).json({
                error: 'Not Found',
                message: 'Item not found'
            });
        }
        
        res.json(item);
        
    } catch (error) {
        console.error('Get item error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to fetch item'
        });
    }
};

// Create new item
const createItem = async (req, res) => {
    try {
        const { item_name, unit, category, reorder_level = 0, status = 'Active' } = req.body;
        
        const { data: item, error } = await supabase
            .from('items')
            .insert({
                item_name: item_name.trim(),
                unit: unit.trim(),
                category: category.trim(),
                reorder_level: parseFloat(reorder_level),
                status,
                created_by: req.user.id
            })
            .select()
            .single();
        
        if (error) {
            console.error('Create item error:', error);
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to create item'
            });
        }
        
        res.status(201).json(item);
        
    } catch (error) {
        console.error('Create item error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to create item'
        });
    }
};

// Update item
const updateItem = async (req, res) => {
    try {
        const { id } = req.params;
        const { item_name, unit, category, reorder_level, status } = req.body;
        
        const updateData = {};
        if (item_name) updateData.item_name = item_name.trim();
        if (unit) updateData.unit = unit.trim();
        if (category) updateData.category = category.trim();
        if (reorder_level !== undefined) updateData.reorder_level = parseFloat(reorder_level);
        if (status) updateData.status = status;
        
        const { data: item, error } = await supabase
            .from('items')
            .update(updateData)
            .eq('id', id)
            .select()
            .single();
        
        if (error || !item) {
            return res.status(404).json({
                error: 'Not Found',
                message: 'Item not found'
            });
        }
        
        res.json(item);
        
    } catch (error) {
        console.error('Update item error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to update item'
        });
    }
};

// Delete item (soft delete - set status to Inactive)
const deleteItem = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Detach café references first to allow deleting only from Stock Room
        try {
            const { error: detachError } = await supabase
                .from('cafe_items')
                .update({ source_item_id: null })
                .eq('source_item_id', id);
            if (detachError) {
                console.error('Detach cafe_items references error:', detachError);
            }
        } catch (e) {
            console.error('Unexpected error detaching cafe references:', e);
        }
        
        // Delete the item from items table
        // Note: Transaction history will remain intact due to foreign key constraints
        // The transactions table should have ON DELETE SET NULL or similar
        const { data: item, error } = await supabase
            .from('items')
            .delete()
            .eq('id', id)
            .select()
            .single();
        
        if (error) {
            console.error('Delete item error:', error);
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to delete item'
            });
        }
        
        if (!item) {
            return res.status(404).json({
                error: 'Not Found',
                message: 'Item not found'
            });
        }
        
        res.json({ message: 'Item deleted successfully (Stock Room only)', item });
        
    } catch (error) {
        console.error('Delete item error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to delete item'
        });
    }
};

// Get items with balances and transaction totals (optimized)
const getItemsWithData = async (req, res) => {
    try {
        const { 
            category, 
            status = 'Active', 
            search, 
            page = 1, 
            limit = 50,
            days = 30
        } = req.query;
        
        // Get items with pagination
        let query = supabase
            .from('items')
            .select('*', { count: 'exact' });
        
        if (category && category !== 'All') query = query.eq('category', category);
        if (status) query = query.eq('status', status);
        if (search) query = query.ilike('item_name', `%${search}%`);
        
        const offset = (page - 1) * limit;
        query = query.range(offset, offset + limit - 1).order('item_name', { ascending: true });
        
        const { data: items, error, count } = await query;
        
        if (error) {
            console.error('Query error:', error);
            return res.status(500).json({ error: 'Failed to fetch items' });
        }
        
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(days));
        const defaultStartDateStr = startDate.toISOString().split('T')[0];
        const endDateStr = endDate.toISOString().split('T')[0];
        
        // Get previous month end date
        const today = new Date();
        const firstDayOfCurrentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const lastDayOfPreviousMonth = new Date(firstDayOfCurrentMonth);
        lastDayOfPreviousMonth.setDate(lastDayOfPreviousMonth.getDate() - 1);
        const prevMonthEndStr = lastDayOfPreviousMonth.toISOString().split('T')[0];
        
        // Get all item IDs
        const itemIds = items.map(item => item.id);
        
        // If no items found, return empty result early
        if (itemIds.length === 0) {
            return res.json({
                items: [],
                total: 0,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: 0
            });
        }
        
        const { data: balances } = await supabase
            .from('balances')
            .select('item_id, current_balance, balance_date')
            .in('item_id', itemIds)
            .order('balance_date', { ascending: false });
        const transactionsStartStr = defaultStartDateStr;
        
        // Fetch all transactions for the period in one query
        const { data: transactions } = await supabase
            .from('transactions')
            .select('item_id, transaction_type, quantity, adjustment_type, transaction_date, source_destination, remarks, created_at')
            .in('item_id', itemIds)
            .gte('transaction_date', transactionsStartStr)
            .lte('transaction_date', endDateStr);

        // Fetch latest month-start opening balance markers
        const { data: monthStartMarkers } = await supabase
            .from('transactions')
            .select('id, item_id, transaction_date, quantity, source_destination, remarks, created_at')
            .in('item_id', itemIds)
            .ilike('source_destination', '%Opening Balance%')
            .ilike('remarks', '%Start New Month%')
            .order('created_at', { ascending: false });
        
        const { data: prevTransactions } = await supabase
            .from('transactions')
            .select('item_id, transaction_type, quantity, adjustment_type')
            .in('item_id', itemIds)
            .lte('transaction_date', prevMonthEndStr);
        
        // Process data for each item
        const itemsWithData = items.map(item => {
            // Get latest current balance for item
            const itemBalances = balances?.filter(b => b.item_id === item.id) || [];
            const latestBalance = itemBalances.sort((a, b) => new Date(b.balance_date) - new Date(a.balance_date))[0];
            const current_balance = latestBalance?.current_balance || 0;
            
            // Calculate period totals
            const itemTransactions = transactions?.filter(t => t.item_id === item.id) || [];
            let totalIn = 0;
            let totalOut = 0;

            const itemMonthStart = (monthStartMarkers || []).find(m => m.item_id === item.id);
            const monthStartDate = itemMonthStart ? new Date(itemMonthStart.transaction_date) : null;
            const monthStartCreatedAt = itemMonthStart ? new Date(itemMonthStart.created_at) : null;

            itemTransactions.forEach(tx => {
                // Exclude opening balance entries from period totals
                const isOpeningBalance = (tx.source_destination && tx.source_destination.toLowerCase().includes('opening balance'))
                    || (tx.remarks && tx.remarks.toLowerCase().includes('previous balance'));
                if (isOpeningBalance) return;
                if (itemMonthStart) {
                    const txDate = new Date(tx.transaction_date);
                    if (txDate < monthStartDate) return;
                    if (txDate.getTime() === monthStartDate.getTime()) {
                        const txCreatedAt = new Date(tx.created_at);
                        if (txCreatedAt <= monthStartCreatedAt) return;
                    }
                }

                if (tx.transaction_type === 'IN') {
                    totalIn += parseFloat(tx.quantity);
                } else if (tx.transaction_type === 'OUT') {
                    totalOut += parseFloat(tx.quantity);
                } else if (tx.transaction_type === 'ADJUSTMENT') {
                    if (tx.adjustment_type === 'Over') {
                        totalIn += parseFloat(tx.quantity);
                    } else if (tx.adjustment_type === 'Short') {
                        totalOut += parseFloat(tx.quantity);
                    }
                }
            });
            
            let prevBalance = 0;
            if (itemMonthStart) {
                prevBalance = parseFloat(itemMonthStart.quantity || 0) || 0;
            } else {
                const prevBalanceSnapshot = itemBalances
                    .filter(b => new Date(b.balance_date) <= new Date(prevMonthEndStr))
                    .sort((a, b) => new Date(b.balance_date) - new Date(a.balance_date))[0];
                if (prevBalanceSnapshot) {
                    prevBalance = parseFloat(prevBalanceSnapshot.current_balance) || 0;
                } else {
                    const itemPrevTransactions = prevTransactions?.filter(t => t.item_id === item.id) || [];
                    let prevMonthIn = 0;
                    let prevMonthOut = 0;
                    itemPrevTransactions.forEach(tx => {
                        if (tx.transaction_type === 'IN') {
                            prevMonthIn += parseFloat(tx.quantity);
                        } else if (tx.transaction_type === 'OUT') {
                            prevMonthOut += parseFloat(tx.quantity);
                        } else if (tx.transaction_type === 'ADJUSTMENT') {
                            if (tx.adjustment_type === 'Over') {
                                prevMonthIn += parseFloat(tx.quantity);
                            } else if (tx.adjustment_type === 'Short') {
                                prevMonthOut += parseFloat(tx.quantity);
                            }
                        }
                    });
                    prevBalance = prevMonthIn - prevMonthOut;
                }
            }
            
            const computedCurrent = (parseFloat(prevBalance || 0) + parseFloat(totalIn || 0) - parseFloat(totalOut || 0));
            return {
                ...item,
                current_stock: computedCurrent,
                total_in: totalIn,
                total_out: totalOut,
                prev_balance: prevBalance
            };
        });
        
        res.json({
            items: itemsWithData,
            total: count,
            page: parseInt(page),
            limit: parseInt(limit),
            totalPages: Math.ceil(count / limit)
        });
        
    } catch (error) {
        console.error('Get items with data error:', error);
        res.status(500).json({ error: 'Failed to fetch items with data' });
    }
};

// Get all unique categories
const getCategories = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('items')
            .select('category')
            .eq('status', 'Active')
            .order('category');
        
        if (error) {
            console.error('Get categories error:', error);
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to fetch categories'
            });
        }
        
        // Get unique categories
        const categories = [...new Set(data.map(item => item.category))].filter(Boolean);
        
        res.json({ categories });
        
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to fetch categories'
        });
    }
};

module.exports = {
    getItems,
    getItemById,
    createItem,
    updateItem,
    deleteItem,
    getItemsWithData,
    getCategories
};
