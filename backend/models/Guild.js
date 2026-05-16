const mongoose = require('mongoose');

const guildSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    tag: {
        type: String,
        uppercase: true,
        maxlength: 5
    },
    guildMaster: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    level: {
        type: Number,
        default: 1
    },
    experience: {
        type: Number,
        default: 0
    },
    members: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        role: { type: String, enum: ['Member', 'Officer', 'Master'], default: 'Member' },
        joinedAt: { type: Date, default: Date.now },
        contributionPoints: { type: Number, default: 0 }
    }],
    treasury: {
        type: Number,
        default: 0
    },
    maxMembers: {
        type: Number,
        default: 20
    },
    announcement: {
        type: String,
        default: 'Welcome to the guild!'
    },
    description: {
        type: String
    }
}, { timestamps: true });

module.exports = mongoose.model('Guild', guildSchema);
