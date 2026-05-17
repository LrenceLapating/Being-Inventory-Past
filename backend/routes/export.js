const express = require('express');
const router = express.Router();
const exportController = require('../controllers/exportController');
const { authenticate } = require('../middleware/auth');

// Export routes
router.get('/stock-room', authenticate, exportController.exportStockRoom);
router.get('/cafe-stock', authenticate, exportController.exportCafeStock);

module.exports = router;
