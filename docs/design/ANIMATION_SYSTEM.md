# 7-Layer Animation Architecture

Configured centrally in `frontend/src/motion/motionConfig.js`:

1. **Layer 1 — Ambient Environmental Motion**: Shared GPU `FlameAzureCanvas` shader, `HunterHeadquarters` patrol drone & light masts, `TempraMoodScene` weather particles.
2. **Layer 2 — Page Entrance & Exit**: `pageTransitionVariants` (`opacity`, `y`, `blur`) applied across reconstructed pages.
3. **Layer 3 — Section Reveals & Scroll Choreography**: `staggerContainerVariants` & `bentoItemVariants` (`whileInView`) in `ServiceBento.jsx`, plus `CinematicEntrance.jsx` (GSAP architectural dolly & parting glass doors).
4. **Layer 4 — Component Layout Transitions**: `GlassTabs` spring lens (`stiffness: 360, damping: 26`), `Selvedge` Verlet spring cloth mesh unfolding.
5. **Layer 5 — Pointer, Hover, Focus & Press**: `RimeSurface` warm pointer melt, `FullstopButton` liquid-ink dot flood + tactile press scale, `Drift` click-to-detach snow clumps.
6. **Layer 6 — Meaningful Functional Feedback**: `FocusBlinds` daylight-to-dusk slat tilt dimming nonessential UI during study focus; `Fuse` jagged combustion countdown on expiring quests/challenges.
7. **Layer 7 — Special RPG Events**: `RPGEventOverlay` (`triggerRPGEvent`) triggered strictly by confirmed backend responses (level-up, rank-up, quest completion, dungeon clear, boss defeat, skill unlock, shadow summon).

All layers honor `prefers-reduced-motion` and the persistent `reducedMotion` user preference in `SettingsPage.jsx`.
