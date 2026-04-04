const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User is required']
    },

    amount: {
        type: Number,
        required: [true, 'Amount is required'],
        min: [0, 'Amount cannot be negative']
    },

    type: {
        type: String,
        enum: ['income', 'expense'],
        required: [true, 'Type must be income or expense']
    },

    category: {
        type: String,
        required: [true, 'Category is required'],
        trim: true
    },

    date: {
        type: Date,
        default: Date.now
    },

    notes: {
        type: String,
        trim: true,
        default: ''
    },

    // Audit trail — who created this record
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Transaction', transactionSchema);