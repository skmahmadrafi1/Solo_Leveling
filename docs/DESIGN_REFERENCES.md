# Design References — Scrolltide Inspection Findings

Inspected via Playwright (headless Google Chrome with WebGL) on `2026-12-15`.
All six references on `https://www.scrolltide.co` are gated behind paid plans for prompt source code; per directive Section 03, no paywalls were bypassed and all implementations are original equivalents derived from the public previews and behavioral specifications.

## 1. Quayline (`https://www.scrolltide.co/#u-quayline`)
- **Screenshot**: `docs/references/u-quayline-initial.png`
- **Tags**: `DASHBOARD`, `LOGISTICS`, `3D`, `THREE.JS`, `REACT THREE FIBER`, `GLASSMORPHISM`, `REACT`
- **Observed Description**: "A container terminal control window floating in a dim loft, over a live 3D yard. Cranes discharge a moored ship while gantries and trucks work six container blocks under light masts. Click a block for its fill and dwell, turn on dwell heat, and scrub the shift clock from daylight to sodium-lit night. The bay plan, berth window, gate lanes, moves per hour and reefer alarms sit around the yard."
- **Visual & Layout Architecture**:
  - **Outer backdrop**: Dim, warm-lit architectural loft / ambient backdrop (`#0b0d11` with subtle warm amber/cool slate depth) so the operations console feels like a floating physical command window.
  - **Floating Operations Window**: Dark translucent slate (`rgba(15, 18, 24, 0.88)`), crisp `1px solid rgba(255,255,255,0.08)` border, `16px` radius, subtle inner highlight, dense precision HUD typography (`Inter` + `JetBrains Mono` / tabular numerals).
  - **Left Icon Rail**: Compact vertical rail (~48px) with 6–7 operational view/layer toggles.
  - **Top Header Bar**: Brand badge (`QUAYLINE` -> `SYSTEM HQ`), active zone/location pill, 4 compact KPI metric readouts (`BERTH RATE`, `YARD`, `GATE TURN`, `MOVES TODAY` -> `HUNTER RANK`, `DISCIPLINE`, `STREAK`, `XP / LEVEL`), shift/environment clock scrubber (daylight to sodium-lit night), and hunter profile badge.
  - **Bento Operations Grid around Central 3D Scene**:
    - **Center-Left (Primary)**: Live 3D environment (`YARD - LIVE MODEL`) occupying ~60% width / ~55% height of the upper grid, with interactive zones, light masts, camera focus on click, floating contextual callout card (`Block C2` -> Zone detail popover with quick actions), and bottom telemetry pills.
    - **Top-Right**: Active Operation / Boss / Main Quest panel with progress bars + dense grid matrix (e.g. Quest/Dungeon Bay Matrix).
    - **Middle-Right**: Timeline / Berth Window Gantt bar (`48H` / `WEEKLY TIMELINE`).
    - **Bottom-Left**: Status Lanes (`GATE - 8 LANES` -> `DAILY QUESTS & HABIT LANES` vertical indicators).
    - **Bottom-Center**: Sparkline area chart (`TERMINAL MOVES / HOUR` -> `XP & ACTIVITY VELOCITY`).
    - **Bottom-Right**: Alerts / Sub-status sparklines (`REEFER - BLOCK C2` -> `SYSTEM ALERTS & WEAKNESS RECOVERY` with action buttons).
- **Solo Leveling Mapping**:
  - Central 3D Hunter Headquarters with 7 interactive zones: Command Center, Training Grounds, Knowledge & Study Chamber, Discipline Chamber, Dungeon Gates, Shadow Army HQ, Achievement Chamber.

## 2. House (`https://www.scrolltide.co/#t-house`)
- **Screenshot**: `docs/references/t-house-initial.png`
- **Tags**: `HERO`, `REACT`, `NEXTJS`, `MOTION`
- **Observed Description**: "Warm, architectural motion with the quiet confidence of somewhere built to last — a hero for brands putting down roots."
- **Visual & Behavioral Observations**:
  - Architectural interior perspective looking straight down a symmetrical room through floor-to-ceiling glass walls toward an expansive horizon/infinity pool.
  - Minimalist top navigation bar (`THE VILLA`, `AMENITIES`, `JOURNAL`, `CONTACT`, CTA pill).
  - Smooth, unhurried camera push-in / parallax reveal, layered architectural framing (ceiling soffit, side columns/curtains, glass mullions, exterior horizon), warm neutral stone/timber palette transitioning into crisp System HUD.
