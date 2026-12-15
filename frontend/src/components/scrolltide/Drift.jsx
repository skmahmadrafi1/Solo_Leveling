import React, { useEffect, useRef, useState } from 'react';

/**
 * Drift — Scrolltide (#c-drift) interactive snowfall glass card.
 * Continuous snowfall settles along the card's top rim and any child
 * elements marked with [data-drift-ledge]. Clicking/tapping detaches
 * accumulated snow in physical clumps that tumble away with gravity.
 */
const Drift = ({
  children,
  intensity = 1,
  interactive = true,
  reducedMotion = false,
  className = '',
  style = {}
}) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const flakesRef = useRef([]);
  const clumpsRef = useRef([]);
  const rimBinsRef = useRef(new Float32Array(48)); // snow height along top rim
  const ledgesRef = useRef([]); // [{ x, y, w, snow: Float32Array }]
  const [shakeCount, setShakeCount] = useState(0);

  const prefersReduced =
    reducedMotion ||
    (typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  // Measure internal [data-drift-ledge] surfaces
  const measureLedges = () => {
    const container = containerRef.current;
    if (!container) return;
    const cRect = container.getBoundingClientRect();
    const els = container.querySelectorAll('[data-drift-ledge]');
    const nextLedges = [];
    els.forEach((el, idx) => {
      const r = el.getBoundingClientRect();
      const prev = ledgesRef.current[idx];
      const bins = Math.max(8, Math.floor(r.width / 8));
      nextLedges.push({
        x: r.left - cRect.left,
        y: r.top - cRect.top,
        w: r.width,
        snow: prev && prev.snow.length === bins ? prev.snow : new Float32Array(bins).fill(1.5)
      });
    });
    ledgesRef.current = nextLedges;
  };

  // Detach snow clumps around click X (or all ledges on tap)
  const handleInteract = (e) => {
    if (!interactive || prefersReduced) return;
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const clickX = e?.clientX ? e.clientX - rect.left : rect.width / 2;
    const radiusPx = rect.width * 0.42;

    const rim = rimBinsRef.current;
    const binWidth = rect.width / rim.length;

    for (let i = 0; i < rim.length; i++) {
      const bx = (i + 0.5) * binWidth;
      if (Math.abs(bx - clickX) <= radiusPx && rim[i] > 0.8) {
        const amount = rim[i];
        rim[i] = 0;
        clumpsRef.current.push({
          x: bx,
          y: 2,
          vx: (bx - clickX) * 0.02 + (Math.random() - 0.5) * 1.4,
          vy: 0.4 + Math.random() * 1.2,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 0.16,
          r: Math.min(6, 2 + amount * 0.55),
          alpha: 0.95
        });
      }
    }

    // Also fracture snow off internal ledges
    ledgesRef.current.forEach((ledge) => {
      const lw = ledge.w / ledge.snow.length;
      for (let i = 0; i < ledge.snow.length; i++) {
        if (ledge.snow[i] > 0.6 && Math.random() < 0.75) {
          const lx = ledge.x + (i + 0.5) * lw;
          clumpsRef.current.push({
            x: lx,
            y: ledge.y,
            vx: (Math.random() - 0.5) * 1.8,
            vy: 0.3 + Math.random() * 1.0,
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 0.18,
            r: Math.min(4.5, 1.5 + ledge.snow[i] * 0.5),
            alpha: 0.9
          });
          ledge.snow[i] = 0;
        }
      }
    });

    setShakeCount((c) => c + 1);
  };

  useEffect(() => {
    if (prefersReduced) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    let animId;
    let time = 0;

    // Seed initial subtle rim snow
    for (let i = 0; i < rimBinsRef.current.length; i++) {
      rimBinsRef.current[i] = 2.2 + Math.sin(i * 0.35) * 0.9;
    }

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      measureLedges();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const maxFlakes = Math.round(52 * intensity);
    const spawnFlake = (w, h, randomY = false) => ({
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -6,
      vx: -0.25 + Math.random() * 0.5,
      vy: 0.55 + Math.random() * 0.95,
      r: 0.9 + Math.random() * 1.8,
      alpha: 0.35 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2
    });

    const rect0 = container.getBoundingClientRect();
    flakesRef.current = Array.from({ length: maxFlakes }, () =>
      spawnFlake(rect0.width || 300, rect0.height || 200, true)
    );

    const drawSnowCurve = (bins, startX, baseY, totalW, maxH) => {
      if (!bins.length || totalW <= 0) return;
      const step = totalW / (bins.length - 1);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(startX, baseY + 1);
      for (let i = 0; i < bins.length; i++) {
        const px = startX + i * step;
        const py = baseY - Math.min(maxH, bins[i]);
        if (i === 0) {
          ctx.lineTo(px, py);
        } else {
          const prevX = startX + (i - 1) * step;
          const prevY = baseY - Math.min(maxH, bins[i - 1]);
          const cx = (prevX + px) / 2;
          const cy = (prevY + py) / 2;
          ctx.quadraticCurveTo(prevX, prevY, cx, cy);
        }
      }
      ctx.lineTo(startX + totalW, baseY + 1);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, baseY - maxH, 0, baseY + 2);
      grad.addColorStop(0, 'rgba(248, 250, 252, 0.96)');
      grad.addColorStop(1, 'rgba(203, 213, 225, 0.72)');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    };

    const render = () => {
      time += 0.016;
      const rect = container.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const rim = rimBinsRef.current;
      const binW = w / rim.length;

      // Update & draw falling snowflakes
      for (let i = 0; i < flakesRef.current.length; i++) {
        const f = flakesRef.current[i];
        f.x += f.vx + Math.sin(time * 1.3 + f.phase) * 0.28;
        f.y += f.vy;

        // Accumulate on top rim
        if (f.y >= 0 && f.y <= 4 && f.x >= 4 && f.x <= w - 4) {
          const bin = Math.min(rim.length - 1, Math.max(0, Math.floor(f.x / binW)));
          if (rim[bin] < 7.5 && Math.random() < 0.35) {
            rim[bin] += 0.38;
            flakesRef.current[i] = spawnFlake(w, h, false);
            continue;
          }
        }

        // Accumulate on internal ledges
        let settledOnLedge = false;
        for (const ledge of ledgesRef.current) {
          if (f.x >= ledge.x && f.x <= ledge.x + ledge.w && Math.abs(f.y - ledge.y) < 2.2) {
            const lBin = Math.min(
              ledge.snow.length - 1,
              Math.max(0, Math.floor(((f.x - ledge.x) / ledge.w) * ledge.snow.length))
            );
            if (ledge.snow[lBin] < 4.5 && Math.random() < 0.25) {
              ledge.snow[lBin] += 0.3;
              flakesRef.current[i] = spawnFlake(w, h, false);
              settledOnLedge = true;
              break;
            }
          }
        }
        if (settledOnLedge) continue;

        if (f.y > h + 6 || f.x < -10 || f.x > w + 10) {
          flakesRef.current[i] = spawnFlake(w, h, false);
        }

        ctx.fillStyle = `rgba(241, 245, 249, ${f.alpha})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Smooth neighboring rim bins slightly for natural drift curvature
      for (let i = 1; i < rim.length - 1; i++) {
        rim[i] = rim[i] * 0.992 + (rim[i - 1] + rim[i + 1]) * 0.004;
      }

      // Draw accumulated snow on top rim & ledges
      drawSnowCurve(rim, 6, 1.5, Math.max(0, w - 12), 7.5);
      for (const ledge of ledgesRef.current) {
        drawSnowCurve(ledge.snow, ledge.x, ledge.y, ledge.w, 4.5);
      }

      // Update & draw detached tumbling snow clumps
      const nextClumps = [];
      for (const c of clumpsRef.current) {
        c.x += c.vx;
        c.y += c.vy;
        c.vy += 0.14; // gravity
        c.rot += c.vrot;
        c.alpha -= 0.012;
        if (c.y < h + 20 && c.alpha > 0.02) {
          nextClumps.push(c);
          ctx.save();
          ctx.globalAlpha = c.alpha;
          ctx.translate(c.x, c.y);
          ctx.rotate(c.rot);
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath();
          ctx.ellipse(0, 0, c.r, c.r * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      clumpsRef.current = nextClumps;

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, [intensity, prefersReduced]);

  return (
    <div
      ref={containerRef}
      onClick={handleInteract}
      data-drift-shakes={shakeCount}
      className={`drift-card ${className}`}
      style={{
        position: 'relative',
        borderRadius: '14px',
        background: 'rgba(15, 20, 28, 0.74)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.14)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18), 0 16px 40px rgba(0,0,0,0.45)',
        overflow: 'hidden',
        cursor: interactive ? 'pointer' : 'default',
        ...style
      }}
    >
      <div style={{ position: 'relative', zIndex: 2 }}>{children}</div>

      {!prefersReduced && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 3
          }}
        />
      )}
    </div>
  );
};

export default Drift;
