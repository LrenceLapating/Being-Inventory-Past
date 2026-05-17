const express = require('express');
const router = express.Router();
const {
    createStockIn,
    createStockOut,
    createAdjustment,
    getTransactions,
    deleteTransaction
} = require('../controllers/transactionController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { validateTransaction, validateAdjustment } = require('../middleware/validate');

// All routes require authentication
router.use(authenticate);

// Get all transactions (all roles)
router.get('/', getTransactions);

// Create stock in (Staff and Admin only)
router.post('/in', authorize('Staff', 'Admin'), validateTransaction, createStockIn);

// Create stock out (Staff and Admin only)
router.post('/out', authorize('Staff', 'Admin'), validateTransaction, createStockOut);

// Create adjustment (Staff and Admin only)
router.post('/adjust', authorize('Staff', 'Admin'), validateTransaction, validateAdjustment, createAdjustment);

// Delete transaction (Admin only)
router.delete('/:id', authorize('Admin'), deleteTransaction);

module.exports = router;
