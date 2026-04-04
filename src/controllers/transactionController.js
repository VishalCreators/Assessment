const Transaction = require('../models/Transaction');
const User = require('../models/User');

// GET /api/transactions
// Access: Viewer, Analyst, Admin
// Admin   → sees ALL transactions (full control)
// Analyst → sees ALL transactions (insights/analysis)
// Viewer  → sees only their OWN transactions (data ownership)

exports.getTransactions = async (req, res) => {
    try {
        const reqQuery = { ...req.query };

        // Admin and Analyst see all transactions
        if (req.user.role === 'Viewer') {
            reqQuery.user = req.user.id;
        }

        const removeFields = ['select', 'sort', 'page', 'limit'];
        removeFields.forEach(param => delete reqQuery[param]);

        let queryStr = JSON.stringify(reqQuery);
        queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

        let query = Transaction.find(JSON.parse(queryStr));

        // Field selection
        if (req.query.select) {
            const fields = req.query.select.split(',').join(' ');
            query = query.select(fields);
        }

        // Sorting
        if (req.query.sort) {
            const sortBy = req.query.sort.split(',').join(' ');
            query = query.sort(sortBy);
        } else {
            query = query.sort('-date');
        }

        // Pagination
        const page  = parseInt(req.query.page)  || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip  = (page - 1) * limit;
        query = query.skip(skip).limit(limit);

        const countFilter = req.user.role === 'Viewer' ? { user: req.user.id } : {};
        const total = await Transaction.countDocuments(countFilter);
        const transactions = await query;

        res.json({
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            count: transactions.length,
            data: transactions
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Get Single Transaction 
// GET /api/transactions/:id

exports.getTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id);

        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        //Viewer can only see their own transaction
        if (req.user.role === 'Viewer' && transaction.user.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not allowed to access this transaction' });
        }

        res.json({ data: transaction });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Add Transaction 
// POST /api/transactions
// Access: Admin only

exports.addTransaction = async (req, res) => {
    try {
        const { amount, type, category, user } = req.body;

        // Validate required fields
        if (!amount || !type || !category) {
            return res.status(400).json({ message: 'Amount, type and category are required' });
        }

        if (isNaN(amount) || Number(amount) <= 0) {
            return res.status(400).json({ message: 'Amount must be a positive number' });
        }

        // If Admin provides a user ID → assign to that user
        // If no user provided → assign to Admin themselves
        const targetUserId = user || req.user.id;

        // Validate target user exists
        const targetUser = await User.findById(targetUserId);
        if (!targetUser) {
            return res.status(404).json({ message: 'Target user not found' });
        }

        const transaction = await Transaction.create({
            amount:    Number(amount),
            type,
            category,
            notes:     req.body.notes || '',
            date:      req.body.date  || Date.now(),
            user:      targetUserId,      
            createdBy: req.user.id      
        });

        res.status(201).json({
            message: 'Transaction added successfully',
            data: transaction
        });

    } catch (error) {
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(e => e.message);
            return res.status(400).json({ message: messages.join(', ') });
        }
        res.status(400).json({ message: error.message });
    }
};


// Update Transaction 
// PUT /api/transactions/:id
// Access: Admin only
exports.updateTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id);

        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        // Whitelist updatable fields — prevent overwriting user or createdBy
        const { amount, type, category, date, notes } = req.body;
        const updateData = {};
        if (amount   !== undefined) updateData.amount   = Number(amount);
        if (type     !== undefined) updateData.type     = type;
        if (category !== undefined) updateData.category = category;
        if (date     !== undefined) updateData.date     = date;
        if (notes    !== undefined) updateData.notes    = notes;

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({ message: 'No valid fields to update' });
        }

        const updated = await Transaction.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        res.json({
            message: 'Transaction updated successfully',
            data: updated
        });

    } catch (error) {
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(e => e.message);
            return res.status(400).json({ message: messages.join(', ') });
        }
        res.status(400).json({ message: error.message });
    }
};


//Delete Transaction 
// DELETE /api/transactions/:id
// Access: Admin only
exports.deleteTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id);

        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        await transaction.deleteOne();

        res.json({ message: 'Transaction deleted successfully' });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};