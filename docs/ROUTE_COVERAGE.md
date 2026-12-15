# Route Coverage — Solo Leveling V3.0

| Route | Component | Navigation Category | Verification |
|---|---|---|---|
| `/` | `Home.jsx` | Public (`Home`) | PASS |
| `/login` | `Login.jsx` | Public (`Login`) | PASS |
| `/register` | `Register.jsx` | Public (`Get started`) | PASS |
| `/pricing` | `PricingPage.jsx` | Public / Account | PASS |
| `/contact` | `ContactPage.jsx` | Public / Account | PASS |
| `/dashboard` | `Dashboard.jsx` | Command Center | PASS |
| `/analytics` | `AnalyticsPage.jsx` | Command Center | PASS |
| `/quests` | `QuestHubPage.jsx` | Quests | PASS |
| `/challenges` | `ChallengePage.jsx` | Quests | PASS |
| `/challenges/create` | `CreateChallengePage.jsx` | Quests | PASS |
| `/challenges/:id` | `ChallengeDetailPage.jsx` | Quests | NOT TESTED (requires created challenge ID in live UI run; build verified) |
| `/study` | `StudyPage.jsx` | Growth | PASS |
| `/workouts` | `WorkoutsPage.jsx` | Growth | PASS |
| `/habits` | `HabitPage.jsx` | Growth | PASS |
| `/mental` | `MentalPage.jsx` | Growth | PASS |
| `/dungeons` | `DungeonsPage.jsx` | Hunter Realm | PASS |
| `/boss` | `BossPage.jsx` | Hunter Realm | PASS |
| `/shadows` | `ShadowArmyPage.jsx` | Hunter Realm | PASS |
| `/skills` | `SkillTreePage.jsx` | Hunter Realm | PASS |
| `/inventory` | `InventoryPage.jsx` | Hunter Realm | PASS |
| `/guilds` | `GuildsPage.jsx` | Community | PASS |
| `/leaderboard` | `LeaderboardPage.jsx` | Community | PASS |
| `/profile` | `ProfilePage.jsx` | Account | PASS |
| `/achievements` | `AchievementsPage.jsx` | Account | PASS |
| `/settings` | `SettingsPage.jsx` | Account | PASS |
| `/preview-components` | `ComponentPreviewPage.jsx` | Dev-only (`import.meta.env.DEV`) | PASS |
| `*` | `NotFoundPage.jsx` | Fallback | PASS |
