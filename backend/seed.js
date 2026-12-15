const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://skmahmadrafi1_db_user:Rafibro%40803@cluster0.iyqhwbw.mongodb.net/sololeveling?retryWrites=true&w=majority&appName=Cluster0';

const Achievement = require('./models/Achievement');
const Quest = require('./models/Quest');
const Dungeon = require('./models/Dungeon');
const Challenge = require('./models/Challenge');
const Skill = require('./models/Skill');
const Item = require('./models/Item');
const Boss = require('./models/Boss');

// ─────────────────────────────────────────────────────────
// ACHIEVEMENTS
// ─────────────────────────────────────────────────────────
const achievements = [
  // General / Level
  { name: 'First Steps', description: 'Reach Level 5 as a Hunter.', rarity: 'Common', module: 'General', condition: { type: 'level', target: 5 }, rewards: { title: 'Novice Hunter', statPoints: 2 } },
  { name: 'Rising Hunter', description: 'Reach Level 10.', rarity: 'Common', module: 'General', condition: { type: 'level', target: 10 }, rewards: { title: 'E-Rank Hunter', statPoints: 5 } },
  { name: 'D-Rank Ascension', description: 'Reach Level 20.', rarity: 'Rare', module: 'General', condition: { type: 'level', target: 20 }, rewards: { title: 'D-Rank Hunter', statPoints: 10 } },
  { name: 'C-Rank Warrior', description: 'Reach Level 35.', rarity: 'Rare', module: 'General', condition: { type: 'level', target: 35 }, rewards: { title: 'C-Rank Hunter', statPoints: 15 } },
  { name: 'B-Rank Elite', description: 'Reach Level 50.', rarity: 'Epic', module: 'General', condition: { type: 'level', target: 50 }, rewards: { title: 'B-Rank Hunter', statPoints: 20 } },
  { name: 'A-Rank Legend', description: 'Reach Level 70.', rarity: 'Epic', module: 'General', condition: { type: 'level', target: 70 }, rewards: { title: 'A-Rank Hunter', statPoints: 30 } },
  { name: 'S-Rank Monarch', description: 'Reach Level 100 — you are unstoppable.', rarity: 'Legendary', module: 'General', condition: { type: 'level', target: 100 }, rewards: { title: 'Shadow Monarch', statPoints: 50 } },

  // Dungeon
  { name: 'Gate Opener', description: 'Clear your first dungeon.', rarity: 'Common', module: 'General', condition: { type: 'dungeon_clear', target: 1 }, rewards: { title: 'Gate Raider', statPoints: 3 } },
  { name: 'Dungeon Veteran', description: 'Clear 10 dungeons.', rarity: 'Rare', module: 'General', condition: { type: 'dungeon_clear', target: 10 }, rewards: { title: 'Veteran Raider', statPoints: 8 } },
  { name: 'Dungeon Master', description: 'Clear 50 dungeons.', rarity: 'Epic', module: 'General', condition: { type: 'dungeon_clear', target: 50 }, rewards: { title: 'Dungeon Slayer', statPoints: 20 } },

  // Study
  { name: 'Scholar Awakens', description: 'Log 10 hours of study.', rarity: 'Common', module: 'Study', condition: { type: 'study_hours', target: 10 }, rewards: { title: 'Scholar', statPoints: 3 } },
  { name: 'Deep Focus', description: 'Log 50 hours of study.', rarity: 'Rare', module: 'Study', condition: { type: 'study_hours', target: 50 }, rewards: { title: 'Focused Mind', statPoints: 8 } },
  { name: 'Grand Scholar', description: 'Log 200 hours of study.', rarity: 'Epic', module: 'Study', condition: { type: 'study_hours', target: 200 }, rewards: { title: 'Grand Scholar', statPoints: 20 } },
  { name: 'Study Completionist', description: 'Complete 20 study sessions.', rarity: 'Rare', module: 'Study', condition: { type: 'study_complete', target: 20 }, rewards: { title: 'Session Master', statPoints: 10 } },

  // Mental
  { name: 'Mind Over Matter', description: 'Maintain a 7-day mental streak.', rarity: 'Common', module: 'Mental', condition: { type: 'mental_streak', target: 7 }, rewards: { title: 'Clear Mind', statPoints: 5 } },
  { name: 'Iron Will', description: 'Maintain a 30-day mental streak.', rarity: 'Epic', module: 'Mental', condition: { type: 'mental_streak', target: 30 }, rewards: { title: 'Iron Will', statPoints: 15 } },
  { name: 'Mental Check-In Regular', description: 'Complete 50 mental check-ins.', rarity: 'Rare', module: 'Mental', condition: { type: 'mental_checkins', target: 50 }, rewards: { title: 'Mindful Hunter', statPoints: 10 } },

  // Habits
  { name: 'Habit Formed', description: 'Maintain a 7-day habit streak.', rarity: 'Common', module: 'Habit', condition: { type: 'habit_streak', target: 7 }, rewards: { title: 'Disciplined', statPoints: 4 } },
  { name: 'Unstoppable Routine', description: 'Maintain a 30-day habit streak.', rarity: 'Epic', module: 'Habit', condition: { type: 'habit_streak', target: 30 }, rewards: { title: 'Unbreakable', statPoints: 18 } },
  { name: 'Habit Champion', description: 'Complete 10 habit challenges.', rarity: 'Rare', module: 'Habit', condition: { type: 'habit_challenge', target: 10 }, rewards: { title: 'Champion', statPoints: 12 } },

  // Fitness
  { name: 'Body Awakening', description: 'Log 10 workouts.', rarity: 'Common', module: 'Fitness', condition: { type: 'workout_count', target: 10 }, rewards: { title: 'Awakened Body', statPoints: 4 } },
  { name: 'Iron Body', description: 'Log 50 workouts.', rarity: 'Rare', module: 'Fitness', condition: { type: 'workout_count', target: 50 }, rewards: { title: 'Iron Body', statPoints: 12 } },
  { name: 'Beast Mode', description: 'Log 150 workouts.', rarity: 'Epic', module: 'Fitness', condition: { type: 'workout_count', target: 150 }, rewards: { title: 'Beast Mode', statPoints: 25 } },
  { name: 'Fitness Challenger', description: 'Complete 5 fitness challenges.', rarity: 'Rare', module: 'Fitness', condition: { type: 'fitness_challenge', target: 5 }, rewards: { title: 'Fitness Warrior', statPoints: 10 } },

  // Shadows
  { name: 'First Shadow', description: 'Extract your first shadow soldier.', rarity: 'Rare', module: 'General', condition: { type: 'shadows', target: 1 }, rewards: { title: 'Shadow Summoner', statPoints: 8 } },
  { name: 'Shadow Legion', description: 'Command 10 shadow soldiers.', rarity: 'Epic', module: 'General', condition: { type: 'shadows', target: 10 }, rewards: { title: 'Shadow Commander', statPoints: 20 } },
  { name: 'Army of Darkness', description: 'Command 50 shadow soldiers.', rarity: 'Legendary', module: 'General', condition: { type: 'shadows', target: 50 }, rewards: { title: 'Monarch of Shadows', statPoints: 50 } },

  // Guild
  { name: 'Guild Member', description: 'Join a guild.', rarity: 'Common', module: 'General', condition: { type: 'guild', target: 1 }, rewards: { title: 'Guild Member', statPoints: 3 } },
  { name: 'Discipline Seeker', description: 'Complete a discipline challenge.', rarity: 'Epic', module: 'Challenge', condition: { type: 'discipline_challenge', target: 1 }, rewards: { title: 'Disciplined Hunter', statPoints: 15 } },
];

