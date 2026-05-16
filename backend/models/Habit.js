const mongoose = require('mongoose');

const activeHabitSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true }, // e.g. "Cold Shower", "No Social Media"
    type: { type: String, enum: ['Good', 'Bad'], default: 'Good' },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard', 'Hell'], default: 'Medium' },

    // Streak logic
    currentStreak: { type: Number, default: 0 },
    maxStreak: { type: Number, default: 0 },
    lastCompletedDate: { type: Date },

    // For 'Bad' habits (Addiction control) - Days CLEAN
    isRelapseTracker: { type: Boolean, default: false },
    cleanDate: { type: Date }, // Start date of being clean
    relapseHistory: [{ date: Date, trigger: String, intensity: Number }],

    // Challenge integration
    linkedChallenges: [{ type: mongoose.Schema.Types.ObjectId, ref: 'DisciplineChallenge' }],
    completionLog: [{
        date: { type: Date, required: true },
        completed: { type: Boolean, required: true }
    }],

    isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Habit', activeHabitSchema);
