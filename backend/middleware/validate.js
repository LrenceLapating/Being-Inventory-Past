// Validation middleware for different resources

// Validate item data
const validateItem = (req, res, next) => {
    const { item_name, unit, category, reorder_level, status } = req.body;
    const errors = [];
    
    if (!item_name || item_name.trim() === '') {
        errors.push({ field: 'item_name', message: 'Item name is required' });
    }
    
    if (!unit || unit.trim() === '') {
        errors.push({ field: 'unit', message: 'Unit is required' });
    }
    
    if (!category || category.trim() === '') {
        errors.push({ field: 'category', message: 'Category is required' });
    }
    
    if (reorder_level !== undefined && reorder_level !== null) {
        const level = parseFloat(reorder_level);
        if (isNaN(level) || level < 0) {
            errors.push({ field: 'reorder_level', message: 'Reorder level must be a positive number' });
        }
    }
    
    if (status && !['Active', 'Inactive'].includes(status)) {
        errors.push({ field: 'status', message: 'Status must be Active or Inactive' });
    }
    
    if (errors.length > 0) {
        return res.status(400).json({
            error: 'Validation Error',
            details: errors
        });
    }
    
    next();
};

// Validate transaction data
const validateTransaction = (req, res, next) => {
    const { item_id, transaction_date, quantity, transaction_type } = req.body;
    const errors = [];
    
    if (!item_id || item_id.trim() === '') {
        errors.push({ field: 'item_id', message: 'Item ID is required' });
    }
    
    if (!transaction_date) {
        errors.push({ field: 'transaction_date', message: 'Transaction date is required' });
    } else {
        const date = new Date(transaction_date);
        if (isNaN(date.getTime())) {
            errors.push({ field: 'transaction_date', message: 'Invalid date format' });
        }
    }
    
    if (!quantity && quantity !== 0) {
        errors.push({ field: 'quantity', message: 'Quantity is required' });
    } else {
        const qty = parseFloat(quantity);
        if (isNaN(qty) || qty <= 0) {
            errors.push({ field: 'quantity', message: 'Quantity must be a positive number' });
        }
    }
    
    if (transaction_type && !['IN', 'OUT', 'ADJUSTMENT'].includes(transaction_type)) {
        errors.push({ field: 'transaction_type', message: 'Invalid transaction type' });
    }
    
    if (errors.length > 0) {
        return res.status(400).json({
            error: 'Validation Error',
            details: errors
        });
    }
    
    next();
};

// Validate adjustment transaction
const validateAdjustment = (req, res, next) => {
    const { adjustment_type } = req.body;
    const errors = [];
    
    if (!adjustment_type) {
        errors.push({ field: 'adjustment_type', message: 'Adjustment type is required' });
    } else if (!['Over', 'Short'].includes(adjustment_type)) {
        errors.push({ field: 'adjustment_type', message: 'Adjustment type must be Over or Short' });
    }
    
    if (errors.length > 0) {
        return res.status(400).json({
            error: 'Validation Error',
            details: errors
        });
    }
    
    next();
};

// Validate user data
const validateUser = (req, res, next) => {
    const { username, full_name, role, password } = req.body;
    const errors = [];
    const isUpdate = req.method === 'PUT';
    
    if (!isUpdate && (!username || username.trim() === '')) {
        errors.push({ field: 'username', message: 'Username is required' });
    }
    
    if (!isUpdate && (!password || password.length < 6)) {
        errors.push({ field: 'password', message: 'Password must be at least 6 characters' });
    }
    
    if (!full_name || full_name.trim() === '') {
        errors.push({ field: 'full_name', message: 'Full name is required' });
    }
    
    if (role && !['Admin', 'Staff', 'Viewer'].includes(role)) {
        errors.push({ field: 'role', message: 'Role must be Admin, Staff, or Viewer' });
    }
    
    if (errors.length > 0) {
        return res.status(400).json({
            error: 'Validation Error',
            details: errors
        });
    }
    
    next();
};

module.exports = {
    validateItem,
    validateTransaction,
    validateAdjustment,
    validateUser
};
