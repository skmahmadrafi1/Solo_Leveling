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
        trim: true,
        lowercase: true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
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
        default: 'None',
        enum: ['None', 'Warrior', 'Assassin', 'Mage', 'Ranger', 'Scholar', 'Engineer', 'Monk', 'Tank', 'Fighter', 'Healer', 'Necromancer', 'Shadow Monarch']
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

    // --- SKILLS & TITLES ---
    unlockedSkills: [{
        skill: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill' },
        unlockedAt: { type: Date, default: Date.now }
    }],
    activeTitle: { type: String, default: 'Novice Hunter' },

    // --- META ---
    needsInitialSetup: { type: Boolean, default: true },
    preferences: {
        reducedMotion: { type: Boolean, default: false },
        highQuality3D: { type: Boolean, default: true },
        rimeEnabled: { type: Boolean, default: true },
        publicProfile: { type: Boolean, default: true },
        dailyBriefingNotify: { type: Boolean, default: true }
    },

}, {
    timestamps: true,
    toJSON: {
        transform: function (_doc, ret) {
            delete ret.password;
            return ret;
        }
    },
    toObject: {
        transform: function (_doc, ret) {
            delete ret.password;
            return ret;
        }
    }
});

// Encrypt password using bcrypt and calculate derived stats before saving
userSchema.pre('save', async function () {
    this.calculateDerivedStats();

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
    if (this.stats) {
        this.hp = this.hp || {};
        this.mp = this.mp || {};
        this.hp.max = 100 + ((this.stats.vitality || 10) * 10);
        this.mp.max = 50 + ((this.stats.intelligence || 10) * 10);
    }
    this.experienceToNextLevel = Math.round((this.level || 1) * 100 * 1.5);
};

module.exports = mongoose.model('User', userSchema);
