const supabase = require('../utils/supabase');

// Get all cafe items with data (similar to items/with-data)
exports.getCafeItemsWithData = async (req, res) => {
    try {
        const { category, days = 30 } = req.query;
        
        // Calculate date range
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(days));
        
        // Get cafe items
        let itemsQuery = supabase
            .from('cafe_items')
            .select('*')
            .eq('status', 'Active')
            .order('item_name');
        
        if (category && category !== 'All') {
            itemsQuery = itemsQuery.eq('category', category);
        }
        
        const { data: items, error: itemsError } = await itemsQuery;
        
        if (itemsError) throw itemsError;
        
        if (!items || items.length === 0) {
            return res.json({ items: [] });
        }
        
        const itemIds = items.map(item => item.id);
        
        // Get current balances
        const { data: balances, error: balancesError } = await supabase
            .from('cafe_balances')
            .select('*')
            .in('cafe_item_id', itemIds);
        
        if (balancesError) throw balancesError;
        
        // Get transactions for the period
        const { data: transactions, error: transactionsError } = await supabase
            .from('cafe_transactions')
            .select('*')
            .in('cafe_item_id', itemIds)
            .gte('transaction_date', startDate.toISOString().split('T')[0])
            .lte('transaction_date', endDate.toISOString().split('T')[0]);
        
        if (transactionsError) throw transactionsError;
        
        const today = new Date();
        const firstDayOfCurrentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const lastDayOfPreviousMonth = new Date(firstDayOfCurrentMonth);
        lastDayOfPreviousMonth.setDate(lastDayOfPreviousMonth.getDate() - 1);
        const prevMonthEndStr = lastDayOfPreviousMonth.toISOString().split('T')[0];

        const { data: monthStartMarkers } = await supabase
            .from('cafe_transactions')
            .select('id, cafe_item_id, transaction_date, quantity, source_destination, remarks, created_at')
            .in('cafe_item_id', itemIds)
            .ilike('source_destination', '%Opening Balance%')
            .ilike('remarks', '%Start New Month%')
            .order('created_at', { ascending: false });
        
        const itemsWithData = items.map(item => {
            const itemTransactions = transactions?.filter(t => t.cafe_item_id === item.id) || [];
            const itemBalances = balances?.filter(b => b.cafe_item_id === item.id) || [];

            const itemMonthStart = (monthStartMarkers || []).find(m => m.cafe_item_id === item.id);
            const monthStartDate = itemMonthStart ? new Date(itemMonthStart.transaction_date) : null;
            const monthStartCreatedAt = itemMonthStart ? new Date(itemMonthStart.created_at) : null;

            let totalIn = 0;
            let totalOut = 0;

            itemTransactions.forEach(tx => {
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
                prevBalance = parseFloat(prevBalanceSnapshot?.current_balance || 0) || 0;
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
        
        res.json({ items: itemsWithData });
        
    } catch (error) {
        console.error('Error fetching cafe items:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.startCafeNewMonth = async (req, res) => {
    try {
        const todayStr = new Date().toISOString().split('T')[0];
        const { data: items, error: itemsError } = await supabase
            .from('cafe_items')
            .select('id')
            .eq('status', 'Active');
        if (itemsError) {
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to fetch cafe items'
            });
        }

        const itemIds = (items || []).map(i => i.id);
        if (itemIds.length === 0) {
            return res.status(200).json({ snapshot_date: todayStr, items: 0 });
        }

        const { data: balances } = await supabase
            .from('cafe_balances')
            .select('cafe_item_id, balance_date, current_balance')
            .in('cafe_item_id', itemIds)
            .order('balance_date', { ascending: false });

        const latestByItem = {};
        (balances || []).forEach(b => {
            if (!latestByItem[b.cafe_item_id]) {
                latestByItem[b.cafe_item_id] = b;
            }
        });

        const balanceRecords = [];
        const openingTxs = [];

        itemIds.forEach(id => {
            const current = parseFloat(latestByItem[id]?.current_balance || 0) || 0;
            balanceRecords.push({
                cafe_item_id: id,
                balance_date: todayStr,
                current_balance: current
            });
            openingTxs.push({
                cafe_item_id: id,
                transaction_type: 'IN',
                transaction_date: todayStr,
                quantity: current,
                source_destination: 'Opening Balance',
                remarks: 'Start New Month',
                user_id: req.user.id
            });
        });

        const { error: upsertError } = await supabase
            .from('cafe_balances')
            .upsert(balanceRecords, { onConflict: 'cafe_item_id,balance_date' });
        if (upsertError) {
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to create cafe month snapshot'
            });
        }

        if (openingTxs.length > 0) {
            await supabase
                .from('cafe_transactions')
                .insert(openingTxs);
        }

        return res.status(201).json({ snapshot_date: todayStr, items: itemIds.length });
    } catch (error) {
        console.error('Cafe start new month error:', error);
        return res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to start new month for cafe'
        });
    }
};

