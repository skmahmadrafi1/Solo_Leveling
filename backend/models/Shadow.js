const mongoose = require('mongoose');

// Could be embedded in User, but keeping separate for scalability if army grows
const shadowSchema = new mongoose.Schema({
    master: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    originalName: { type: String, required: true }, // Name before extraction
    name: { type: String, required: true }, // Given name (e.g., Igris)
    rank: { type: String, enum: ['Soldier', 'Elite', 'Knight', 'Commander', 'Marshal', 'Grand Marshal'], default: 'Soldier' },
    level: { type: Number, default: 1 },
    experience: { type: Number, default: 0 },

    type: { type: String }, // Mage, Knight, Beast

    stats: {
        power: Number, // Simplified stats for shadows
        defense: Number,
        speed: Number
    },

    isSummoned: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Shadow', shadowSchema);
