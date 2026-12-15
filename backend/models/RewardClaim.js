const mongoose = require('mongoose');

/**
 * Tracks idempotent XP reward claims so duplicate or concurrent
 * requests for the same (user, source, sourceId) cannot award XP twice.
 */
const rewardClaimSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    source: { type: String, required: true, trim: true },
    sourceId: { type: String, required: true, trim: true },
    amount: { type: Number, required: true }
  },
  { timestamps: true }
);

rewardClaimSchema.index({ user: 1, source: 1, sourceId: 1 }, { unique: true });

module.exports = mongoose.model('RewardClaim', rewardClaimSchema);
