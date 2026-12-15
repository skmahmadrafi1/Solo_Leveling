const Skill = require('../models/Skill');
const User = require('../models/User');

// @desc    Get all skills with user unlock status
// @route   GET /api/skills
// @access  Private
const getSkills = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const skills = await Skill.find({});

        const unlockedSkillIds = new Set(
            (user.unlockedSkills || []).map(item => item.skill ? item.skill.toString() : item.toString())
        );

        const skillTree = skills.map(skill => {
            const isUnlocked = unlockedSkillIds.has(skill._id.toString());
            
            // Check eligibility
            const rankOrder = ['E', 'D', 'C', 'B', 'A', 'S', 'Monarch', 'National Level'];
            const userRankIndex = rankOrder.indexOf(user.rank || 'E');
            const reqRankIndex = rankOrder.indexOf(skill.rankRequired || 'E');

            const levelMet = user.level >= skill.levelRequired;
            const rankMet = userRankIndex >= reqRankIndex;
            const strMet = (user.stats?.strength || 10) >= (skill.statRequirements?.strength || 0);
            const intMet = (user.stats?.intelligence || 10) >= (skill.statRequirements?.intelligence || 0);
            const vitMet = (user.stats?.vitality || 10) >= (skill.statRequirements?.vitality || 0);

            const isEligible = levelMet && rankMet && strMet && intMet && vitMet;

            return {
                ...skill.toObject(),
                isUnlocked,
                isEligible,
                requirementsMet: {
                    level: levelMet,
                    rank: rankMet,
                    strength: strMet,
                    intelligence: intMet,
                    vitality: vitMet
                }
            };
        });

        res.json(skillTree);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Unlock a skill
// @route   POST /api/skills/unlock
// @access  Private
const unlockSkill = async (req, res) => {
    try {
        const { skillId } = req.body;
        if (!skillId) {
            return res.status(400).json({ message: 'Skill ID is required' });
        }

        const skill = await Skill.findById(skillId);
        if (!skill) {
            return res.status(404).json({ message: 'Skill not found' });
        }

        const user = await User.findById(req.user._id);
        const alreadyUnlocked = (user.unlockedSkills || []).some(
            item => (item.skill ? item.skill.toString() : item.toString()) === skillId
        );

        if (alreadyUnlocked) {
            return res.status(400).json({ message: 'Skill is already unlocked' });
        }

        // Validate Requirements
        const rankOrder = ['E', 'D', 'C', 'B', 'A', 'S', 'Monarch', 'National Level'];
        const userRankIndex = rankOrder.indexOf(user.rank || 'E');
        const reqRankIndex = rankOrder.indexOf(skill.rankRequired || 'E');

        if (user.level < skill.levelRequired) {
            return res.status(400).json({ message: `Requires Level ${skill.levelRequired}` });
        }
        if (userRankIndex < reqRankIndex) {
            return res.status(400).json({ message: `Requires ${skill.rankRequired}-Rank` });
        }

        // Apply skill stat boosts if any
        if (skill.effects && skill.effects.statBoost && skill.effects.statBoost.stat) {
            const { stat, amount } = skill.effects.statBoost;
            if (user.stats && stat in user.stats) {
                user.stats[stat] += amount;
            }
        }

        user.unlockedSkills.push({ skill: skill._id, unlockedAt: new Date() });
        await user.save();

        res.json({ message: `⚡ Skill "${skill.name}" unlocked!`, skill, user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getSkills,
    unlockSkill
};
