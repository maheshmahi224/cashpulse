const mongoose = require('mongoose');

const userSchema = mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String, // Simple auth as requested, will store plain/hashed later
        required: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('User', userSchema);
