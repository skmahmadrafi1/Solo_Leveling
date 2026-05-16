const mongoose = require('mongoose');

const dungeonSchema = new mongoose.Schema({
    name: { type: String, required: true },
    difficulty: { type: String, enum: ['E', 'D', 'C', 'B', 'A', 'S'], required: true },
    type: { type: String, enum: ['Normal', 'Red Gate', 'Instant', 'Raid'], default: 'Normal' },

    recommendedLevel: { type: Number, default: 1 },
    bossName: { type: String },

    status: { type: String, enum: ['Open', 'Cleared', 'Expired'], default: 'Open' },
    timeLimitMinutes: { type: Number, default: 60 },
    startTime: { type: Date, default: Date.now },
    expiresAt: { type: Date }, // For Gates that disappear

    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    rewards: {
        exp: Number,
        gold: Number,
        lootTable: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Item' }]
    }
}, { timestamps: true });

module.exports = mongoose.model('Dungeon', dungeonSchema);