// ─────────────────────────────────────────────────────────
// QUESTS
// ─────────────────────────────────────────────────────────
const quests = [
  // Daily Quests
  {
    title: 'Morning Awakening', description: 'Start the day like a Hunter. Complete your morning routine.', type: 'Daily', difficulty: 'E',
    subGoals: [{ description: 'Complete a 10-minute workout', target: 1 }, { description: 'Log a study session', target: 1 }, { description: 'Record mental check-in', target: 1 }],
    rewards: { exp: 50, gold: 10, statPoints: 1 }, penalty: { description: 'Weakness engulfs you.', hpLoss: 10 }
  },
  {
    title: 'Daily Study Grind', description: 'Sharpen your mind through focused study.', type: 'Daily', difficulty: 'E',
    subGoals: [{ description: 'Study for 1 hour', target: 60, unit: 'minutes' }],
    rewards: { exp: 40, gold: 8, statPoints: 0 }, penalty: { description: 'Intelligence stagnates.', hpLoss: 5 }
  },
  {
    title: 'Body Conditioning', description: 'Push your physical limits today.', type: 'Daily', difficulty: 'D',
    subGoals: [{ description: 'Complete a workout session', target: 1 }, { description: 'Do 50 push-ups', target: 50, unit: 'reps' }],
    rewards: { exp: 60, gold: 12, statPoints: 1 }, penalty: { description: 'Your body grows weak.', hpLoss: 15 }
  },
  {
    title: 'Mind Control', description: 'Master your emotions and mental state.', type: 'Daily', difficulty: 'E',
    subGoals: [{ description: 'Meditate for 10 minutes', target: 10, unit: 'minutes' }, { description: 'Record thoughts/feelings', target: 1 }],
    rewards: { exp: 30, gold: 5, statPoints: 0 }, penalty: { description: 'Mental fatigue accumulates.', hpLoss: 8 }
  },
  {
    title: 'Habit Maintenance', description: 'Keep your daily habits running strong.', type: 'Daily', difficulty: 'E',
    subGoals: [{ description: 'Complete all active habits', target: 1 }],
    rewards: { exp: 35, gold: 7, statPoints: 0 }, penalty: { description: 'Discipline weakens.', hpLoss: 5 }
  },

  // Weekly Quests
  {
    title: 'The Weekly Grind', description: 'Dominate the entire week with consistency.', type: 'Weekly', difficulty: 'C',
    subGoals: [{ description: 'Log 7 study sessions', target: 7 }, { description: 'Complete 5 workouts', target: 5 }, { description: 'Maintain habit streak for 7 days', target: 7, unit: 'days' }],
    rewards: { exp: 300, gold: 75, statPoints: 3 }, penalty: { description: 'A week of failure leaves its mark.', hpLoss: 30 }
  },
  {
    title: 'Shadow Commander', description: 'Conquer dungeons and assert your dominance.', type: 'Weekly', difficulty: 'B',
    subGoals: [{ description: 'Clear 3 dungeons', target: 3 }, { description: 'Earn 500 EXP this week', target: 500, unit: 'EXP' }],
    rewards: { exp: 400, gold: 100, statPoints: 5 }, penalty: { description: 'You are not worthy of the throne.', hpLoss: 40 }
  },

  // Main / Story Quests
  {
    title: 'The Awakening', description: 'You have been chosen by the System. Prove yourself worthy.', type: 'Main', difficulty: 'D',
    subGoals: [{ description: 'Complete your profile setup', target: 1 }, { description: 'Log your first workout', target: 1 }, { description: 'Log your first study session', target: 1 }, { description: 'Perform your first mental check-in', target: 1 }],
    rewards: { exp: 200, gold: 50, statPoints: 5 }, penalty: { description: 'The System rejects the weak.', hpLoss: 0 }
  },
  {
    title: 'Choose Your Path', description: 'Select your Job Class and begin specializing.', type: 'Main', difficulty: 'D',
    subGoals: [{ description: 'Select a Job Class', target: 1 }],
    rewards: { exp: 150, gold: 30, statPoints: 3 }, penalty: { description: 'Without purpose, you wander.', hpLoss: 0 }
  },
  {
    title: 'Enter the Gate', description: 'Face your first dungeon challenge.', type: 'Main', difficulty: 'C',
    subGoals: [{ description: 'Clear your first dungeon', target: 1 }],
    rewards: { exp: 300, gold: 80, statPoints: 5 }, penalty: { description: 'Cowardice is not an option.', hpLoss: 20 }
  },

  // Hidden / Emergency
  {
    title: 'Emergency Protocol', description: 'A gate has been detected. Hunters are needed NOW.', type: 'Emergency', difficulty: 'A',
    subGoals: [{ description: 'Complete a dungeon within 24 hours', target: 1 }, { description: 'Complete 100 push-ups', target: 100, unit: 'reps' }],
    rewards: { exp: 500, gold: 150, statPoints: 8 }, penalty: { description: 'The gate breaks. Devastating consequences.', hpLoss: 50 }
  },
  {
    title: 'Hidden Quest: Shadow Extraction', description: 'A rare opportunity to extract a powerful shadow.', type: 'Hidden', difficulty: 'S',
    subGoals: [{ description: 'Maintain a 14-day study streak', target: 14, unit: 'days' }, { description: 'Clear 5 dungeons', target: 5 }],
    rewards: { exp: 1000, gold: 300, statPoints: 15 }, penalty: { description: 'The chance passes forever.', hpLoss: 0 }
  },
];

