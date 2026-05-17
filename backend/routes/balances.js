const express = require('express');
const router = express.Router();
const {
    getBalances,
    getItemBalanceHistory,
    getLowStockItems,
    startNewMonth
} = require('../controllers/balanceController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');

// All routes require authentication
router.use(authenticate);

// Get current balances for all items
router.get('/', getBalances);

// Get balance history for specific item
router.get('/:itemId', getItemBalanceHistory);

// Get items with low stock
router.get('/low-stock/alert', getLowStockItems);

// Start new month snapshot
router.post('/start-new-month', authorize('Admin'), startNewMonth);

module.exports = router;
