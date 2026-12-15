# Visual Comparison — Scrolltide References vs. Implementation

All visual comparisons below are based on actual Playwright headless Chrome captures stored in `docs/references/`.

## 1. Quayline (`#u-quayline`) vs. `Dashboard.jsx` + `HunterHeadquarters.jsx`
- **Reference**: `docs/references/u-quayline-initial.png`
- **Implementation**: `docs/references/impl-dashboard-desktop.png`, `docs/references/impl-dashboard-zone-focus.png`, `docs/references/impl-dashboard-tablet.png`, `docs/references/impl-dashboard-mobile.png`
- **Observed Match**:
  - Floating dark operations window (`rgba(14, 17, 23, 0.92)`) over a dim loft backdrop (`#07090d`).
  - Left vertical icon rail (48px on desktop, hidden cleanly on mobile `< 768px`), top KPI bar (`RANK / LVL`, `XP PROGRESS`, `QUESTS`, `STAT PTS`), shift-clock scrubber (`07:00`–`22:00`), and hunter profile pill.
  - Central 3D Hunter Headquarters (`HQ — LIVE MODEL`) with 7 interactive zones, sodium light masts, patrol sentinel, `Activity Heat` toggle, smooth camera focus on zone click, and floating Zone Callout Card (`GAT-05 Dungeon Gates`).
  - Surrounding Bento panels: Boss Raid / Main Quest, Focus Blinds environmental switch, Daily Quest Lanes, Attribute Velocity sparkline + Quick Strikes, and Drift Hunter Status card.
- **Discrepancy Fixed**: Initial capture showed `<Html distanceFactor={14}>` scaling up too large on zoomed-in zones; removed `distanceFactor` and hid the hover label when the Callout Card is active, verified clean in the follow-up capture.

## 2. House (`#t-house`) vs. `CinematicEntrance.jsx`
- **Reference**: `docs/references/t-house-initial.png`
- **Implementation**: `docs/references/impl-house-entrance.png`
- **Observed Match**: Symmetrical architectural atrium perspective with ceiling soffit, floor reflection plane, parting glass/obsidian doors, horizon line, GSAP dolly-in, and non-blocking `Enter HQ →` / `ESC` skip + `sessionStorage` once-per-session guard.

## 3. Fuse (`#c-fuse`) vs. `Fuse.jsx`
- **Reference**: `docs/references/c-fuse-1.png` (preview media box rendered dark/blank in headless capture; modal description & tags verified)
- **Implementation**: `docs/references/impl-components-1.png`
- **Observed Match**: Jagged procedural noise combustion edge, white-hot core + orange flame + charred carbon rim, rising smoke wisps, glowing embers, falling ash flakes, and synchronized rolling countdown.

## 4. Drift (`#c-drift`) vs. `Drift.jsx`
- **Reference**: `docs/references/c-drift-initial.png`
- **Implementation**: `docs/references/impl-components-1.png`, `docs/references/impl-selvedge-unfolding.png`
- **Observed Match**: Frosted dark glass card with `1px` top rim, continuous snowfall, snow accumulation along the top rim and `[data-drift-ledge]` elements (`S-RANK` and bar tops), and interactive snow-clump detachment with gravity on click.

## 5. Selvedge (`#c-selvedge`) vs. `Selvedge.jsx`
- **Reference**: `docs/references/c-selvedge-initial.png`
- **Implementation**: `docs/references/impl-selvedge-unfolding.png` (mid-unfold cloth mesh), `docs/references/impl-selvedge-settled.png` (settled calendar)
- **Observed Match**: Dark pill trigger (`Nov 18 – 27`), Verlet spring-cloth mesh unfolding from the trigger with crease shading and hem swing, settling flat into a full date-range calendar with range highlighting, presets (`7D`, `30D`, `90D`), and keyboard/outside-click handling. Integrated into `StudyPage.jsx` for session date filtering.

## 6. Focus Blinds (`#c-focus-blinds`) vs. `FocusBlinds.jsx`
- **Reference**: `docs/references/c-focus-blinds-initial.png`
- **Implementation**: `docs/references/impl-components-1.png` (open daylight) & `docs/references/impl-components-2.png` (closed dusk)
- **Observed Match**: Skeuomorphic pill window track with 9 rotating Venetian blind slats, sliding circular sun/moon knob, projected diagonal sun stripes on the backdrop when open, and smooth daylight-to-dusk transition when closed (`Blinds down. Deep work.`). Integrated into `Dashboard.jsx` to subdue nonessential panels during focus mode.
