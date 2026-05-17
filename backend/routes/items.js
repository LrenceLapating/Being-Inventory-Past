const express = require('express');
const router = express.Router();
const {
    getItems,
    getItemById,
    createItem,
    updateItem,
    deleteItem,
    getItemsWithData,
    getCategories
} = require('../controllers/itemController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const { validateItem } = require('../middleware/validate');

// All routes require authentication
router.use(authenticate);

// Get items with balances and transactions (optimized) - must be before /:id
router.get('/with-data', getItemsWithData);

// Get all unique categories - must be before /:id
router.get('/categories', getCategories);

// Get all items (all roles)
router.get('/', getItems);

// Get single item (all roles)
router.get('/:id', getItemById);

// Create item (Staff and Admin only)
router.post('/', authorize('Staff', 'Admin'), validateItem, createItem);

// Update item (Staff and Admin only)
router.put('/:id', authorize('Staff', 'Admin'), validateItem, updateItem);

// Delete item (Admin only)
router.delete('/:id', authorize('Admin'), deleteItem);

module.exports = router;