// Create or update cafe item (auto-transfer from main inventory)
exports.transferToCafe = async (req, res) => {
    try {
        const { item_name, unit, category, quantity, source_item_id, user_id } = req.body;
        
        // Check if cafe item already exists
        const { data: existingItem, error: checkError } = await supabase
            .from('cafe_items')
            .select('*')
            .eq('item_name', item_name)
            .eq('status', 'Active')
            .single();
        
        let cafeItemId;
        
        if (existingItem) {
            // Item exists, use existing ID
            cafeItemId = existingItem.id;
        } else {
            // Create new cafe item
            const { data: newItem, error: createError } = await supabase
                .from('cafe_items')
                .insert({
                    item_name,
                    unit,
                    category,
                    source_item_id,
                    status: 'Active'
                })
                .select()
                .single();
            
            if (createError) throw createError;
            cafeItemId = newItem.id;
        }
        
        // Create Stock IN transaction for cafe
        const { data: transaction, error: transactionError } = await supabase
            .from('cafe_transactions')
            .insert({
                cafe_item_id: cafeItemId,
                transaction_type: 'IN',
                quantity: parseFloat(quantity),
                transaction_date: new Date().toISOString().split('T')[0],
                source_destination: 'Transfer from Main Inventory',
                user_id
            })
            .select()
            .single();
        
        if (transactionError) throw transactionError;
        
        res.json({ 
            success: true, 
            message: 'Item transferred to cafe stock',
            cafe_item_id: cafeItemId,
            transaction
        });
        
    } catch (error) {
        console.error('Error transferring to cafe:', error);
        res.status(500).json({ error: error.message });
    }
};

// Record cafe stock out
exports.cafeStockOut = async (req, res) => {
    try {
        const { cafe_item_id, quantity, destination, remarks, user_id } = req.body;
        
        // Get cafe item to find source_item_id
        const { data: cafeItem, error: cafeItemError } = await supabase
            .from('cafe_items')
            .select('source_item_id, item_name')
            .eq('id', cafe_item_id)
            .single();
        
        if (cafeItemError) throw cafeItemError;
        
        // Create cafe stock OUT transaction
        const { data: transaction, error: transactionError } = await supabase
            .from('cafe_transactions')
            .insert({
                cafe_item_id,
                transaction_type: 'OUT',
                quantity: parseFloat(quantity),
                transaction_date: new Date().toISOString().split('T')[0],
                source_destination: destination,
                remarks: remarks || `Cafe: ${destination}`,
                user_id
            })
            .select()
            .single();
        
        if (transactionError) throw transactionError;
        
        // Also record in main transaction history if source_item_id exists
        if (cafeItem.source_item_id) {
            const { error: mainTransactionError } = await supabase
                .from('transactions')
                .insert({
                    item_id: cafeItem.source_item_id,
                    transaction_type: 'OUT',
                    quantity: parseFloat(quantity),
                    transaction_date: new Date().toISOString().split('T')[0],
                    source_destination: `Cafe: ${destination}`,
                    remarks: remarks || `Cafe stock out to ${destination}`,
                    user_id
                });
            
            if (mainTransactionError) {
                console.error('Error recording main transaction:', mainTransactionError);
                // Don't fail the whole operation, just log the error
            }
        }
        
        res.json({ 
            success: true, 
            message: 'Cafe stock out recorded',
            transaction
        });
        
    } catch (error) {
        console.error('Error recording cafe stock out:', error);
        res.status(500).json({ error: error.message });
    }
};

