const mongoose = require('mongoose');

const studySessionSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true }, // Session title (user-defined)
    subject: { type: String, required: true }, // e.g. "DSA", "MERN"
    topic: { type: String }, // e.g. "Dynamic Programming"
    startTime: { type: Date, required: true },
    endTime: { type: Date }, // Updated when session ends
    durationMinutes: { type: Number, default: 0 },
    category: { type: String, enum: ['Study', 'Project', 'Reading', 'Revision'], default: 'Study' },
    focusScore: { type: Number, min: 1, max: 10 }, // User rated or auto-calculated

    // Pomodoro details
    sessionType: { type: String, enum: ['Manual', 'Pomodoro'], default: 'Manual' },
    pomodorosCompleted: { type: Number, default: 0 },

    notes: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('StudySession', studySessionSchema);
