const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: String,
        enum: ['Discipline', 'Intelligence', 'Strength', 'Vitality', 'Perception'],
        required: true
    },
    icon: {
        type: String,
        default: '⚡'
    },
    levelRequired: {
        type: Number,
        default: 1
    },
    rankRequired: {
        type: String,
        enum: ['E', 'D', 'C', 'B', 'A', 'S', 'Monarch', 'National Level'],
        default: 'E'
    },
    statRequirements: {
        strength: { type: Number, default: 0 },
        intelligence: { type: Number, default: 0 },
        vitality: { type: Number, default: 0 },
        perception: { type: Number, default: 0 }
    },
    effects: {
        description: { type: String, default: '' },
        statBoost: {
            stat: String,
            amount: Number
        }
    }
}, { timestamps: true });

module.exports = mongoose.model('Skill', skillSchema);
