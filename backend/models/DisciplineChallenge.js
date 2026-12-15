const mongoose = require('mongoose');

const disciplineChallengeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    challengeName: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    duration: {
        type: Number,
        required: true,
        enum: [7, 14, 21, 30, 60, 90]
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    category: {
        type: String,
        enum: ['fitness', 'study', 'mental', 'sleep', 'custom'],
        default: 'custom'
    },
    strictMode: {
        type: Boolean,
        default: false
    },
    graceDays: {
        type: Number,
        default: 0,
        min: 0,
        max: 3
    },
    status: {
        type: String,
        enum: ['active', 'completed', 'failed', 'abandoned'],
        default: 'active'
    },
    totalDays: {
        type: Number,
        required: true
    },
    completedDays: {
        type: Number,
        default: 0
    },
    missedDays: {
        type: Number,
        default: 0
    },
    currentStreak: {
        type: Number,
        default: 0
    },
    longestStreak: {
        type: Number,
        default: 0
    },
    checkIns: [{
        date: {
            type: Date,
            required: true
        },
        status: {
            type: String,
            enum: ['pending', 'completed', 'missed'],
            default: 'pending'
        },
        note: {
            type: String,
            default: ''
        },
        checkedInAt: {
            type: Date
        }
    }],
    linkedHabits: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Habit'
    }],
    completedAt: {
        type: Date
    },
    failedAt: {
        type: Date
    },
    failureReason: {
        type: String
    },
    disciplinePoints: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Pre-save hook to initialize checkIns array with all dates
disciplineChallengeSchema.pre('save', function () {
    if (this.isNew && (!this.checkIns || this.checkIns.length === 0)) {
        const checkInsArray = [];
        const currentDate = new Date(this.startDate);

        for (let i = 0; i < this.totalDays; i++) {
            checkInsArray.push({
                date: new Date(currentDate),
                status: 'pending',
                note: ''
            });
            currentDate.setDate(currentDate.getDate() + 1);
        }

        this.checkIns = checkInsArray;
    }
});

// Method to get current day number
disciplineChallengeSchema.methods.getCurrentDayNumber = function () {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startDate = new Date(this.startDate);
    startDate.setHours(0, 0, 0, 0);

    const diffTime = today - startDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    return Math.min(Math.max(diffDays + 1, 1), this.totalDays);
};

// Method to get remaining days
disciplineChallengeSchema.methods.getRemainingDays = function () {
    const currentDay = this.getCurrentDayNumber();
    return Math.max(this.totalDays - currentDay + 1, 0);
};

// Method to calculate progress percentage
disciplineChallengeSchema.methods.getProgressPercentage = function () {
    return Math.round((this.completedDays / this.totalDays) * 100);
};

module.exports = mongoose.model('DisciplineChallenge', disciplineChallengeSchema);