// ─────────────────────────────────────────────────────────
// DUNGEONS
// ─────────────────────────────────────────────────────────
const dungeons = [
  { name: 'The Forgotten Cavern', difficulty: 'E', type: 'Normal', recommendedLevel: 1, bossName: 'Cave Troll', timeLimitMinutes: 30, rewards: { exp: 50, gold: 15 } },
  { name: 'Goblin Nest', difficulty: 'E', type: 'Normal', recommendedLevel: 3, bossName: 'Goblin King', timeLimitMinutes: 45, rewards: { exp: 80, gold: 20 } },
  { name: 'Shadow Forest', difficulty: 'D', type: 'Normal', recommendedLevel: 8, bossName: 'Dark Treant', timeLimitMinutes: 60, rewards: { exp: 150, gold: 40 } },
  { name: 'Cursed Mine', difficulty: 'D', type: 'Normal', recommendedLevel: 12, bossName: 'Iron Golem', timeLimitMinutes: 60, rewards: { exp: 200, gold: 55 } },
  { name: 'Red Gate of Despair', difficulty: 'C', type: 'Red Gate', recommendedLevel: 20, bossName: 'Demon Knight', timeLimitMinutes: 90, rewards: { exp: 400, gold: 120 } },
  { name: 'Abandoned Temple', difficulty: 'C', type: 'Normal', recommendedLevel: 18, bossName: 'Ancient Guardian', timeLimitMinutes: 75, rewards: { exp: 350, gold: 100 } },
  { name: 'Ice Dragon Lair', difficulty: 'B', type: 'Raid', recommendedLevel: 30, bossName: 'Frost Dragon', timeLimitMinutes: 120, rewards: { exp: 700, gold: 250 } },
  { name: 'Shadow Realm', difficulty: 'B', type: 'Normal', recommendedLevel: 35, bossName: 'Shadow Monarch Clone', timeLimitMinutes: 100, rewards: { exp: 650, gold: 200 } },
  { name: 'Instant Dungeon: Storm Peak', difficulty: 'A', type: 'Instant', recommendedLevel: 50, bossName: 'Thunder Wyvern', timeLimitMinutes: 60, rewards: { exp: 1200, gold: 400 } },
  { name: 'The Abyss Gate', difficulty: 'A', type: 'Red Gate', recommendedLevel: 55, bossName: 'Baran (Demon King)', timeLimitMinutes: 150, rewards: { exp: 1500, gold: 600 } },
  { name: 'Monarchs Dungeon', difficulty: 'S', type: 'Raid', recommendedLevel: 75, bossName: 'Antares (Absolute Being)', timeLimitMinutes: 180, rewards: { exp: 3000, gold: 1500 } },
  { name: 'Gates of Destruction', difficulty: 'S', type: 'Instant', recommendedLevel: 90, bossName: 'Dragon of Destruction', timeLimitMinutes: 120, rewards: { exp: 5000, gold: 3000 } },
];

