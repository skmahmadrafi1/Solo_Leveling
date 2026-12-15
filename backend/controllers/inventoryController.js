const Inventory = require('../models/Inventory');
const Item = require('../models/Item');
const User = require('../models/User');
const { awardXP } = require('../services/progressionService');

// @desc    Get user inventory
// @route   GET /api/inventory
// @access  Private
const getInventory = async (req, res) => {
    try {
        let inventory = await Inventory.findOne({ user: req.user._id }).populate('items.item');
        if (!inventory) {
            inventory = await Inventory.create({ user: req.user._id, items: [] });
        }
        res.json(inventory);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Use/Consume an item from inventory
// @route   POST /api/inventory/use
// @access  Private
const useItem = async (req, res) => {
    try {
        const { itemId } = req.body;
        if (!itemId) {
            return res.status(400).json({ message: 'Item ID is required' });
        }

        const inventory = await Inventory.findOne({ user: req.user._id }).populate('items.item');
        if (!inventory) {
            return res.status(404).json({ message: 'Inventory not found' });
        }

        const itemIndex = inventory.items.findIndex(
            i => (i.item._id ? i.item._id.toString() : i.item.toString()) === itemId
        );

        if (itemIndex === -1 || inventory.items[itemIndex].quantity <= 0) {
            return res.status(400).json({ message: 'You do not own this item' });
        }

        const inventoryEntry = inventory.items[itemIndex];
        const itemObj = inventoryEntry.item;
        const user = await User.findById(req.user._id);

        let effectResult = '';

        // Apply item effects
        if (itemObj.effect) {
            if (itemObj.effect.type === 'xp') {
                const xpGain = itemObj.effect.value || 250;
                await awardXP({
                    userId: req.user._id,
                    amount: xpGain,
                    source: 'item_use',
                    sourceId: itemObj._id
                });
                effectResult = `Gained +${xpGain} XP!`;
            } else if (itemObj.effect.type === 'stat_point') {
                const points = itemObj.effect.value || 3;
                user.stats.availablePoints = (user.stats.availablePoints || 0) + points;
                await user.save();
                effectResult = `Gained +${points} Stat Points!`;
            } else if (itemObj.effect.type === 'streak_saver') {
                user.streaks = user.streaks || {};
                user.streaks.habits = (user.streaks.habits || 0) + 1;
                await user.save();
                effectResult = `Streak Protected & Extended!`;
            } else if (itemObj.effect.type === 'title') {
                if (itemObj.effect.titleReward) {
                    user.titlesUnlocked = user.titlesUnlocked || [];
                    if (!user.titlesUnlocked.includes(itemObj.effect.titleReward)) {
                        user.titlesUnlocked.push(itemObj.effect.titleReward);
                    }
                    user.activeTitle = itemObj.effect.titleReward;
                    await user.save();
                    effectResult = `Equipped Title: ${itemObj.effect.titleReward}`;
                }
            }
        }

        // Reduce item quantity or remove if 0
        inventoryEntry.quantity -= 1;
        if (inventoryEntry.quantity <= 0) {
            inventory.items.splice(itemIndex, 1);
        }
        await inventory.save();

        res.json({ message: `✨ Used ${itemObj.name}. ${effectResult}`, inventory });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Helper function to grant item loot to user
async function grantItemLoot(userId, itemIdOrName, quantity = 1) {
    try {
        let item = null;
        if (itemIdOrName.match(/^[0-9a-fA-F]{24}$/)) {
            item = await Item.findById(itemIdOrName);
        } else {
            item = await Item.findOne({ name: itemIdOrName });
        }

        if (!item) return null;

        let inventory = await Inventory.findOne({ user: userId });
        if (!inventory) {
            inventory = await Inventory.create({ user: userId, items: [] });
        }

        const existingIndex = inventory.items.findIndex(
            i => i.item.toString() === item._id.toString()
        );

        if (existingIndex > -1) {
            inventory.items[existingIndex].quantity += quantity;
        } else {
            inventory.items.push({ item: item._id, quantity });
        }

        await inventory.save();
        return item;
    } catch (err) {
        console.error('Grant loot error:', err);
        return null;
    }
}

module.exports = {
    getInventory,
    useItem,
    grantItemLoot
};
