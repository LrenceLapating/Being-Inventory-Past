const supabase = require('../utils/supabase');

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
    try {
        const { start_date, end_date, days } = req.query;
        
        let startDate, endDate;
        
        if (days) {
            // Use days parameter from frontend
            endDate = new Date();
            startDate = new Date();
            startDate.setDate(startDate.getDate() - parseInt(days));
        } else if (start_date && end_date) {
            startDate = new Date(start_date);
            endDate = new Date(end_date);
        } else {
            // Default to last 30 days
            endDate = new Date();
            startDate = new Date();
            startDate.setDate(startDate.getDate() - 30);
        }
        
        // Get total number of active items
        const { count: totalItems } = await supabase
            .from('items')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'Active');
        
        // Get total stock in for selected period
        const { data: stockInData } = await supabase
            .from('transactions')
            .select('quantity')
            .eq('transaction_type', 'IN')
            .gte('transaction_date', startDate.toISOString().split('T')[0])
            .lte('transaction_date', endDate.toISOString().split('T')[0]);
        
        const totalStockIn = stockInData?.reduce((sum, tx) => sum + parseFloat(tx.quantity), 0) || 0;
        
        // Get total stock out for selected period
        const { data: stockOutData } = await supabase
            .from('transactions')
            .select('quantity')
            .eq('transaction_type', 'OUT')
            .gte('transaction_date', startDate.toISOString().split('T')[0])
            .lte('transaction_date', endDate.toISOString().split('T')[0]);
        
        const totalStockOut = stockOutData?.reduce((sum, tx) => sum + parseFloat(tx.quantity), 0) || 0;
        
        // Get top 5 most used items (highest stock out)
        const { data: topItems } = await supabase
            .from('transactions')
            .select('item_id, quantity, item:items(item_name, unit, category)')
            .eq('transaction_type', 'OUT')
            .gte('transaction_date', startDate.toISOString().split('T')[0])
            .lte('transaction_date', endDate.toISOString().split('T')[0]);
        
        // Aggregate by item
        const itemTotals = {};
        topItems?.forEach(tx => {
            if (!itemTotals[tx.item_id]) {
                itemTotals[tx.item_id] = {
                    item_id: tx.item_id,
                    item_name: tx.item?.item_name || 'Unknown',
                    unit: tx.item?.unit || 'N/A',
                    category: tx.item?.category || 'N/A',
                    total_used: 0
                };
            }
            itemTotals[tx.item_id].total_used += parseFloat(tx.quantity);
        });
        
        const topItemsArray = Object.values(itemTotals)
            .sort((a, b) => b.total_used - a.total_used)
            .slice(0, 5);
        
        // Get low stock items (OPTIMIZED - batch query)
        const { data: items } = await supabase
            .from('items')
            .select('id, item_name, category, unit, reorder_level')
            .eq('status', 'Active');
        
        const lowStockItems = [];
        if (items && items.length > 0) {
            // Get all balances in ONE query
            const itemIds = items.map(item => item.id);
            const { data: balances } = await supabase
                .from('balances')
                .select('item_id, current_balance')
                .in('item_id', itemIds)
                .order('balance_date', { ascending: false });
            
            // Create a map of item_id to current_balance
            const balanceMap = {};
            balances?.forEach(b => {
                if (!balanceMap[b.item_id]) {
                    balanceMap[b.item_id] = b.current_balance;
                }
            });
            
            // Collect low stock items
            items.forEach(item => {
                const currentBalance = balanceMap[item.id] || 0;
                if (currentBalance < item.reorder_level) {
                    lowStockItems.push({
                        ...item,
                        current_balance: currentBalance
                    });
                }
            });
        }
        
        res.json({
            totalItems: totalItems || 0,
            totalStockIn,
            totalStockOut,
            topItems: topItemsArray,
            lowStock: {
                count: lowStockItems.length,
                lowStockItems: lowStockItems
            }
        });
        
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to fetch dashboard statistics'
        });
    }
};

module.exports = { getDashboardStats };
