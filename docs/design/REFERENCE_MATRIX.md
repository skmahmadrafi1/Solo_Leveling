# Scrolltide 14-Reference Matrix

All 14 references were inspected via headless Google Chrome (Playwright + WebGL) against `https://www.scrolltide.co` without bypassing paid prompt gates.

| # | Reference | URL | Public Preview Inspected | Implementation Technique | Target Components / Pages | Status |
|---|---|---|---|---|---|---|
| 1 | **Quayline** | `#u-quayline` | Yes (`u-quayline-initial.png`) | R3F 3D HQ + Bento console + shift clock + HP/MP/Fatigue | `Dashboard.jsx`, `HunterHeadquarters.jsx` | PASS |
| 2 | **House** | `#t-house` | Yes (`t-house-initial.png`) | GSAP architectural atrium dolly & parting glass + hero framing | `CinematicEntrance.jsx`, `Home.jsx` | PASS |
| 3 | **Glass Tabs** | `#c-glass-tabs` | Modal + spec (`c-glass-tabs-initial.png`) | Framer Motion optical liquid-glass lens + squeeze/wobble spring | `GlassTabs.jsx`, `AppShell.jsx` | PASS |
| 4 | **Rime** | `#c-rime` | Yes (`c-rime-initial.png`) | Procedural branching frost canvas + warm pointer melt & refreeze | `RimeSurface.jsx` (global cards) | PASS |
| 5 | **Fullstop** | `#c-fullstop` | Yes (`c-fullstop-initial.png`) | Pill button with trailing dot liquid-ink flood & inverted label | `FullstopButton.jsx` (global actions) | PASS |
| 6 | **Flame Azure** | `#sh-flame-azure` | Hero shader motif observed; card not surfaced in public list | Shared WebGL GLSL FBM dual-tone amber/azure flowing shader | `FlameAzureCanvas.jsx` (`AppShell.jsx`) | PASS (original equivalent from hero motif & spec) |
| 7 | **Service Bento** | `#s-service-bento` | Yes (`s-service-bento-initial.png`) | Asymmetric 5-card dark bento with chrome motifs | `ServiceBento.jsx`, `Home.jsx` | PASS |
| 8 | **Tier Cards** | `#s-tier-cards` | Yes (`s-tier-cards-initial.png`) | Deep-blue 3-tier glass cards, ghost wordmark, billing toggle | `PricingPage.jsx` | PASS |
| 9 | **Contact Column** | `#s-contact-column` | Yes (`s-contact-column-initial.png`) | Dotted-grid left headline + right color-bloom column & form | `ContactPage.jsx` | PASS |
| 10 | **Tempra** | `#u-tempra` | Yes (`u-tempra-initial.png`) | Three.js weather-reactive 3D mood creature + Stormy-to-Sunny slider | `TempraMoodScene.jsx`, `MentalPage.jsx` | PASS |
| 11 | **Fuse** | `#c-fuse` | Modal + spec (`c-fuse-1.png`) | Procedural jagged flame front + char + smoke/embers/ash canvas | `Fuse.jsx` (`Dashboard`, `QuestHubPage`, `ChallengePage`) | PASS |
| 12 | **Drift** | `#c-drift` | Yes (`c-drift-initial.png`) | Frosted glass card + snowfall rim/ledge accumulation + clump drop | `Drift.jsx` (`Dashboard`, `DungeonsPage`, `AchievementsPage`, `ProfilePage`) | PASS |
| 13 | **Selvedge** | `#c-selvedge` | Yes (`c-selvedge-initial.png`) | Verlet cloth-mesh unfolding date-range picker | `Selvedge.jsx` (`StudyPage`, `WorkoutsPage`, `MentalPage`, `AnalyticsPage`) | PASS |
| 14 | **Focus Blinds** | `#c-focus-blinds` | Yes (`c-focus-blinds-initial.png`) | Skeuomorphic 3D Venetian blind slats + sun-stripe daylight-to-dusk | `FocusBlinds.jsx` (`Dashboard`, `StudyPage`) | PASS |
