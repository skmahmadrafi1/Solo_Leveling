const mongoose = require('mongoose');

const workoutLogSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    },
    type: {
        type: String, // 'Home', 'Gym', 'Cardio', 'Other'
        required: true
    },
    level: {
        type: String, // 'Beginner', 'Intermediate', 'Advanced'
        default: 'Beginner'
    },
    durationMinutes: {
        type: Number,
        required: true
    },
    exercises: [{
        name: String,
        sets: Number,
        reps: Number,
        weight: Number // optional
    }],
    notes: {
        type: String
    },
    waterIntakeLitres: {
        type: Number,
        default: 0
    },
    sleepHours: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('WorkoutLog', workoutLogSchema);
