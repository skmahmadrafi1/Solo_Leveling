const mongoose = require('mongoose');

const questSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    type: {
        type: String,
        enum: ['Daily', 'Weekly', 'Main', 'Hidden', 'Emergency'],
        default: 'Daily'
    },
    difficulty: {
        type: String,
        enum: ['E', 'D', 'C', 'B', 'A', 'S'],
        default: 'E'
    },

    // Goals
    subGoals: [{
        description: { type: String, required: true },
        target: { type: Number, required: true },
        unit: { type: String, default: '' }
    }],

    rewards: {
        exp: { type: Number, default: 10 },
        gold: { type: Number, default: 0 },
        items: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Item' }],
        statPoints: { type: Number, default: 0 }
    },

    penalty: {
        description: { type: String },
        hpLoss: { type: Number, default: 0 }
    }
}, { timestamps: true });

module.exports = mongoose.model('Quest', questSchema);
