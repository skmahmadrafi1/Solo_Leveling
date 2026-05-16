const express = require('express');
const router = express.Router();
const {
    getAllGuilds,
    createGuild,
    getGuildDetails,
    joinGuild,
    leaveGuild,
    getMyGuild
} = require('../controllers/guildController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/', protect, getAllGuilds);
router.get('/my-guild', protect, getMyGuild);
router.post('/', protect, createGuild);
router.get('/:id', protect, getGuildDetails);
router.post('/:id/join', protect, joinGuild);
router.delete('/:id/leave', protect, leaveGuild);

module.exports = router;
