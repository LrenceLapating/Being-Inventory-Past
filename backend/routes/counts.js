const express = require('express');
const router = express.Router();
const {
    getCurrentCounts,
    createPhysicalCount,
    getPhysicalCounts,
    reconcileVariance
} = require('../controllers/countController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');

// All routes require authentication
router.use(authenticate);

// Get current system counts for physical count entry
router.get('/current', getCurrentCounts);

// Get physical count records
router.get('/', getPhysicalCounts);

// Create physical count (Staff and Admin only)
router.post('/', authorize('Staff', 'Admin'), createPhysicalCount);

// Reconcile variance (Staff and Admin only)
router.post('/:id/reconcile', authorize('Staff', 'Admin'), reconcileVariance);

module.exports = router;