// ─────────────────────────────────────────────────────────
// CHALLENGES
// ─────────────────────────────────────────────────────────
const challenges = [
  { title: '30-Day Push-Up Challenge', description: 'Complete 100 push-ups every day for 30 days. Build raw strength like an S-rank hunter.', category: 'Fitness', durationDays: 30, isActive: true },
  { title: '21-Day Study Streak', description: 'Study for at least 2 hours every day for 21 consecutive days. Sharpen your mind.', category: 'Study', durationDays: 21, isActive: true },
  { title: '14-Day Mental Reset', description: 'Meditate and journal every day for 14 days to master your mental state.', category: 'Mental', durationDays: 14, isActive: true },
  { title: '7-Day Morning Protocol', description: 'Follow the S-rank morning routine for 7 days: cold shower, workout, study, meditation.', category: 'General', durationDays: 7, isActive: true },
  { title: '30-Day No-Junk-Food', description: 'Eliminate processed food and junk for 30 days. Fuel your body like a hunter.', category: 'Fitness', durationDays: 30, isActive: true },
  { title: '100 Days of Code', description: 'Write code or study programming for at least 1 hour every day for 100 days.', category: 'Study', durationDays: 100, isActive: true },
  { title: 'The Plank Challenge', description: 'Hold a plank for increasing durations over 30 days, starting at 30 seconds.', category: 'Fitness', durationDays: 30, isActive: true },
  { title: 'Sleep Discipline', description: 'Sleep by 11 PM and wake by 6 AM for 21 days. Recovery is part of the grind.', category: 'Mental', durationDays: 21, isActive: true },
  { title: 'Weekly Dungeon Run', description: 'Clear at least 1 dungeon every week for 4 consecutive weeks.', category: 'General', durationDays: 28, isActive: true },
  { title: 'Shadow Army Builder', description: 'Log workouts for 60 days straight — each day is another shadow extracted.', category: 'Fitness', durationDays: 60, isActive: true },
];

