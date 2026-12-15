const mongoose = require('mongoose');

const bossSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        default: 'The Procrastination King'
    },
    title: {
        type: String,
        default: 'Monarch of Distraction'
    },
    description: {
        type: String,
        default: 'A formidable entity that feeds on unfulfilled goals and lost time. Deal damage by completing real-world study, workout, and discipline activities!'
    },
    maxHp: {
        type: Number,
        default: 10000
    },
    currentHp: {
        type: Number,
        default: 10000
    },
    rewards: {
        xp: { type: Number, default: 2000 },
        title: { type: String, default: 'Demon Slayer' },
        statPoints: { type: Number, default: 10 }
    },
    status: {
        type: String,
        enum: ['active', 'defeated'],
        default: 'active'
    },
    defeatedAt: Date
}, { timestamps: true });

module.exports = mongoose.model('Boss', bossSchema);
