const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');

// GET /api/dashboard/summary

exports.getSummary = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id);

        const isFullAccess = req.user.role === 'Admin' || req.user.role === 'Analyst';

        const matchStage = isFullAccess
            ? { $match: {} }                // Admin and Analyst see all data
            : { $match: { user: userId } }; // Viewer sees only their own data


        // Total income & expense + net balance
        const typeStats = await Transaction.aggregate([
            matchStage,
            {
                $group: {
                    _id:   '$type',
                    total: { $sum: '$amount' }
                }
            }
        ]);

        const totalIncome   = typeStats.find(s => s._id === 'income')?.total  || 0;
        const totalExpenses = typeStats.find(s => s._id === 'expense')?.total || 0;
        const netBalance    = totalIncome - totalExpenses;

        // Category-wise totals (separated by type)
        const categoryWise = await Transaction.aggregate([
            matchStage,
            {
                $group: {
                    _id: {
                        category: '$category',
                        type:     '$type'
                    },
                    total: { $sum: '$amount' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { total: -1 } }
        ]);

        // Monthly trends (last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyMatchStage = isFullAccess
            ? { $match: { date: { $gte: sixMonthsAgo } } }
            : { $match: { user: userId, date: { $gte: sixMonthsAgo } } };

        const monthlyTrends = await Transaction.aggregate([
            monthlyMatchStage,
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
        const recentFilter = isFullAccess ? {} : { user: userId };
        const recentActivity = await Transaction.find(recentFilter)
            .sort('-date')
            .limit(5)
            .select('amount type category date notes user');

        // Total transaction count
        const totalTransactions = await Transaction.countDocuments(
            isFullAccess ? {} : { user: userId }
        );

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