// Get cafe categories
exports.getCafeCategories = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('cafe_items')
            .select('category')
            .eq('status', 'Active')
            .order('category');
        
        if (error) throw error;
        
        const categories = [...new Set(data.map(item => item.category))].filter(Boolean);
        
        res.json({ categories });
        
    } catch (error) {
        console.error('Error fetching cafe categories:', error);
        res.status(500).json({ error: error.message });
    }
};


// Update cafe item
exports.updateCafeItem = async (req, res) => {
    try {
        const { id } = req.params;
        const { item_name, unit, category, current_stock } = req.body;
        
        // Update cafe item
        const { data: item, error: itemError } = await supabase
            .from('cafe_items')
            .update({
                item_name,
                unit,
                category,
                updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .select()
            .single();
        
        if (itemError) throw itemError;
        
        // Update current balance if stock changed
        if (current_stock !== undefined) {
            // Get current balance
            const { data: currentBalance } = await supabase
                .from('cafe_balances')
                .select('current_balance')
                .eq('cafe_item_id', id)
                .order('balance_date', { ascending: false })
                .limit(1)
                .single();
            
            const oldStock = currentBalance?.current_balance || 0;
            const newStock = parseFloat(current_stock);
            
            if (oldStock !== newStock) {
                // Create adjustment transaction
                const difference = newStock - oldStock;
                const adjustmentType = difference > 0 ? 'Over' : 'Short';
                
                await supabase
                    .from('cafe_transactions')
                    .insert({
                        cafe_item_id: id,
                        transaction_type: 'ADJUSTMENT',
                        quantity: Math.abs(difference),
                        transaction_date: new Date().toISOString().split('T')[0],
                        source_destination: 'Manual Stock Adjustment',
                        remarks: `Stock adjusted from ${Math.round(oldStock)} to ${Math.round(newStock)}`,
                        adjustment_type: adjustmentType,
                        user_id: req.user.id
                    });
            }
        }
        
        res.json({ 
            success: true, 
            message: 'Cafe item updated successfully',
            item
        });
        
    } catch (error) {
        console.error('Error updating cafe item:', error);
        res.status(500).json({ error: error.message });
    }
};

// Delete cafe item
exports.deleteCafeItem = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Delete cafe item (cascade will delete related transactions and balances)
        const { error } = await supabase
            .from('cafe_items')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        
        res.json({ 
            success: true, 
            message: 'Cafe item deleted successfully'
        });
        
    } catch (error) {
        console.error('Error deleting cafe item:', error);
        res.status(500).json({ error: error.message });
    }
};


// Delete café transaction
exports.deleteCafeTransaction = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Get transaction details before deleting
        const { data: transaction, error: fetchError } = await supabase
            .from('cafe_transactions')
            .select('*')
            .eq('id', id)
            .single();
        
        if (fetchError || !transaction) {
            return res.status(404).json({
                error: 'Not Found',
                details: fetchError ? fetchError.message : 'Transaction not found'
            });
        }
        
        // Delete transaction
        const { error: deleteError } = await supabase
            .from('cafe_transactions')
            .delete()
            .eq('id', id);
            
        if (deleteError) throw deleteError;

        res.json({
            success: true,
            message: 'Transaction deleted successfully',
            transaction
        });

    } catch (error) {
        console.error('Error deleting cafe transaction:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            details: error.message
        });
    }
};

// Add cafe transaction (Manual IN/OUT)
exports.addCafeTransaction = async (req, res) => {
    try {
        const { cafe_item_id, transaction_type, quantity, remarks, transaction_date, source_destination } = req.body;
        
        const { error } = await supabase
            .from('cafe_transactions')
            .insert({
                cafe_item_id,
                transaction_type,
                quantity,
                transaction_date: transaction_date || new Date().toISOString().split('T')[0],
                source_destination: source_destination || 'Manual Edit',
                remarks: remarks || 'Manual adjustment',
                user_id: req.user.id
            });
            
        if (error) throw error;
        
        res.json({ success: true, message: 'Transaction added' });
    } catch (error) {
        console.error('Error adding cafe transaction:', error);
        res.status(500).json({ error: error.message });
    }
};


