import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../motion/motionConfig';

/**
 * RimeSurface — Scrolltide (#c-rime) interactive crystalline frost material.
 * Frost feathers inward from corners along branching dendrite stems;
 * pointer movement melts a clear warm area that gradually refreezes,
 * stems first, once the pointer moves away.
 */
const RimeSurface = ({
  children,
  frostDensity = 1,
  disabled = false,
  className = '',
  style = {}
}) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -999, y: -999, active: false, lastMove: 0 });
  const meltSpotsRef = useRef([]); // { x, y, radius, heat }

  const reduced = prefersReducedMotion();

  useEffect(() => {
    if (disabled || reduced) return;
    if (typeof window !== 'undefined' && window.__SL_DISABLE_RIME__) return;

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let stems = [];
    let rafId;
    let freezeLevel = 1; // 0..1 overall refreeze recovery

    const buildDendrites = (w, h) => {
      const list = [];
      const origins = [
        [0, 0, Math.PI * 0.25],
        [w, 0, Math.PI * 0.75],
        [0, h, -Math.PI * 0.25],
        [w, h, -Math.PI * 0.75],
        [w * 0.22, 0, Math.PI * 0.45],
        [w * 0.78, 0, Math.PI * 0.55],
        [0, h * 0.35, 0.15],
        [w, h * 0.65, Math.PI - 0.15]
      ];

      const maxLen = Math.min(w, h) * 0.36 * frostDensity;
      origins.forEach(([ox, oy, baseAngle], oIdx) => {
        const branchCount = 4;
        for (let b = 0; b < branchCount; b++) {
          const angle = baseAngle + (b - 1.5) * 0.24;
          const len = maxLen * (0.55 + ((oIdx + b) % 3) * 0.22);
          const x2 = ox + Math.cos(angle) * len;
          const y2 = oy + Math.sin(angle) * len;
          list.push({ x1: ox, y1: oy, x2, y2, order: 0, width: 1.15 });

          // Secondary feathered sub-stems
          const subCount = 5;
          for (let s = 1; s <= subCount; s++) {
            const t = s / (subCount + 1);
            const sx = ox + (x2 - ox) * t;
            const sy = oy + (y2 - oy) * t;
            const side = s % 2 === 0 ? 1 : -1;
            const subAngle = angle + side * 0.65;
            const subLen = len * 0.32 * (1 - t * 0.45);
            list.push({
              x1: sx,
              y1: sy,
              x2: sx + Math.cos(subAngle) * subLen,
              y2: sy + Math.sin(subAngle) * subLen,
              order: 1,
              width: 0.7
            });
          }
        }
      });
      stems = list;
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildDendrites(rect.width, rect.height);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const render = () => {
      const rect = container.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle corner frost vignette
      const corners = [
        [0, 0],
        [w, 0],
        [0, h],
        [w, h]
      ];
      corners.forEach(([cx, cy]) => {
        const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.min(w, h) * 0.45);
        g.addColorStop(0, `rgba(219, 234, 254, ${0.14 * freezeLevel})`);
        g.addColorStop(1, 'rgba(219, 234, 254, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });

      // Draw crystalline stems (order 0 primary stems appear stronger than order 1 feathers)
      ctx.save();
      ctx.lineCap = 'round';
      for (const st of stems) {
        const alpha = st.order === 0 ? 0.34 * freezeLevel : 0.22 * Math.max(0, freezeLevel - 0.15);
        if (alpha <= 0.01) continue;
        ctx.strokeStyle = `rgba(226, 241, 255, ${alpha})`;
        ctx.lineWidth = st.width;
        ctx.beginPath();
        ctx.moveTo(st.x1, st.y1);
        ctx.lineTo(st.x2, st.y2);
        ctx.stroke();
      }
      ctx.restore();

      // Carve warm melted holes where pointer moved, and render tiny melt droplets on rim
      const nextSpots = [];
      for (const spot of meltSpotsRef.current) {
        spot.heat -= 0.012; // gradually refreezes after pointer leaves
        if (spot.heat > 0.02) {
          nextSpots.push(spot);
          ctx.save();
          ctx.globalCompositeOperation = 'destination-out';
          const mg = ctx.createRadialGradient(spot.x, spot.y, spot.radius * 0.2, spot.x, spot.y, spot.radius);
          mg.addColorStop(0, `rgba(0,0,0,${Math.min(1, spot.heat * 1.15)})`);
          mg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.arc(spot.x, spot.y, spot.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Subtle melted condensation sheen around clear edge
          ctx.save();
          ctx.strokeStyle = `rgba(186, 230, 253, ${spot.heat * 0.16})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(spot.x, spot.y, spot.radius * 0.82, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
      meltSpotsRef.current = nextSpots;

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [disabled, reduced, frostDensity]);

  const recordPointer = (clientX, clientY) => {
    if (disabled || reduced) return;
    const el = containerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = clientX - r.left;
    const y = clientY - r.top;
    pointerRef.current = { x, y, active: true, lastMove: Date.now() };
    if (meltSpotsRef.current.length < 28) {
      meltSpotsRef.current.push({ x, y, radius: 58, heat: 1 });
    } else {
      meltSpotsRef.current.shift();
      meltSpotsRef.current.push({ x, y, radius: 58, heat: 1 });
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={(e) => recordPointer(e.clientX, e.clientY)}
      onTouchMove={(e) => {
        if (e.touches?.[0]) recordPointer(e.touches[0].clientX, e.touches[0].clientY);
      }}
      className={`rime-surface ${className}`}
      style={{
        position: 'relative',
        overflow: 'hidden',
        ...style
      }}
    >
      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
      {!disabled && !reduced && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 2
          }}
        />
      )}
    </div>
  );
};

export default RimeSurface;
