const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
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
        enum: ['Common', 'Rare', 'Epic', 'Legendary'],
        default: 'Common'
    },
    module: {
        type: String,
        enum: ['Study', 'Mental', 'Habit', 'Challenge', 'Fitness', 'General'],
        default: 'General'
    },
    condition: {
        type: {
            type: String,
            enum: [
                'level', 'dungeon_clear', 'study_hours', 'habit_streak',
                'shadows', 'guild', 'study_complete', 'mental_streak',
                'habit_challenge', 'fitness_challenge', 'discipline_challenge',
                'mental_checkins', 'workout_count'
            ],
            required: true
        },
        target: { type: Number, required: true }
    },
    rewards: {
        title: String,
        statPoints: { type: Number, default: 0 }
    },
    iconUrl: String
}, { timestamps: true });

module.exports = mongoose.model('Achievement', achievementSchema);
