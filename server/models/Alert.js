const mongoose = require('mongoose');

const alertSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    type: {
        type: String,
        enum: ['info', 'warning', 'success', 'danger'],
        default: 'info'
    },
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        default: 'medium'
    },
    read: {
        type: Boolean,
        default: false
    },
    actionable: {
        type: Boolean,
        default: false
    },
    action: {
        type: { type: String },
        params: mongoose.Schema.Types.Mixed
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Alert', alertSchema);
