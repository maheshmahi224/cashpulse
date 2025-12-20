const mongoose = require('mongoose');

const receivableSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    customerName: {
        type: String,
        required: true
    },
    invoiceDate: {
        type: Date
    },
    amountDue: {
        type: Number,
        required: true
    },
    expectedPaymentDate: {
        type: Date
    },
    status: {
        type: String,
        enum: ['Pending', 'Paid', 'Overdue'],
        default: 'Pending'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Receivable', receivableSchema);
