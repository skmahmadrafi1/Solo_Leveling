const Quest = require('../models/Quest');
const User = require('../models/User');

const SYSTEM_DAILY_QUEST_TITLE = "Preparation of the Strong";

// Ensure the standard daily quest exists in the DB (Idempotent)
const getSystemDailyQuestId = async () => {
    let quest = await Quest.findOne({ title: SYSTEM_DAILY_QUEST_TITLE });
    if (!quest) {
        quest = await Quest.create({
            title: SYSTEM_DAILY_QUEST_TITLE,
            description: "To become strong, you must train your body.",
            type: "Daily",
            difficulty: "E",
            subGoals: [
                { description: "Push-ups", target: 100, unit: "reps" },
                { description: "Sit-ups", target: 100, unit: "reps" },
                { description: "Squats", target: 100, unit: "reps" },
                { description: "Running", target: 10, unit: "km" }
            ],
            rewards: {
                exp: 100,
                statPoints: 3,
                gold: 100
            },
            penalty: {
                description: "Transportation to the Penalty Zone (Desert Survival)",
                hpLoss: 0
            }
        });
    }
    return quest._id;
};

const ensureDailyQuests = async (userId) => {
    const user = await User.findById(userId);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if user has quests for today
    let needsNewQuests = false;

    if (user.dailyQuests.length === 0) {
        needsNewQuests = true;
    } else {
        const lastQuestDate = new Date(user.dailyQuests[user.dailyQuests.length - 1].generatedDate);
        lastQuestDate.setHours(0, 0, 0, 0);
        if (lastQuestDate < today) {
            needsNewQuests = true;
        }
    }

    if (needsNewQuests) {
        const systemQuestId = await getSystemDailyQuestId();

        user.dailyQuests.push({
            questId: systemQuestId,
            isCompleted: false,
            progress: 0, // This is a bit simplistic for multi-part goals, but User Schema has generic progress. 
            // For detailed tracking, User Schema needs 'questProgress' map. 
            // For now, we will handle completion logic in the completion endpoint.
            // Or improved User Schema to track subgoals.
            generatedDate: new Date()
        });

        await user.save();
    }
};

module.exports = { ensureDailyQuests };
