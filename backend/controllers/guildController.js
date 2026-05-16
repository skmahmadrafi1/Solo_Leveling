const Guild = require('../models/Guild');
const User = require('../models/User');

// @desc    Get all guilds
// @route   GET /api/guilds
// @access  Private
const getAllGuilds = async (req, res) => {
    try {
        const guilds = await Guild.find().populate('guildMaster', 'username level rank');
        res.json(guilds);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a guild
// @route   POST /api/guilds
// @access  Private
const createGuild = async (req, res) => {
    const { name, tag, description } = req.body;

    try {
        // Check if user is already in a guild
        const existingGuild = await Guild.findOne({ 'members.user': req.user._id });
        if (existingGuild) {
            return res.status(400).json({ message: 'You are already in a guild' });
        }

        // Check if guild name is taken
        const guildExists = await Guild.findOne({ name });
        if (guildExists) {
            return res.status(400).json({ message: 'Guild name already taken' });
        }

        const guild = await Guild.create({
            name,
            tag,
            description,
            guildMaster: req.user._id,
            members: [{
                user: req.user._id,
                role: 'Master'
            }]
        });

        res.status(201).json({ message: `Guild ${name} created!`, guild });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get guild details
// @route   GET /api/guilds/:id
// @access  Private
const getGuildDetails = async (req, res) => {
    try {
        const guild = await Guild.findById(req.params.id)
            .populate('guildMaster', 'username level rank')
            .populate('members.user', 'username level rank');

        if (!guild) {
            return res.status(404).json({ message: 'Guild not found' });
        }

        res.json(guild);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Join a guild
// @route   POST /api/guilds/:id/join
// @access  Private
const joinGuild = async (req, res) => {
    try {
        const guild = await Guild.findById(req.params.id);

        if (!guild) {
            return res.status(404).json({ message: 'Guild not found' });
        }

        // Check if already in a guild
        const existingGuild = await Guild.findOne({ 'members.user': req.user._id });
        if (existingGuild) {
            return res.status(400).json({ message: 'You are already in a guild' });
        }

        // Check if guild is full
        if (guild.members.length >= guild.maxMembers) {
            return res.status(400).json({ message: 'Guild is full' });
        }

        guild.members.push({
            user: req.user._id,
            role: 'Member'
        });

        await guild.save();
        res.json({ message: `Joined ${guild.name}!`, guild });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Leave guild
// @route   DELETE /api/guilds/:id/leave
// @access  Private
const leaveGuild = async (req, res) => {
    try {
        const guild = await Guild.findById(req.params.id);

        if (!guild) {
            return res.status(404).json({ message: 'Guild not found' });
        }

        // Check if user is the guild master
        if (guild.guildMaster.toString() === req.user._id.toString()) {
            return res.status(400).json({ message: 'Guild Master cannot leave. Disband guild or transfer leadership.' });
        }

        guild.members = guild.members.filter(m => m.user.toString() !== req.user._id.toString());
        await guild.save();

        res.json({ message: 'Left guild successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user's guild
// @route   GET /api/guilds/my-guild
// @access  Private
const getMyGuild = async (req, res) => {
    try {
        const guild = await Guild.findOne({ 'members.user': req.user._id })
            .populate('guildMaster', 'username level rank')
            .populate('members.user', 'username level rank');

        if (!guild) {
            return res.status(404).json({ message: 'You are not in a guild' });
        }

        res.json(guild);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAllGuilds,
    createGuild,
    getGuildDetails,
    joinGuild,
    leaveGuild,
    getMyGuild
};
