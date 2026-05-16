const mongoose = require('mongoose');

const challengeSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: String, // 'Study', 'Fitness', 'Mental', 'General'
        required: true
    },
    durationDays: {
        type: Number,
        required: true
    },
    startDate: {
        type: Date
    },
    participants: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        joinedAt: {
            type: Date,
            default: Date.now
        },
        progress: {
            type: Number, // days completed or percentage
            default: 0
        },
        completed: {
            type: Boolean,
            default: false
        }
    }],
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Challenge', challengeSchema);
