const Dungeon = require('../models/Dungeon');
const User = require('../models/User');

// @desc    Get available gates
// @route   GET /api/dungeons/gates
// @access  Private
const getAvailableGates = async (req, res) => {
    try {
        // Get active gates
        let gates = await Dungeon.find({ status: 'Open' });

        // If no gates exist, generate some
        if (gates.length === 0) {
            gates = await generateRandomGates();
        }

        res.json(gates);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Helper: Generate random gates
const generateRandomGates = async () => {
    const ranks = ['E', 'D', 'C', 'B', 'A', 'S'];
    const types = ['Normal', 'Red Gate', 'Instant'];
    const gateNames = [
        'Goblin Cave', 'Spider Lair', 'Lizardman Dungeon', 'Ice Cavern',
        'Shadow Temple', 'Orc Fortress', 'Dragon Nest', 'Demon Castle'
    ];

    const gates = [];
    for (let i = 0; i < 5; i++) {
        const rank = ranks[Math.floor(Math.random() * ranks.length)];
        const gate = await Dungeon.create({
            name: gateNames[Math.floor(Math.random() * gateNames.length)],
            difficulty: rank,
            type: types[Math.floor(Math.random() * types.length)],
            recommendedLevel: ranks.indexOf(rank) * 5 + 1,
            bossName: `${rank}-Rank Boss`,
            timeLimitMinutes: 60,
            expiresAt: new Date(Date.now() + 3600000 * 24), // 24 hours
            rewards: {
                exp: (ranks.indexOf(rank) + 1) * 100,
                lootTable: []
            }
        });
        gates.push(gate);
    }
    return gates;
};

// @desc    Enter a dungeon
// @route   POST /api/dungeons/enter/:id
// @access  Private
const enterDungeon = async (req, res) => {
    try {
        const dungeon = await Dungeon.findById(req.params.id);

        if (!dungeon) {
            return res.status(404).json({ message: 'Gate not found' });
        }

        if (dungeon.status !== 'Open') {
            return res.status(400).json({ message: 'This gate has already been cleared or expired' });
        }

        const user = await User.findById(req.user._id);

        // Check level requirement
        if (user.level < dungeon.recommendedLevel) {
            return res.status(400).json({ message: 'Your level is too low for this dungeon' });
        }

        // Add user to participants
        if (!dungeon.participants.includes(user._id)) {
            dungeon.participants.push(user._id);
            await dungeon.save();
        }

        res.json({ message: `Entered ${dungeon.name}`, dungeon });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Clear a dungeon
// @route   POST /api/dungeons/clear/:id
// @access  Private
const clearDungeon = async (req, res) => {
    try {
        const dungeon = await Dungeon.findById(req.params.id);

        if (!dungeon) {
            return res.status(404).json({ message: 'Dungeon not found' });
        }

        const user = await User.findById(req.user._id);

        // Award rewards (only experience, gold removed with inventory)
        user.experience += dungeon.rewards.exp;

        // Check for level up
        while (user.experience >= user.experienceToNextLevel) {
            user.level += 1;
            user.stats.availablePoints += 5; // 5 stat points per level
            user.experience -= user.experienceToNextLevel;
        }

        dungeon.status = 'Cleared';
        await dungeon.save();
        await user.save();

        res.json({
            message: `Cleared ${dungeon.name}!`,
            rewards: {
                exp: dungeon.rewards.exp
            },
            leveledUp: user.level > req.user.level
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAvailableGates,
    enterDungeon,
    clearDungeon
};
