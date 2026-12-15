const Shadow = require('../models/Shadow');
const User = require('../models/User');
const Dungeon = require('../models/Dungeon');

// @desc    Get user's shadow army
// @route   GET /api/shadows
// @access  Private
const getShadows = async (req, res) => {
    try {
        const shadows = await Shadow.find({ master: req.user._id });
        res.json(shadows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Extract shadow from defeated boss
// @route   POST /api/shadows/extract/:dungeonId
// @access  Private
const extractShadow = async (req, res) => {
    try {
        const dungeon = await Dungeon.findById(req.params.dungeonId);

        if (!dungeon) {
            return res.status(404).json({ message: 'Dungeon not found' });
        }

        if (dungeon.status !== 'Cleared') {
            return res.status(400).json({ message: 'You must clear the dungeon first' });
        }

        // Check if user was a participant
        if (!dungeon.participants.includes(req.user._id)) {
            return res.status(403).json({ message: 'You did not participate in this dungeon' });
        }

        const bossIdentifier = dungeon.bossName || `${dungeon.difficulty}-Rank Boss`;
        const existingShadow = await Shadow.findOne({ master: req.user._id, originalName: bossIdentifier });
        if (existingShadow) {
            return res.status(400).json({ message: 'A shadow soldier from this boss has already been extracted!' });
        }

        // Extraction chance based on rank (E: 90%, D: 70%, C: 50%, B: 30%, A: 20%, S: 10%)
        const extractionChances = { E: 0.9, D: 0.7, C: 0.5, B: 0.3, A: 0.2, S: 0.1 };
        const chance = extractionChances[dungeon.difficulty] || 0.5;
        const roll = Math.random();

        if (roll > chance) {
            return res.status(200).json({
                success: false,
                message: `Shadow extraction failed. (${Math.floor(chance * 100)}% chance)`
            });
        }

        // Successful extraction - create shadow
        const ranks = ['Soldier', 'Elite', 'Knight', 'Commander', 'Marshal', 'Grand Marshal'];
        const rankIndex = ['E', 'D', 'C', 'B', 'A', 'S'].indexOf(dungeon.difficulty);
        const shadowRank = ranks[Math.min(rankIndex, ranks.length - 1)];

        const shadow = await Shadow.create({
            master: req.user._id,
            originalName: dungeon.bossName || `${dungeon.difficulty}-Rank Boss`,
            name: dungeon.bossName || `${dungeon.difficulty}-Rank Boss`,
            rank: shadowRank,
            level: 1,
            type: 'Beast', // Could randomize: Mage, Knight, Beast
            stats: {
                power: 10 + rankIndex * 5,
                defense: 10 + rankIndex * 3,
                speed: 10 + rankIndex * 2
            }
        });

        res.status(201).json({
            success: true,
            message: `Successfully extracted: ${shadow.name}!`,
            shadow
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Rename a shadow
// @route   PATCH /api/shadows/:id/name
// @access  Private
const renameShadow = async (req, res) => {
    try {
        const shadow = await Shadow.findById(req.params.id);

        if (!shadow) {
            return res.status(404).json({ message: 'Shadow not found' });
        }

        if (shadow.master.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not your shadow' });
        }

        shadow.name = req.body.name || shadow.originalName;
        await shadow.save();

        res.json({ message: 'Shadow renamed successfully', shadow });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Dismiss a shadow
// @route   DELETE /api/shadows/:id
// @access  Private
const dismissShadow = async (req, res) => {
    try {
        const shadow = await Shadow.findById(req.params.id);

        if (!shadow) {
            return res.status(404).json({ message: 'Shadow not found' });
        }

        if (shadow.master.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not your shadow' });
        }

        await shadow.deleteOne();
        res.json({ message: `${shadow.name} has been dismissed.` });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Summon/Unsummon shadow
// @route   PATCH /api/shadows/:id/summon
// @access  Private
const toggleSummon = async (req, res) => {
    try {
        const shadow = await Shadow.findById(req.params.id);

        if (!shadow) {
            return res.status(404).json({ message: 'Shadow not found' });
        }

        if (shadow.master.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not your shadow' });
        }

        shadow.isSummoned = !shadow.isSummoned;
        await shadow.save();

        res.json({
            message: shadow.isSummoned ? `${shadow.name} summoned!` : `${shadow.name} returned to shadow.`,
            shadow
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getShadows,
    extractShadow,
    renameShadow,
    dismissShadow,
    toggleSummon
};
