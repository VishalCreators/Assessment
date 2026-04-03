const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');

exports.getSummary = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id); // ✅ FIX

        // Income & Expense summary
        const stats = await Transaction.aggregate([
            { $match: { user: userId } },
            {
                $group: {
                    _id: '$type',
                    total: { $sum: '$amount' }
                }
            }
        ]);

        const income = stats.find(s => s._id === 'income')?.total || 0;
        const expense = stats.find(s => s._id === 'expense')?.total || 0;
        const balance = income - expense;

        // Category-wise totals
        const categoryStats = await Transaction.aggregate([
            { $match: { user: userId } },
            {
                $group: {
                    _id: '$category',
                    total: { $sum: '$amount' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { total: -1 } }
        ]);

        // Recent transactions
        const recentActivity = await Transaction.find({ user: userId }) // works fine
            .sort('-date')
            .limit(5);

        res.json({
            summary: {
                totalIncome: income,
                totalExpenses: expense,
                netBalance: balance
            },
            categoryWise: categoryStats,
            recentActivity
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};