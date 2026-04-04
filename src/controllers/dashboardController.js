const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');

// GET /api/dashboard/summary
// Access: Viewer, Analyst, Admin
// Viewer sees their own data

exports.getSummary = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id);

        const matchUser = { $match: { user: userId } };

        // Total income & expense + net balance 
        const typeStats = await Transaction.aggregate([
            matchUser,
            {
                $group: {
                    _id: '$type',
                    total: { $sum: '$amount' }
                }
            }
        ]);

        const totalIncome   = typeStats.find(s => s._id === 'income')?.total  || 0;
        const totalExpenses = typeStats.find(s => s._id === 'expense')?.total || 0;
        const netBalance    = totalIncome - totalExpenses;

        // Category-wise totals 
        const categoryWise = await Transaction.aggregate([
            matchUser,
            {
                $group: {
                    _id:   '$category',
                    total: { $sum: '$amount' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { total: -1 } }
        ]);

        // Monthly trends (last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyTrends = await Transaction.aggregate([
            {
                $match: {
                    user: userId,
                    date: { $gte: sixMonthsAgo }
                }
            },
            {
                $group: {
                    _id: {
                        year:  { $year: '$date' },
                        month: { $month: '$date' },
                        type:  '$type'
                    },
                    total: { $sum: '$amount' }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
        ]);

        // Recent 5 transactions
        const recentActivity = await Transaction.find({ user: userId })
            .sort('-date')
            .limit(5)
            .select('amount type category date notes');

        // Total transaction count 
        const totalTransactions = await Transaction.countDocuments({ user: userId });

        res.json({
            summary: {
                totalIncome,
                totalExpenses,
                netBalance,
                totalTransactions
            },
            categoryWise,
            monthlyTrends,
            recentActivity
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};