const express = require('express');
const router  = express.Router();

const {
    getTransactions,
    getTransaction,
    addTransaction,
    updateTransaction,
    deleteTransaction
} = require('../controllers/transactionController');

const { protect, authorize } = require('../middleware/auth');

router.use(protect);


router.get(  '/',authorize('Viewer', 'Analyst', 'Admin'), getTransactions);
router.post( '/', authorize('Admin'),addTransaction);
router.get(  '/:id', authorize('Viewer', 'Analyst', 'Admin'), getTransaction);
router.put(  '/:id', authorize('Admin'), updateTransaction);
router.delete('/:id', authorize('Admin'), deleteTransaction);

module.exports = router;