const supabase = require('../utils/supabase');

// Get current system counts for all items (for physical count entry)
const getCurrentCounts = async (req, res) => {
    try {
        const { data: items, error } = await supabase
            .from('items')
            .select('id, item_name, unit, category')
            .eq('status', 'Active')
            .order('item_name');
        
        if (error) {
            console.error('Get items error:', error);
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to fetch items'
            });
        }
        
        // Get current balance for each item
        const countsPromises = items.map(async (item) => {
            const { data: balance } = await supabase
                .rpc('get_current_balance', { p_item_id: item.id });
            
            return {
                ...item,
                system_count: balance || 0
            };
        });
        
        const counts = await Promise.all(countsPromises);
        
        res.json({ items: counts });
        
    } catch (error) {
        console.error('Get current counts error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to fetch current counts'
        });
    }
};

// Create physical count records
const createPhysicalCount = async (req, res) => {
    try {
        const { count_date, counts } = req.body;
        
        if (!count_date || !counts || !Array.isArray(counts)) {
            return res.status(400).json({
                error: 'Validation Error',
                message: 'count_date and counts array are required'
            });
        }
        
        const countRecords = counts.map(count => {
            const variance = count.actual_count - count.system_count;
            let variance_status = 'Balanced';
            
            if (variance > 0) {
                variance_status = 'Over';
            } else if (variance < 0) {
                variance_status = 'Short';
            }
            
            return {
                count_date,
                item_id: count.item_id,
                system_count: count.system_count,
                actual_count: count.actual_count,
                variance,
                variance_status,
                counted_by: req.user.id
            };
        });
        
        const { data: physicalCounts, error } = await supabase
            .from('physical_counts')
            .insert(countRecords)
            .select('*, item:items(item_name, unit)');
        
        if (error) {
            console.error('Create physical count error:', error);
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to create physical count'
            });
        }
        
        res.status(201).json({ counts: physicalCounts });
        
    } catch (error) {
        console.error('Create physical count error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to create physical count'
        });
    }
};

// Get physical counts with filters
const getPhysicalCounts = async (req, res) => {
    try {
        const { start_date, end_date, variance_status, is_reconciled } = req.query;
        
        let query = supabase
            .from('physical_counts')
            .select(`
                *,
                item:items(item_name, unit, category),
                user:users!physical_counts_counted_by_fkey(username, full_name)
            `)
            .order('count_date', { ascending: false });
        
        if (start_date) {
            query = query.gte('count_date', start_date);
        }
        
        if (end_date) {
            query = query.lte('count_date', end_date);
        }
        
        if (variance_status) {
            query = query.eq('variance_status', variance_status);
        }
        
        if (is_reconciled !== undefined) {
            query = query.eq('is_reconciled', is_reconciled === 'true');
        }
        
        const { data: counts, error } = await query;
        
        if (error) {
            console.error('Get physical counts error:', error);
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to fetch physical counts'
            });
        }
        
        res.json({ counts });
        
    } catch (error) {
        console.error('Get physical counts error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to fetch physical counts'
        });
    }
};

// Reconcile variance by creating adjustment transaction
const reconcileVariance = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Get physical count record
        const { data: count, error: countError } = await supabase
            .from('physical_counts')
            .select('*')
            .eq('id', id)
            .single();
        
        if (countError || !count) {
            return res.status(404).json({
                error: 'Not Found',
                message: 'Physical count record not found'
            });
        }
        
        if (count.is_reconciled) {
            return res.status(400).json({
                error: 'Bad Request',
                message: 'This variance has already been reconciled'
            });
        }
        
        if (count.variance === 0) {
            return res.status(400).json({
                error: 'Bad Request',
                message: 'No variance to reconcile'
            });
        }
        
        // Create adjustment transaction
        const adjustmentType = count.variance > 0 ? 'Over' : 'Short';
        const adjustmentQty = Math.abs(count.variance);
        
        const { data: transaction, error: txError } = await supabase
            .from('transactions')
            .insert({
                item_id: count.item_id,
                transaction_type: 'ADJUSTMENT',
                transaction_date: count.count_date,
                quantity: adjustmentQty,
                adjustment_type: adjustmentType,
                remarks: `Reconciliation from physical count on ${count.count_date}`,
                created_by: req.user.id
            })
            .select()
            .single();
        
        if (txError) {
            console.error('Create adjustment error:', txError);
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'Failed to create adjustment transaction'
            });
        }
        
        // Mark physical count as reconciled
        const { error: updateError } = await supabase
            .from('physical_counts')
            .update({ is_reconciled: true })
            .eq('id', id);
        
        if (updateError) {
            console.error('Update physical count error:', updateError);
        }
        
        res.json({
            message: 'Variance reconciled successfully',
            transaction
        });
        
    } catch (error) {
        console.error('Reconcile variance error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to reconcile variance'
        });
    }
};

module.exports = {
    getCurrentCounts,
    createPhysicalCount,
    getPhysicalCounts,
    reconcileVariance
};
