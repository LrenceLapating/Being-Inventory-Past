const supabase = require('../utils/supabase');

// Get current balances for all items
const getBalances = async (req, res) => {
    try {
        // Get latest balance for each item
        const { data: items, error } = await supabase
            .from('items')
            .select(`
                id,
                item_name,
                unit,
                category,
                reorder_level,
                status
            `)
            .eq('status', 'Active')
            .order('item_name');
        
        if (error) {
            console.error('Get items error:', error);
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to fetch balances'
            });
        }
        
        // Get current balance for each item
        const balancesPromises = items.map(async (item) => {
            const { data: balance } = await supabase
                .rpc('get_current_balance', { p_item_id: item.id });
            
            return {
                ...item,
                current_balance: balance || 0
            };
        });
        
        const balances = await Promise.all(balancesPromises);
        
        res.json({ balances });
        
    } catch (error) {
        console.error('Get balances error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to fetch balances'
        });
    }
};

// Get balance history for specific item
const getItemBalanceHistory = async (req, res) => {
    try {
        const { itemId } = req.params;
        const { start_date, end_date, limit = 30 } = req.query;
        
        let query = supabase
            .from('balances')
            .select('*')
            .eq('item_id', itemId)
            .order('balance_date', { ascending: false })
            .limit(parseInt(limit));
        
        if (start_date) {
            query = query.gte('balance_date', start_date);
        }
        
        if (end_date) {
            query = query.lte('balance_date', end_date);
        }
        
        const { data: balances, error } = await query;
        
        if (error) {
            console.error('Get balance history error:', error);
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to fetch balance history'
            });
        }
        
        // Get item info
        const { data: item } = await supabase
            .from('items')
            .select('item_name, unit, category')
            .eq('id', itemId)
            .single();
        
        res.json({
            item,
            balances
        });
        
    } catch (error) {
        console.error('Get balance history error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to fetch balance history'
        });
    }
};

// Get items with low stock (OPTIMIZED)
const getLowStockItems = async (req, res) => {
    try {
        // Get all active items
        const { data: items, error } = await supabase
            .from('items')
            .select('id, item_name, unit, category, reorder_level')
            .eq('status', 'Active');
        
        if (error) {
            console.error('Get items error:', error);
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to fetch low stock items'
            });
        }
        
        if (!items || items.length === 0) {
            return res.json({ lowStockItems: [] });
        }
        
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
        
        // Filter low stock items
        const lowStockItems = items
            .map(item => {
                const currentBalance = balanceMap[item.id] || 0;
                if (currentBalance < item.reorder_level) {
                    return {
                        ...item,
                        current_balance: currentBalance,
                        shortage: item.reorder_level - currentBalance
                    };
                }
                return null;
            })
            .filter(item => item !== null);
        
        res.json({ lowStockItems });
        
    } catch (error) {
        console.error('Get low stock items error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to fetch low stock items'
        });
    }
};

const startNewMonth = async (req, res) => {
    try {
        const todayStr = new Date().toISOString().split('T')[0];
        const { data: items, error } = await supabase
            .from('items')
            .select('id')
            .eq('status', 'Active');
        if (error) {
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to fetch items'
            });
        }
        const balanceRecords = [];
        const openingTxs = [];
        const chunkSize = 50;
        for (let i = 0; i < (items || []).length; i += chunkSize) {
            const chunk = items.slice(i, i + chunkSize);
            const results = await Promise.all(
                chunk.map(item => supabase.rpc('get_current_balance', { p_item_id: item.id }))
            );
            results.forEach((res, idx) => {
                const itemId = chunk[idx].id;
                const current = res?.data || 0;
                balanceRecords.push({
                    item_id: itemId,
                    balance_date: todayStr,
                    current_balance: current || 0
                });
                openingTxs.push({
                    item_id: itemId,
                    transaction_type: 'IN',
                    transaction_date: todayStr,
                    quantity: current || 0,
                    source_destination: 'Opening Balance',
                    remarks: 'Start New Month',
                    created_by: req.user.id
                });
            });
        }
        if (balanceRecords.length === 0) {
            return res.status(200).json({
                snapshot_date: todayStr,
                items: 0
            });
        }
        const { error: insertError } = await supabase
            .from('balances')
            .upsert(balanceRecords, { onConflict: 'item_id,balance_date' });
        if (insertError) {
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to create month snapshot'
            });
        }
        if (openingTxs.length > 0) {
            await supabase
                .from('transactions')
                .insert(openingTxs);
        }
        return res.status(201).json({
            snapshot_date: todayStr,
            items: (items || []).length
        });
    } catch (error) {
        console.error('Start new month error:', error);
        return res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to start new month'
        });
    }
};

module.exports = {
    getBalances,
    getItemBalanceHistory,
    getLowStockItems,
    startNewMonth
};
