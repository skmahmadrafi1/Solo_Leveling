const Dungeon = require('../models/Dungeon');
const User = require('../models/User');

// @desc    Get available gates
// @route   GET /api/dungeons/gates
// @access  Private
const getAvailableGates = async (req, res) => {
    try {
        let gates = await Dungeon.find({ status: 'Open' });
        const userLevel = req.user?.level || 1;

        if (gates.length === 0 || !gates.some(g => (g.recommendedLevel || 1) <= userLevel)) {
            const newGates = await generateRandomGates();
            gates = await Dungeon.find({ status: 'Open' });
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
    // Ensure first gate is always E-Rank beginner friendly gate
    const firstGate = await Dungeon.create({
        name: 'The Forgotten Cavern',
        difficulty: 'E',
        type: 'Normal',
        recommendedLevel: 1,
        bossName: 'E-Rank Goblin Chief',
        timeLimitMinutes: 60,
        expiresAt: new Date(Date.now() + 3600000 * 24),
        rewards: { exp: 200, lootTable: [] }
    });
    gates.push(firstGate);

    for (let i = 1; i < 5; i++) {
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

const { awardXP } = require('../services/progressionService');
const { grantItemLoot } = require('./inventoryController');

// @desc    Clear a dungeon
// @route   POST /api/dungeons/clear/:id
// @access  Private
const clearDungeon = async (req, res) => {
    try {
        const dungeon = await Dungeon.findById(req.params.id);

        if (!dungeon) {
            return res.status(404).json({ message: 'Dungeon not found' });
        }

        const isParticipant = dungeon.participants.some(
            (p) => p.toString() === req.user._id.toString()
        );
        if (!isParticipant) {
            return res.status(403).json({ message: 'You must enter the dungeon gate before clearing it.' });
        }

        // Atomic transition Open -> Cleared so concurrent requests cannot double-clear
        const updatedDungeon = await Dungeon.findOneAndUpdate(
            { _id: req.params.id, status: 'Open', participants: req.user._id },
            { $set: { status: 'Cleared' } },
            { new: true }
        );

        if (!updatedDungeon) {
            return res.status(400).json({ message: 'This dungeon gate has already been cleared!' });
        }

        const expAmount = updatedDungeon.rewards?.exp || 250;

        // Award XP and Stat Gains via Progression Engine (with idempotent sourceId)
        const progressionResult = await awardXP({
            userId: req.user._id,
            amount: expAmount,
            statGains: { strength: 3, intelligence: 3, perception: 2 },
            source: 'dungeon_clear',
            sourceId: `${updatedDungeon._id}_${req.user._id}`
        });

        const lootItem = await grantItemLoot(req.user._id, 'XP Elixir', 1);

        res.json({
            message: `⚔️ DUNGEON CLEARED: ${updatedDungeon.name}!`,
            progression: progressionResult,
            loot: lootItem ? lootItem.name : 'Common Crystal'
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
