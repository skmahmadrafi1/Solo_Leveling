const mongoose = require('mongoose');

const mentalLogSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    },
    // Core Metrics (1-10)
    mood: { type: Number, required: true, min: 1, max: 10 },
    stressLevel: { type: Number, min: 1, max: 10 },
    energyLevel: { type: Number, min: 1, max: 10 },
    motivationLevel: { type: Number, min: 1, max: 10 },
    anxietyLevel: { type: Number, min: 1, max: 10 },
    confidenceScore: { type: Number, min: 1, max: 10 },

    // Qualitative
    journalEntry: { type: String }, // Encrypted (conceptually)
    triggers: [{ type: String }], // For negative states
    activities: [{ type: String }], // What helped?
    gratitude: { type: String }
}, {
    timestamps: true
});

module.exports = mongoose.model('MentalLog', mentalLogSchema);
