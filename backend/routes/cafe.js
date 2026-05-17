const express = require('express');
const router = express.Router();
const cafeController = require('../controllers/cafeController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');

// Get cafe items with data (pagination, filters)
router.get('/items/with-data', authenticate, cafeController.getCafeItemsWithData);

// Create new cafe item
router.post('/items', authenticate, authorize('Admin', 'Staff'), cafeController.createCafeItem);

// Transfer item from main inventory to cafe (auto-triggered on Stock OUT)
router.post('/transfer', authenticate, authorize('Admin', 'Staff'), cafeController.transferToCafe);

// Record cafe stock out
router.post('/stock-out', authenticate, authorize('Admin', 'Staff'), cafeController.cafeStockOut);

// Get cafe categories
router.get('/categories', authenticate, cafeController.getCafeCategories);

// Update cafe item
router.put('/items/:id', authenticate, authorize('Admin', 'Staff'), cafeController.updateCafeItem);

// Delete cafe item
router.delete('/items/:id', authenticate, authorize('Admin'), cafeController.deleteCafeItem);

// Get café transactions
router.get('/transactions', authenticate, cafeController.getCafeTransactions);

// Add cafe transaction (Manual IN/OUT)
router.post('/transactions', authenticate, authorize('Admin', 'Staff'), cafeController.addCafeTransaction);

// Delete café transaction
router.delete('/transactions/:id', authenticate, authorize('Admin'), cafeController.deleteCafeTransaction);

// Start new month snapshot for Cafe
router.post('/start-new-month', authenticate, authorize('Admin'), cafeController.startCafeNewMonth);

module.exports = router;
