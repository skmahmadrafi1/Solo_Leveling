const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 3
    },
    email: {
        type: String,
        required: true,
        unique: true,
        match: [
            /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
            'Please add a valid email'
        ]
    },
    password: { type: String, required: true, minlength: 6 },
    role: {
        type: String,
        enum: ['user', 'moderator', 'admin'],
        default: 'user'
    },

    // --- HUNTER CORE (1-30) ---
    hunterName: { type: String }, // Custom avatar name?
    avatarUrl: { type: String, default: '' },

    rank: {
        type: String,
        enum: ['Beginner', 'E', 'D', 'C', 'B', 'A', 'S', 'Monarch', 'National Level'],
        default: 'E'
    },
    rankHistory: [{
        rank: String,
        achievedAt: { type: Date, default: Date.now }
    }],
    level: { type: Number, default: 1 },
    experience: { type: Number, default: 0 },
    experienceToNextLevel: { type: Number, default: 100 },

    // Stats
    stats: {
        strength: { type: Number, default: 10 },
        agility: { type: Number, default: 10 },
        intelligence: { type: Number, default: 10 },
        vitality: { type: Number, default: 10 },
        perception: { type: Number, default: 10 }, // "Sense"
        luck: { type: Number, default: 1 }, // Hidden stat often
        availablePoints: { type: Number, default: 0 }
    },

    // Resources
    hp: { current: { type: Number, default: 100 }, max: { type: Number, default: 100 } },
    mp: { current: { type: Number, default: 50 }, max: { type: Number, default: 50 } },
    fatigue: { type: Number, default: 0 }, // 0-100%

    // Job / Class
    jobClass: {
        type: String,
        default: 'None', // E.g., Necromancer, Shadow Monarch
        enum: ['None', 'Fighter', 'Mage', 'Assassin', 'Tank', 'Healer', 'Necromancer', 'Shadow Monarch']
    },

    title: { type: String, default: 'The Weakest' },
    titlesUnlocked: [{ type: String }],

    // Profile
    biography: { type: String, default: '' },
    lastLogin: { type: Date, default: Date.now },
    accountAge: { type: Date, default: Date.now },

    // Streaks tracking
    streaks: {
        mental: { type: Number, default: 0 },
        workout: { type: Number, default: 0 },
        study: { type: Number, default: 0 },
        habits: { type: Number, default: 0 }
    },

    // --- DAILY / WEEKLY SYSTEM (31-60) ---
    dailyQuests: [{
        questId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quest' },
        isCompleted: { type: Boolean, default: false },
        progress: { type: Number, default: 0 },
        generatedDate: { type: Date, default: Date.now }
    }],
    questStreak: { type: Number, default: 0 },
    lastQuestDate: { type: Date },



    // --- SHADOW ARMY (151-180) ---
    shadows: [{
        name: String,
        originalName: String,
        rank: String,
        level: Number,
        isExtracted: { type: Boolean, default: true }
    }],

    // --- META ---
    needsInitialSetup: { type: Boolean, default: true },

}, { timestamps: true });

// Encrypt password using bcrypt
userSchema.pre('save', async function () {
    if (!this.isModified('password')) {
        return;
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Calculate Max HP/MP based on stats
userSchema.methods.calculateDerivedStats = function () {
    this.hp.max = 100 + (this.stats.vitality * 10);
    this.mp.max = 50 + (this.stats.intelligence * 10);
    // Simple level curve for now
    this.experienceToNextLevel = this.level * 100 * 1.5;
};

userSchema.pre('save', function (next) {
    try {
        this.calculateDerivedStats();
    } catch (err) {
        return next(err);
    }
    next();
});

module.exports = mongoose.model('User', userSchema);
