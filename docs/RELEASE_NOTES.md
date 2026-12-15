# Release Notes — Solo Leveling V3.0

## Summary
Complete V3.0 cinematic reconstruction, official branding update, UI dark-theme polish, and backend security/idempotency hardening.

## Key Highlights
- **Official Branding**: Added `solo-favicon.ico` / `solo-favicon.png`, updated browser title to `Solo Leveling | The System`, and integrated `solo-navbar-logo.png` across the navbar, auth cards, dashboard header, and footer.
- **Scrolltide Visual & Interaction System**: Implemented `GlassTabs` 5-category navigation, `RimeSurface`, `FullstopButton`, `FlameAzureCanvas`, `ServiceBento`, `CinematicEntrance` (House), `HunterHeadquarters` (Quayline 3D HQ), `TempraMoodScene` (Tempra), `Fuse`, `Drift`, `Selvedge`, and `FocusBlinds`.
- **New Pages**: Added `/workouts`, `/analytics`, `/quests`, `/pricing`, `/contact`, `/settings`, and 404 fallback.
- **Dark Theme & CSS Polish**: Eliminated initial load white flash, styled native `<select>`/`<option>` and browser autofill for dark mode, unified design tokens in `index.css`, and aligned legacy modals.
- **Backend Security & Progression**: Prevented password hash leaks, added atomic `RewardClaim` XP idempotency, fixed concurrent quest/dungeon completion races, persisted legitimate activity logs in `quickActivity`, and added `/api/contact` and `/api/auth/preferences`.
