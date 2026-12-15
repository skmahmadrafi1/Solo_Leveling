# AGENTS.md — Solo Leveling V3.0 Architecture & Resume Guide

## Project Stack
- **Frontend**: React 18, Vite 5, React Router v6, Framer Motion, Three.js / React Three Fiber v8 + Drei v9, GSAP, Recharts, Axios, Playwright (devDependency).
- **Backend**: Node.js, Express 5, Mongoose 9, MongoDB (`127.0.0.1:27017`), JWT (`bcryptjs` + `jsonwebtoken`).

## Key V3 Directories
- `frontend/src/design-system/tokens.js` — Shared Quayline + Solo Leveling design tokens.
- `frontend/src/motion/motionConfig.js` — 7-layer motion presets, springs, reduced-motion helpers, `triggerRPGEvent`.
- `frontend/src/navigation/routeRegistry.js` — Centralized 5-category auth nav, account menu, public nav, and breadcrumb resolver.
- `frontend/src/layouts/AppShell.jsx` — Persistent shell with `FlameAzureCanvas`, `GlassTabs` primary & secondary navigation, account dropdown, breadcrumbs, and `RPGEventOverlay`.
- `frontend/src/components/scrolltide/` — `GlassTabs.jsx`, `RimeSurface.jsx`, `FullstopButton.jsx`, `FlameAzureCanvas.jsx`, `ServiceBento.jsx`, `Fuse.jsx`, `Drift.jsx`, `Selvedge.jsx`, `FocusBlinds.jsx`.
- `frontend/src/components/cinematic/` — `CinematicEntrance.jsx`, `HunterHeadquarters.jsx`, `SceneLighting.jsx`, `SceneCamera.jsx`, `SceneFallback.jsx`, `TempraMoodScene.jsx`, `RPGEventOverlay.jsx`.

## Backend Security & Progression Rules
- `User.js` strips `password` in `toJSON` & `toObject`; controllers also use `.select('-password')`.
- `progressionService.js` enforces atomic idempotency via `RewardClaim` unique `{ user, source, sourceId }` index.
- `authController.js` uses atomic `findOneAndUpdate` on `completeQuest`, persists real activity logs in `quickActivity`, and provides `POST /api/auth/recovery-quest` + `PUT /api/auth/preferences`.
- `contactRoutes.js` / `contactController.js` persist support tickets to `ContactMessage` with rate limiting.

## Development & Testing Commands
- Frontend build: `cd frontend; npm run build`
- Backend dev: `cd backend; node server.js`
- Dev-only Component Laboratory: `/preview-components` (only mounted when `import.meta.env.DEV` is true).
