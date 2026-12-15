const mongoose = require('mongoose');

const bossContributionSchema = new mongoose.Schema({
    boss: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Boss',
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    totalDamage: {
        type: Number,
        default: 0
    },
    attacksCount: {
        type: Number,
        default: 0
    },
    lastAttackAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

bossContributionSchema.index({ boss: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('BossContribution', bossContributionSchema);