// ─────────────────────────────────────────────────────────
// SKILLS & ITEMS & BOSS
// ─────────────────────────────────────────────────────────
const skills = [
  { name: 'Consistency I', description: 'Master daily execution. Grants bonus resilience.', category: 'Discipline', icon: '🔥', levelRequired: 1, rankRequired: 'E', effects: { description: '+2 Vitality', statBoost: { stat: 'vitality', amount: 2 } } },
  { name: 'Deep Work I', description: 'Eliminate distractions for intense focus.', category: 'Intelligence', icon: '🧠', levelRequired: 3, rankRequired: 'E', effects: { description: '+3 Intelligence', statBoost: { stat: 'intelligence', amount: 3 } } },
  { name: 'Iron Will', description: 'Refuse to surrender to fatigue.', category: 'Discipline', icon: '🛡️', levelRequired: 5, rankRequired: 'D', effects: { description: '+5 Vitality', statBoost: { stat: 'vitality', amount: 5 } } },
  { name: 'Beast Mode', description: 'Unleash physical dominance during workouts.', category: 'Strength', icon: '⚡', levelRequired: 8, rankRequired: 'D', effects: { description: '+5 Strength', statBoost: { stat: 'strength', amount: 5 } } },
  { name: 'Mindfulness', description: 'Master perception and emotional clarity.', category: 'Perception', icon: '👁️', levelRequired: 10, rankRequired: 'C', effects: { description: '+5 Perception', statBoost: { stat: 'perception', amount: 5 } } },
  { name: 'Grand Scholar', description: 'Achieve supreme intellectual absorption.', category: 'Intelligence', icon: '📖', levelRequired: 15, rankRequired: 'B', effects: { description: '+8 Intelligence', statBoost: { stat: 'intelligence', amount: 8 } } },
  { name: 'Shadow Monarch Instinct', description: 'Awaken the ultimate presence of a Monarch.', category: 'Discipline', icon: '👑', levelRequired: 25, rankRequired: 'S', effects: { description: '+15 All Stats', statBoost: { stat: 'strength', amount: 15 } } },
];