- **Solo Leveling Mapping**:
  - `CinematicEntrance.jsx`: A 3D/layered architectural System Awakening portal sequence where the user enters the Hunter Headquarters through towering obsidian-and-glass monolithic doors opening onto the HQ vista, with smooth camera dolly-in, skip button, and `localStorage`/`sessionStorage` guard so it doesn't replay unnecessarily.

## 3. Fuse (`https://www.scrolltide.co/#c-fuse`)
- **Screenshot**: `docs/references/c-fuse-1.png` (preview media box rendered dark/blank in headless capture; specification & tags verified from modal).
- **Tags**: `TIMER`, `COUNTDOWN`, `FIRE`, `PARTICLES`, `PLAYFUL`, `WEBGL`, `REACT`
- **Observed Description**: "A self-destructing note that burns from the end in — a jagged flame front, glowing char that crumbles to flakes, rising smoke, and a countdown that rolls to zero."
- **Required Implementation**:
  - Canvas/WebGL-backed progressive burn mask (`Fuse.jsx`) driven by real countdown/progress (`0..1`).
  - Procedural noise-driven jagged combustion edge (not linear opacity/fade).
  - Multi-band edge shader/gradient: white-yellow hot core -> orange flame -> glowing ember char -> blackened ash edge.
  - Particle system emitting rising smoke wisps, glowing upward embers, and falling charred ash flakes.
  - Rolling tabular countdown timer synchronized with the burn progress.

## 4. Drift (`https://www.scrolltide.co/#c-drift`)
- **Screenshot**: `docs/references/c-drift-initial.png`
- **Tags**: `CARD`, `WEATHER`, `GLASS`, `SNOW`, `PARTICLES`, `PHYSICS`, `SHADER`, `WEBGL`, `CLICK`, `REACT`
- **Observed Description**: "A snowfall glass card where snow settles on its rim, its bars and the tops of its letters — tap it and the snow breaks off in clumps and tumbles away."
- **Visual & Behavioral Observations**:
  - Frosted dark glass card with a crisp `1px` bright top/side rim.
  - Continuous diagonal/gentle snowfall particles in background and foreground.
  - White snow caps accumulating along the card's top rim, top edges of internal bar/metric elements, and top edges of large display typography.
  - Clicking/tapping or hovering/shaking detaches accumulated snow into physics-driven clumps that tumble downward with gravity and rotation, then gradually re-accumulates.

## 5. Selvedge (`https://www.scrolltide.co/#c-selvedge`)
- **Screenshot**: `docs/references/c-selvedge-initial.png`
- **Tags**: `DATE-PICKER`, `CALENDAR`, `RANGE`, `DROPDOWN`, `CLOTH`, `PHYSICS`, `WEBGL`, `CANVAS`, `REACT`
- **Observed Description**: "A date-range picker cut from cloth — the panel drops from the trigger, buckles into halftone-shaded folds, swings at the hem and settles perfectly flat."
- **Visual & Behavioral Observations**:
  - Dark pill trigger (`Nov 18 – 27` + calendar icon + chevron).
  - Calendar grid (`Month YYYY`, `S M T W T F S`, rounded pill range endpoints and soft tinted span).
  - Opening/closing uses a real Verlet/spring cloth mesh simulation (CSS 3D / Canvas/SVG mesh or WebGL plane with vertex grid) where the top edge is pinned to the trigger, the fabric drops and buckles into shaded folds (halftone/crease shading), the bottom hem swings with inertia, and it settles flat for crisp date-range selection.

## 6. Focus Blinds (`https://www.scrolltide.co/#c-focus-blinds`)
- **Screenshot**: `docs/references/c-focus-blinds-initial.png`
- **Tags**: `TOGGLE`, `SWITCH`, `FOCUS-MODE`, `BLINDS`, `SUNLIGHT`, `SKEUOMORPHIC`, `MOTION`, `REACT`
- **Observed Description**: "A focus-mode switch whose track is a window — flip it and the slats tilt shut, the sun stripes on the wall thin away and the room falls to dusk."
- **Visual & Behavioral Observations**:
  - Large pill-shaped skeuomorphic window track (`~240px x 88px` or scalable) with recessed frame and horizontal Venetian blind slats inside.
  - Circular tactile knob with sun/moon icon that slides across the track.
  - Status readout below (`• FOCUS MODE`, `Blinds down. Deep work.`, `Holding N notifications • MM:SS`).
  - When toggled ON, slats rotate shut in 3D perspective, projected diagonal sun-stripe light beams on the surrounding backdrop thin out and fade, and the ambient environment dims smoothly from daylight to dusk.
