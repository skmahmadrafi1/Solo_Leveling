const mongoose = require('mongoose');

const mainQuestSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    category: {
        type: String,
        default: 'custom'
    },
    milestones: [{
        title: { type: String, required: true },
        completed: { type: Boolean, default: false },
        completedAt: { type: Date }
    }],
    progress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    xpReward: {
        type: Number,
        default: 5000
    },
    titleReward: {
        type: String,
        default: 'The Awakened'
    },
    status: {
        type: String,
        enum: ['active', 'completed', 'failed'],
        default: 'active'
    },
    isRewardClaimed: {
        type: Boolean,
        default: false
    },
    targetDate: {
        type: Date
    },
    completedAt: {
        type: Date
    }
}, { timestamps: true });

// Auto-calculate progress percentage based on milestones
mainQuestSchema.methods.calculateProgress = function () {
    if (!this.milestones || this.milestones.length === 0) {
        this.progress = 0;
        return;
    }
    const completedCount = this.milestones.filter(m => m.completed).length;
    this.progress = Math.round((completedCount / this.milestones.length) * 100);
    if (this.progress === 100 && this.status === 'active') {
        this.status = 'completed';
        this.completedAt = new Date();
    }
};

mainQuestSchema.pre('save', function () {
    this.calculateProgress();
});

module.exports = mongoose.model('MainQuest', mainQuestSchema);
