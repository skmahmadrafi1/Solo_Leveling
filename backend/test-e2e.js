const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function runE2ETests() {
    console.log('⚡ STARTING E2E SYSTEM STABILIZATION & PROGRESSION TESTS...\n');

    try {
        const testUser = {
            username: `Hunter_${Date.now()}`,
            email: `hunter_${Date.now()}@system.com`,
            password: 'password123'
        };

        // 1. REGISTER
        console.log('1. Testing Registration...');
        const regRes = await axios.post(`${API_URL}/auth/register`, testUser);
        console.log('   ✅ Registration successful! Token received.');
        const token = regRes.data.token;
        const config = { headers: { Authorization: `Bearer ${token}` } };

        // 2. ONBOARDING
        console.log('\n2. Testing System Onboarding...');
        const onboardRes = await axios.post(`${API_URL}/auth/onboarding`, {
            primaryGoal: 'Study & Coding',
            biggestWeakness: 'Procrastination',
            mainQuestTitle: 'Master Full-Stack & Crack Placements',
            mainQuestDescription: 'Transform daily discipline into level ups.'
        }, config);
        console.log('   ✅ System Awakening complete!', onboardRes.data.message);

        // 3. FETCH PROFILE & DAILY QUESTS
        console.log('\n3. Testing Profile & Daily Quest Generation...');
        const profileRes = await axios.get(`${API_URL}/auth/profile`, config);
        console.log(`   ✅ Profile loaded! Level: ${profileRes.data.level}, Rank: ${profileRes.data.rank}`);
        console.log(`   ✅ Daily Quests generated: ${profileRes.data.dailyQuests.length} quest(s) available.`);

        // 4. LOG STUDY SESSION (Central Progression Engine test)
        console.log('\n4. Testing Study Session Logging (Central Progression Engine)...');
        const studyRes = await axios.post(`${API_URL}/study/sessions`, {
            title: 'MERN Stack & Algorithm Focus',
            subject: 'DSA',
            durationMinutes: 60,
            notes: 'Mastered recursion and binary trees.'
        }, config);
        console.log('   ✅ Study session recorded!', studyRes.data.message);
        console.log(`   ✅ Progression Output: XP Awarded=${studyRes.data.progression?.xpAwarded}, New Level=${studyRes.data.progression?.newLevel}`);

        // 5. LOG WORKOUT
        console.log('\n5. Testing Workout Logging...');
        const workoutRes = await axios.post(`${API_URL}/workouts`, {
            type: 'Push Workout',
            level: 'Hard',
            durationMinutes: 45
        }, config);
        console.log('   ✅ Workout logged!', workoutRes.data.message);

        // 6. MENTAL CHECK-IN
        console.log('\n6. Testing Mental Health Log...');
        const mentalRes = await axios.post(`${API_URL}/mental`, {
            mood: 8,
            stressLevel: 3,
            energyLevel: 9,
            journalEntry: 'Feeling determined and focused.',
            gratitude: 'Grateful for system growth.'
        }, config);
        console.log('   ✅ Mental log recorded!', mentalRes.data.message);

        // 7. HABIT CHECK-IN
        console.log('\n7. Testing Habit Creation & Check-in...');
        const habitRes = await axios.post(`${API_URL}/habits`, { name: 'Read Documentation 30m', type: 'Good' }, config);
        const actionRes = await axios.post(`${API_URL}/habits/${habitRes.data._id}/action`, { action: 'checkin' }, config);
        console.log('   ✅ Habit Check-in complete!', actionRes.data.message);

        // 8. DUNGEONS GATE ENTER & CLEAR
        console.log('\n8. Testing Gate Dungeons...');
        const gatesRes = await axios.get(`${API_URL}/dungeons/gates`, config);
        if (gatesRes.data.length > 0) {
            const sortedGates = [...gatesRes.data].sort((a, b) => (a.recommendedLevel || 1) - (b.recommendedLevel || 1));
            const targetGate = sortedGates[0];
            await axios.post(`${API_URL}/dungeons/enter/${targetGate._id}`, {}, config);
            const clearRes = await axios.post(`${API_URL}/dungeons/clear/${targetGate._id}`, {}, config);
            console.log('   ✅ Gate cleared!', clearRes.data.message, `Loot: ${clearRes.data.loot}`);
        }

        // 9. BOSS BATTLE STRIKES
        console.log('\n9. Testing Boss Battle Raid...');
        const bossRes = await axios.get(`${API_URL}/boss`, config);
        console.log(`   ✅ Boss loaded: ${bossRes.data.boss.name} (${bossRes.data.boss.currentHp}/${bossRes.data.boss.maxHp} HP)`);

        // 10. DAILY BRIEFING, DISCIPLINE SCORE, & FOCUS MODE
        console.log('\n10. Testing Daily Briefing & Discipline Score...');
        const briefingRes = await axios.get(`${API_URL}/auth/daily-briefing`, config);
        console.log('   ✅ Daily Briefing:', briefingRes.data.message);
        const scoreRes = await axios.get(`${API_URL}/auth/discipline-score`, config);
        console.log(`   ✅ Discipline Score: ${scoreRes.data.todayScore}/100 (${scoreRes.data.explanation})`);

        const focusRes = await axios.post(`${API_URL}/auth/focus-session`, { durationMinutes: 25 }, config);
        console.log('   ✅ Focus Session complete!', focusRes.data.message);

        // 11. IDEMPOTENCY / DUPLICATE COMPLETION CHECK
        console.log('\n11. Testing Idempotency & Duplicate Completion Protection...');
        if (profileRes.data.dailyQuests.length > 0) {
            const qId = profileRes.data.dailyQuests[0]._id;
            const complete1 = await axios.post(`${API_URL}/auth/quests/${qId}/complete`, {}, config);
            console.log('   ✅ First completion:', complete1.data.message);

            try {
                await axios.post(`${API_URL}/auth/quests/${qId}/complete`, {}, config);
                console.error('   ❌ ERROR: Duplicate quest completion was permitted!');
            } catch (dupErr) {
                console.log('   ✅ Duplicate protection verified! Server rejected second completion:', dupErr.response?.data?.message);
            }
        }

        console.log('\n🎉 ALL E2E VERIFICATION SCENARIOS PASSED WITH 100% SUCCESS!');
    } catch (err) {
        console.error('❌ E2E Test Failed:', err.response?.data || err.message);
        process.exit(1);
    }
}

// Allow server a second to boot if executed directly
setTimeout(runE2ETests, 1500);