// Get café transactions
exports.getCafeTransactions = async (req, res) => {
    try {
        const {
            cafe_item_id,
            transaction_type,
            start_date,
            end_date,
            page = 1,
            limit = 50
        } = req.query;
        
        let query = supabase
            .from('cafe_transactions')
            .select(`
                *,
                cafe_stock:cafe_items(item_name, unit, category)
            `, { count: 'exact' });
        
        // Apply filters
        if (cafe_item_id) {
            query = query.eq('cafe_item_id', cafe_item_id);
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
            console.error('Get café transactions error:', error);
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to fetch café transactions'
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
        console.error('Get café transactions error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to fetch café transactions'
        });
    }
};

// Create new cafe item directly
exports.createCafeItem = async (req, res) => {
    try {
        const { item_name, unit, category, reorder_level = 0, status = 'Active' } = req.body;
        
        const { data: item, error } = await supabase
            .from('cafe_items')
            .insert({
                item_name: item_name.trim(),
                unit: unit.trim(),
                category: category.trim(),
                reorder_level: parseFloat(reorder_level),
                status
            })
            .select()
            .single();
        
        if (error) {
            console.error('Create cafe item error:', error);
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to create cafe item'
            });
        }
        
        res.status(201).json(item);
        
    } catch (error) {
        console.error('Create cafe item error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to create cafe item'
        });
    }
};

// Delete café transaction (recalculate current balance like Stock Room)
exports.deleteCafeTransaction = async (req, res) => {
    try {
        const { id } = req.params;

        // Get transaction details before deleting
        const { data: transaction, error: fetchError } = await supabase
            .from('cafe_transactions')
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
            .from('cafe_transactions')
            .delete()
            .eq('id', id);

        if (deleteError) {
            console.error('Delete café transaction error:', deleteError);
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to delete transaction'
            });
        }

        // Adjust current balance for the cafe_item based on deleted transaction
        try {
            const cafeItemId = transaction.cafe_item_id;
            const qty = Math.abs(parseFloat(transaction.quantity || 0)) || 0;
            let delta = 0;
            if ((transaction.transaction_type || '').toUpperCase() === 'IN') {
                delta = -qty; // Removing an IN reduces balance
            } else if ((transaction.transaction_type || '').toUpperCase() === 'OUT') {
                delta = qty; // Removing an OUT increases balance
            } else if ((transaction.transaction_type || '').toUpperCase() === 'ADJUSTMENT') {
                const adj = (transaction.adjustment_type || '').toLowerCase();
                if (adj === 'over') {
                    delta = -qty; // Removing Over reduces balance
                } else if (adj === 'short') {
                    delta = qty; // Removing Short increases balance
                }
            }

            if (cafeItemId && delta !== 0) {
                // Get latest balance row
                const { data: latestBalance } = await supabase
                    .from('cafe_balances')
                    .select('cafe_item_id, balance_date, current_balance')
                    .eq('cafe_item_id', cafeItemId)
                    .order('balance_date', { ascending: false })
                    .limit(1)
                    .single();

                if (latestBalance) {
                    const updatedBalance = (parseFloat(latestBalance.current_balance || 0) + delta);
                    await supabase
                        .from('cafe_balances')
                        .update({ current_balance: updatedBalance })
                        .eq('cafe_item_id', cafeItemId)
                        .eq('balance_date', latestBalance.balance_date);
                } else {
                    // No balance row exists; create one using today
                    const todayStr = new Date().toISOString().split('T')[0];
                    const initialBalance = Math.max(0, delta);
                    await supabase
                        .from('cafe_balances')
                        .insert({ cafe_item_id: cafeItemId, balance_date: todayStr, current_balance: initialBalance });
                }
            }
        } catch (balanceError) {
            console.error('Cafe balance adjust on delete error:', balanceError);
            // Do not fail deletion response if balance update fails
        }

        res.json({
            success: true,
            message: 'Transaction deleted successfully',
            deleted_transaction: transaction
        });

    } catch (error) {
        console.error('Delete café transaction error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to delete transaction'
        });
    }
};
