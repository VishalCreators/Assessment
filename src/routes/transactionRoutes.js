const express = require('express');
const router = express.Router();

const {
    getTransactions,
    getTransaction,
    addTransaction,
    updateTransaction,
    deleteTransaction,
} = require('../controllers/transactionController');

const { protect, authorize } = require('../middleware/auth');

router.use(protect);

// Get all transactions (Viewer, Analyst, Admin)
router.get('/', authorize('Viewer', 'Analyst', 'Admin'), getTransactions);

// Add transaction (Admin only)
router.post('/', authorize('Admin'), addTransaction);

router.get('/:id', authorize('Viewer', 'Analyst', 'Admin'), getTransaction);

// Update transaction (Admin only)
router.put('/:id', authorize('Admin'), updateTransaction);

// Delete transaction (Admin only)
router.delete('/:id', authorize('Admin'), deleteTransaction);

module.exports = router;