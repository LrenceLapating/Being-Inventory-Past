const supabase = require('../utils/supabase');

// Create stock in transaction
const createStockIn = async (req, res) => {
    try {
        const { item_id, transaction_date, quantity, source_destination, remarks } = req.body;
        
        // Verify item exists and get item details
        const { data: item, error: itemError } = await supabase
            .from('items')
            .select('id, item_name, unit, status')
            .eq('id', item_id)
            .single();
        
        if (itemError || !item) {
            return res.status(404).json({
                error: 'Not Found',
                message: 'Item not found'
            });
        }
        
        if (item.status !== 'Active') {
            return res.status(400).json({
                error: 'Bad Request',
                message: 'Cannot create transaction for inactive item'
            });
        }
        
        // Create transaction with item name and unit preserved
        const { data: transaction, error } = await supabase
            .from('transactions')
            .insert({
                item_id,
                item_name: item.item_name,
                item_unit: item.unit,
                transaction_type: 'IN',
                transaction_date,
                quantity: parseFloat(quantity),
                source_destination,
                remarks,
                created_by: req.user.id
            })
            .select('*, item:items(item_name, unit)')
            .single();
        
        if (error) {
            console.error('Create stock in error:', error);
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to create stock in transaction'
            });
        }
        
        // Get updated balance
        const { data: balance } = await supabase
            .from('balances')
            .select('current_balance')
            .eq('item_id', item_id)
            .eq('balance_date', transaction_date)
            .single();
        
        res.status(201).json({
            transaction,
            current_balance: balance?.current_balance || 0
        });
        
    } catch (error) {
        console.error('Create stock in error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to create stock in transaction'
        });
    }
};

// Create stock out transaction
const createStockOut = async (req, res) => {
    try {
        const { item_id, transaction_date, quantity, source_destination, remarks } = req.body;
        
        // Verify item exists and get item details
        const { data: item, error: itemError } = await supabase
            .from('items')
            .select('id, item_name, unit, category, status')
            .eq('id', item_id)
            .single();
        
        if (itemError || !item) {
            return res.status(404).json({
                error: 'Not Found',
                message: 'Item not found'
            });
        }
        
        if (item.status !== 'Active') {
            return res.status(400).json({
                error: 'Bad Request',
                message: 'Cannot create transaction for inactive item'
            });
        }
        
        // Get current balance
        const { data: balance } = await supabase
            .from('balances')
            .select('current_balance')
            .eq('item_id', item_id)
            .order('balance_date', { ascending: false })
            .limit(1)
            .single();
        
        const currentBalance = balance?.current_balance || 0;
        const requestedQty = parseFloat(quantity);
        
        // Check if sufficient stock (warning only, allow transaction)
        let warning = null;
        if (requestedQty > currentBalance) {
            warning = `Insufficient stock. Current balance: ${currentBalance}, Requested: ${requestedQty}`;
        }
        
        // Create transaction with item name and unit preserved
        const { data: transaction, error } = await supabase
            .from('transactions')
            .insert({
                item_id,
                item_name: item.item_name,
                item_unit: item.unit,
                transaction_type: 'OUT',
                transaction_date,
                quantity: requestedQty,
                source_destination,
                remarks,
                created_by: req.user.id
            })
            .select('*, item:items(item_name, unit)')
            .single();
        
        if (error) {
            console.error('Create stock out error:', error);
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to create stock out transaction'
            });
        }
        
        // Get updated balance
        const { data: newBalance } = await supabase
            .from('balances')
            .select('current_balance')
            .eq('item_id', item_id)
            .eq('balance_date', transaction_date)
            .single();
        
        // AUTO-TRANSFER TO CAFE STOCK
        // When stock is OUT from main inventory, automatically transfer IN to cafe
        try {
            // Check if cafe item exists
            const { data: existingCafeItem } = await supabase
                .from('cafe_items')
                .select('id')
                .eq('item_name', item.item_name)
                .eq('status', 'Active')
                .single();
            
            let cafeItemId;
            
            if (existingCafeItem) {
                cafeItemId = existingCafeItem.id;
            } else {
                // Create new cafe item
                const { data: newCafeItem } = await supabase
                    .from('cafe_items')
                    .insert({
                        item_name: item.item_name,
                        unit: item.unit,
                        category: item.category || 'Other',
                        source_item_id: item_id,
                        status: 'Active'
                    })
                    .select()
                    .single();
                
                cafeItemId = newCafeItem?.id;
            }
            
            // Create Stock IN transaction for cafe
            if (cafeItemId) {
                await supabase
                    .from('cafe_transactions')
                    .insert({
                        cafe_item_id: cafeItemId,
                        transaction_type: 'IN',
                        quantity: requestedQty,
                        transaction_date,
                        source_destination: 'Auto-transfer from Main Inventory',
                        remarks: `Stock OUT from main inventory: ${source_destination}`,
                        user_id: req.user.id
                    });
            }
        } catch (cafeError) {
            console.error('Cafe auto-transfer error:', cafeError);
            // Don't fail the main transaction if cafe transfer fails
        }
        
        res.status(201).json({
            transaction,
            current_balance: newBalance?.current_balance || 0,
            warning,
            cafe_transferred: true
        });
        
    } catch (error) {
        console.error('Create stock out error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to create stock out transaction'
        });
    }
};

