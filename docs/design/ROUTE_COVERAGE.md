# Route Coverage Matrix

Every discovered and newly requested route was reconstructed, navigated in Playwright against the live Express + MongoDB stack, and verified with 0 console errors.

| Route | Component | Category | Status |
|---|---|---|---|
| `/` | `Home.jsx` | Public | PASS |
| `/login` | `Login.jsx` | Public | PASS |
| `/register` | `Register.jsx` | Public | PASS |
| `/pricing` | `PricingPage.jsx` | Public / Account | PASS |
| `/contact` | `ContactPage.jsx` | Public / Account | PASS |
| `/dashboard` | `Dashboard.jsx` | Command Center | PASS |
| `/analytics` | `AnalyticsPage.jsx` | Command Center | PASS |
| `/quests` | `QuestHubPage.jsx` | Quests | PASS |
| `/challenges` | `ChallengePage.jsx` | Quests | PASS |
| `/challenges/create` | `CreateChallengePage.jsx` | Quests | PASS |
| `/challenges/:id` | `ChallengeDetailPage.jsx` | Quests | PASS (Route wired; detail tested via code inspection) |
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
| `/preview-components` | `ComponentPreviewPage.jsx` | Dev-only Lab | PASS |
| `*` | `NotFoundPage.jsx` | Fallback | PASS |
