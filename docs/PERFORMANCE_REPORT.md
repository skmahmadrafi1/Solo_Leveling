# Performance Report

Measured via Vite 5.4.21 production build and Playwright headless Chrome (`--enable-webgl --ignore-gpu-blocklist`) against the live full-stack server on `2026-12-15`.

## Bundle Code Splitting (`vite build`)
- `index.html`: `0.82 kB`
- `index-*.css`: `22.90 kB` (`5.03 kB` gzip)
- `TempraMoodScene-*.js` (lazy-loaded): `3.62 kB` (`1.56 kB` gzip)
- `HunterHeadquarters-*.js` (lazy-loaded): `32.71 kB` (`10.75 kB` gzip)
- `react-three-fiber.esm-*.js` (shared 3D chunk, lazy-loaded): `888.68 kB` (`237.32 kB` gzip)
- `index-*.js` (main shell): `1,006.70 kB` (`301.85 kB` gzip)

## Live Runtime Metrics (Playwright Chrome)
- **Dashboard 3D HQ + FlameAzure Live FPS**: `56 FPS` measured over 1200ms via `requestAnimationFrame` in headless Chrome.
- **Optimizations Implemented**:
  - Single shared `FlameAzureCanvas` WebGL instance across the entire app (0.65x scaled buffer, `dpr <= 1.5`, pauses when `document.hidden`).
  - Lazy loading + Suspense for `HunterHeadquarters` and `TempraMoodScene`.
  - `HunterHeadquarters` `dpr={[1, 2]}`, `frameloop={hidden ? 'demand' : 'always'}`, WebGL error boundary + `SceneFallback` non-WebGL tactical map.
  - Proper cleanup of `requestAnimationFrame`, `ResizeObserver`, GSAP `gsap.context()`, and WebGL shaders/buffers on unmount.
