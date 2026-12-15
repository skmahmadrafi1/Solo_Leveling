const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    description: {
        type: String,
        required: true
    },
    rarity: {
        type: String,
        enum: ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'],
        default: 'Common'
    },
    type: {
        type: String,
        enum: ['consumable', 'key', 'badge', 'booster'],
        default: 'consumable'
    },
    icon: {
        type: String,
        default: '🎒'
    },
    effect: {
        type: { type: String, enum: ['xp', 'stat_point', 'streak_saver', 'title'] },
        value: { type: Number, default: 0 },
        titleReward: String
    }
}, { timestamps: true });

module.exports = mongoose.model('Item', itemSchema);