// Create adjustment transaction
const createAdjustment = async (req, res) => {
    try {
        const { item_id, transaction_date, quantity, adjustment_type, remarks } = req.body;
        
        // Verify item exists
        const { data: item, error: itemError } = await supabase
            .from('items')
            .select('id, item_name, status')
            .eq('id', item_id)
            .single();
        
        if (itemError || !item) {
            return res.status(404).json({
                error: 'Not Found',
                message: 'Item not found'
            });
        }
        
        // Create transaction
        const { data: transaction, error } = await supabase
            .from('transactions')
            .insert({
                item_id,
                transaction_type: 'ADJUSTMENT',
                transaction_date,
                quantity: parseFloat(quantity),
                adjustment_type,
                remarks,
                created_by: req.user.id
            })
            .select('*, item:items(item_name, unit)')
            .single();
        
        if (error) {
            console.error('Create adjustment error:', error);
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to create adjustment transaction'
            });
        }
        
        // Get updated balance
        const { data: balance } = await supabase
            .from('balances')
            .select('current_balance')
            .eq('item_id', item_id)
            .eq('balance_date', transaction_date)
            .single();
        
        res.status(201).json({
            transaction,
            current_balance: balance?.current_balance || 0
        });
        
    } catch (error) {
        console.error('Create adjustment error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to create adjustment transaction'
        });
    }
};

// Get all transactions with filters
const getTransactions = async (req, res) => {
    try {
        const {
            item_id,
            transaction_type,
            start_date,
            end_date,
            page = 1,
            limit = 50
        } = req.query;
        
        let query = supabase
            .from('transactions')
            .select(`
                *,
                item:items(item_name, unit, category),
                user:users!transactions_created_by_fkey(username, full_name)
            `, { count: 'exact' });
        
        // Apply filters
        if (item_id) {
            query = query.eq('item_id', item_id);
        }
        
        if (transaction_type) {
            query = query.eq('transaction_type', transaction_type);
        }
        
        if (start_date) {
            query = query.gte('transaction_date', start_date);
        }
        
        if (end_date) {
            query = query.lte('transaction_date', end_date);
        }
        
        // Apply pagination
        const offset = (page - 1) * limit;
        query = query.range(offset, offset + limit - 1);
        
        // Order by date descending
        query = query.order('transaction_date', { ascending: false })
                     .order('created_at', { ascending: false });
        
        const { data: transactions, error, count } = await query;
        
        if (error) {
            console.error('Get transactions error:', error);
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to fetch transactions'
            });
        }
        
        res.json({
            transactions,
            total: count,
            page: parseInt(page),
            limit: parseInt(limit),
            totalPages: Math.ceil(count / limit)
        });
        
    } catch (error) {
        console.error('Get transactions error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to fetch transactions'
        });
    }
};

module.exports = {
    createStockIn,
    createStockOut,
    createAdjustment,
    getTransactions
};

// Delete transaction
const deleteTransaction = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Get transaction details before deleting
        const { data: transaction, error: fetchError } = await supabase
            .from('transactions')
            .select('*')
            .eq('id', id)
            .single();
        
        if (fetchError || !transaction) {
            return res.status(404).json({
                error: 'Not Found',
                message: 'Transaction not found'
            });
        }
        
        // Delete the transaction
        const { error: deleteError } = await supabase
            .from('transactions')
            .delete()
            .eq('id', id);
        
        if (deleteError) {
            console.error('Delete transaction error:', deleteError);
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to delete transaction'
            });
        }

        // Adjust current balance for the item based on deleted transaction
        try {
            const itemId = transaction.item_id;
            const qty = Math.abs(parseFloat(transaction.quantity || 0)) || 0;
            let delta = 0;
            if (transaction.transaction_type === 'IN') {
                delta = -qty; // Removing an IN reduces balance
            } else if (transaction.transaction_type === 'OUT') {
                delta = qty; // Removing an OUT increases balance
            } else if (transaction.transaction_type === 'ADJUSTMENT') {
                if (transaction.adjustment_type === 'Over') {
                    delta = -qty; // Removing Over reduces balance
                } else if (transaction.adjustment_type === 'Short') {
                    delta = qty; // Removing Short increases balance
                }
            }

            if (itemId && delta !== 0) {
                // Get latest balance row
                const { data: latestBalance } = await supabase
                    .from('balances')
                    .select('item_id, balance_date, current_balance')
                    .eq('item_id', itemId)
                    .order('balance_date', { ascending: false })
                    .limit(1)
                    .single();

                if (latestBalance) {
                    const updatedBalance = (parseFloat(latestBalance.current_balance || 0) + delta);
                    await supabase
                        .from('balances')
                        .update({ current_balance: updatedBalance })
                        .eq('item_id', itemId)
                        .eq('balance_date', latestBalance.balance_date);
                } else {
                    // No balance row exists; create one using today
                    const todayStr = new Date().toISOString().split('T')[0];
                    const initialBalance = Math.max(0, delta);
                    await supabase
                        .from('balances')
                        .insert({ item_id: itemId, balance_date: todayStr, current_balance: initialBalance });
                }
            }
        } catch (balanceError) {
            console.error('Balance adjust on delete error:', balanceError);
            // Do not fail deletion response if balance update fails
        }
        
        res.json({
            message: 'Transaction deleted successfully',
            deleted_transaction: transaction
        });
        
    } catch (error) {
        console.error('Delete transaction error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to delete transaction'
        });
    }
};

module.exports = {
    createStockIn,
    createStockOut,
    createAdjustment,
    getTransactions,
    deleteTransaction
};