const items = [
  { name: 'Streak Saver Token', description: 'Protects your streak from resetting if a day is missed.', rarity: 'Rare', type: 'consumable', icon: '🛡️', effect: { type: 'streak_saver', value: 1 } },
  { name: 'XP Elixir', description: 'Instantly grants 250 XP to your hunter.', rarity: 'Uncommon', type: 'consumable', icon: '🧪', effect: { type: 'xp', value: 250 } },
  { name: 'Stat Elixir', description: 'Grants 3 bonus Stat Points.', rarity: 'Epic', type: 'consumable', icon: '✨', effect: { type: 'stat_point', value: 3 } },
  { name: 'Monarch Crest', description: 'Equips the legendary title "Monarch of Discipline".', rarity: 'Legendary', type: 'badge', icon: '👑', effect: { type: 'title', titleReward: 'Monarch of Discipline' } },
];

// ─────────────────────────────────────────────────────────
// MAIN SEED FUNCTION
// ─────────────────────────────────────────────────────────
async function seedDatabase() {
  try {
    console.log('🔗 Connecting to MongoDB Atlas...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB Atlas!\n');

    // Clear existing seed data
    console.log('🗑️  Clearing existing data...');
    await Achievement.deleteMany({});
    await Quest.deleteMany({});
    await Dungeon.deleteMany({});
    await Challenge.deleteMany({});
    await Skill.deleteMany({});
    await Item.deleteMany({});
    await Boss.deleteMany({});
    console.log('   Done clearing.\n');

    // Insert all data
    console.log('📚 Seeding Achievements...');
    const insertedAchievements = await Achievement.insertMany(achievements);

    console.log('📜 Seeding Quests...');
    const insertedQuests = await Quest.insertMany(quests);

    console.log('🏰 Seeding Dungeons...');
    const insertedDungeons = await Dungeon.insertMany(dungeons);

    console.log('⚔️  Seeding Challenges...');
    const insertedChallenges = await Challenge.insertMany(challenges);

    console.log('⚡ Seeding Skills...');
    const insertedSkills = await Skill.insertMany(skills);

    console.log('🎒 Seeding Items...');
    const insertedItems = await Item.insertMany(items);

    console.log('👹 Seeding Boss Battle...');
    await Boss.create({
      name: 'The Procrastination King',
      title: 'Monarch of Distraction',
      description: 'A formidable entity feeding on unfulfilled goals. Complete real-world activities to strike!',
      maxHp: 10000,
      currentHp: 10000,
      rewards: { xp: 2500, title: 'Sloth Slayer', statPoints: 10 }
    });

    console.log('\n🎉 ─── SEED COMPLETE ───');
    console.log(`   Achievements : ${insertedAchievements.length}`);
    console.log(`   Quests       : ${insertedQuests.length}`);
    console.log(`   Dungeons     : ${insertedDungeons.length}`);
    console.log(`   Challenges   : ${insertedChallenges.length}`);
    console.log(`   Skills       : ${insertedSkills.length}`);
    console.log(`   Items        : ${insertedItems.length}`);
    console.log('\n✅ Database is ready. You can now register and login!');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
}

seedDatabase();
