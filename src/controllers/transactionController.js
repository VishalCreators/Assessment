const Transaction = require('../models/Transaction');

//Get all transactions (filter + sort + pagination + user security)
exports.getTransactions = async (req, res) => {
    try {
        const reqQuery = { ...req.query };

        // Always filter by logged-in user
        reqQuery.user = req.user.id;

        // Remove special fields
        const removeFields = ['select', 'sort', 'page', 'limit'];
        removeFields.forEach(param => delete reqQuery[param]);

        // Advanced filtering
        let queryStr = JSON.stringify(reqQuery);
        queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

        let query = Transaction.find(JSON.parse(queryStr));

        // Select fields
        if (req.query.select) {
            const fields = req.query.select.split(',').join(' ');
            query = query.select(fields);
        }

        // Sort
        if (req.query.sort) {
            const sortBy = req.query.sort.split(',').join(' ');
            query = query.sort(sortBy);
        } else {
            query = query.sort('-date');
        }

        // Pagination
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 5;
        const skip = (page - 1) * limit;

        query = query.skip(skip).limit(limit);

        const transactions = await query;

        res.json({
            page,
            count: transactions.length,
            data: transactions
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Get single transaction
exports.getTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id);

        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        // Ownership check
        if (transaction.user.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not allowed' });
        }

        res.json(transaction);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Add transaction
exports.addTransaction = async (req, res) => {
    try {
        const { amount, type, category } = req.body;

        if (!amount || !type || !category) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const transaction = await Transaction.create({
            ...req.body,
            user: req.user.id
        });

        res.status(201).json(transaction);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};


// Update transaction
exports.updateTransaction = async (req, res) => {
    try {
        let transaction = await Transaction.findById(req.params.id);

        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        // Ownership check
        if (transaction.user.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not allowed' });
        }

        transaction = await Transaction.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.json(transaction);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};


// Delete transaction
exports.deleteTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id);

        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        // Ownership check
        if (transaction.user.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not allowed' });
        }

        await transaction.deleteOne();

        res.json({ message: 'Deleted successfully' });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};