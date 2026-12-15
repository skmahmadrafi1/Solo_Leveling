const mongoose = require('mongoose');

const studySessionSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true }, // Session title (user-defined)
    subject: { type: String, required: true }, // e.g. "DSA", "MERN"
    topic: { type: String }, // e.g. "Dynamic Programming"
    startTime: { type: Date, default: Date.now },
    endTime: { type: Date, default: Date.now }, // Updated when session ends
    durationMinutes: { type: Number, default: 0 },
    category: { type: String, enum: ['Study', 'Project', 'Reading', 'Revision', 'Deep Work'], default: 'Study' },
    focusScore: { type: Number, min: 1, max: 10 }, // User rated or auto-calculated

    // Pomodoro / Focus details
    sessionType: { type: String, enum: ['Manual', 'Pomodoro', 'FocusMode'], default: 'Manual' },
    pomodorosCompleted: { type: Number, default: 0 },

    notes: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('StudySession', studySessionSchema);
