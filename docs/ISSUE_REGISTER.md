# Prioritized Issue Register

| ID | Severity | Area | Finding | Resolution | Status |
|---|---|---|---|---|---|
| SEC-01 | Critical | `User.js`, `authController.js`, `progressionService.js` | User queries returned `password` bcrypt hash. | Stripped `password` in `User` `toJSON`/`toObject` + `.select('-password')`. | FIXED |
| SEC-02 | High | `server.js` | Missing rate limiting & verbose production errors. | Added rate limiter on `/api/auth` & `/api/contact`; sanitized production error handler. | FIXED |
| PRG-01 | Critical | `progressionService.js` | Unused `sourceId` allowed duplicate XP on concurrent requests. | Added `RewardClaim` unique `{ user, source, sourceId }` index. | FIXED |
| PRG-02 | High | `authController.js` (`completeQuest`) | Race-condition double quest completion. | Replaced with atomic `User.findOneAndUpdate` on `isCompleted: false`. | FIXED |
| ACT-01 | High | `authController.js` (`quickActivity`) | Awarded XP without DB records; invalid `StudySession.sessionType` enum fixed (`Manual`/`FocusMode`). | Persists real `StudySession`/`WorkoutLog`/`MentalLog` with 15s cooldown. | FIXED |
| REC-01 | Medium | `WeaknessRecoveryWidget.jsx` | Used generic `quick-activity` meditation. | Added `POST /api/auth/recovery-quest` and wired widget. | FIXED |
| DNG-01 | High | `dungeonController.js` (`clearDungeon`) | Missing participation check & atomic state transition. | Enforced `participants: req.user._id` + atomic `Open -> Cleared`. | FIXED |
| ANL-01 | Medium | `authController.js` | Fake `0.95`/`0.9` score multipliers & hardcoded `startOfMonth`. | Computed real 7-day / 30-day DB query windows. | FIXED |
| UI-01 | High | `index.html`, `index.css`, all pages & modals | Legacy navigation clutter, native white select/autofill risks, checkbox width leak, inconsistent modal glows, dead footer `/guild` link. | Rebuilt `AppShell` + `GlassTabs`, fixed CSS root tokens/autofill/selects/checkboxes, aligned modals, fixed footer link, verified 0 white backgrounds across 25 routes. | FIXED |
