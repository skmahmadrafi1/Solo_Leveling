import React, { useEffect, useRef, useState } from 'react';

/**
 * Fuse — Scrolltide (#c-fuse) realistic progressive combustion component.
 * Renders a jagged noise-driven flame front, glowing char, rising smoke,
 * embers, falling ash flakes, and a synchronized rolling countdown.
 */
const Fuse = ({
  children,
  durationSeconds = 30,
  expiresAt = null,
  progress: controlledProgress = null,
  active = true,
  onExpire,
  label = 'EXPIRING',
  showTimer = true,
  reducedMotion = false,
  className = '',
  style = {}
}) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const expiredCalledRef = useRef(false);
  const particlesRef = useRef([]);
  const [remainingSec, setRemainingSec] = useState(durationSeconds);
  const [burnProgress, setBurnProgress] = useState(0); // 0 = intact, 1 = fully burned

  // Respect system prefers-reduced-motion if prop not explicitly forced
  const prefersReduced =
    reducedMotion ||
    (typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    expiredCalledRef.current = false;
  }, [durationSeconds, expiresAt]);

  // Synchronize countdown / burn progress
  useEffect(() => {
    if (controlledProgress !== null && controlledProgress !== undefined) {
      const clamped = Math.max(0, Math.min(1, controlledProgress));
      setBurnProgress(clamped);
      setRemainingSec(Math.max(0, Math.ceil((1 - clamped) * durationSeconds)));
      if (clamped >= 1 && !expiredCalledRef.current) {
        expiredCalledRef.current = true;
        onExpire?.();
      }
      return;
    }

    if (!active) return;

    const startTime = Date.now();
    const targetEnd = expiresAt ? new Date(expiresAt).getTime() : startTime + durationSeconds * 1000;
    const totalMs = Math.max(1000, expiresAt ? targetEnd - startTime : durationSeconds * 1000);

    const tick = () => {
      const now = Date.now();
      const leftMs = Math.max(0, targetEnd - now);
      const prog = Math.min(1, Math.max(0, 1 - leftMs / totalMs));
      setBurnProgress(prog);
      setRemainingSec(Math.ceil(leftMs / 1000));

      if (leftMs <= 0 && !expiredCalledRef.current) {
        expiredCalledRef.current = true;
        onExpire?.();
      }
    };

    tick();
    const id = setInterval(tick, 100);
    return () => clearInterval(id);
  }, [active, durationSeconds, expiresAt, controlledProgress, onExpire]);

  // Procedural jagged noise helper
  const jaggedOffset = (yNorm, time) => {
    return (
      Math.sin(yNorm * 14 + time * 2.2) * 8 +
      Math.sin(yNorm * 31 - time * 3.7) * 4.5 +
      Math.cos(yNorm * 53 + time * 1.4) * 2.2
    );
  };

  // Compute CSS clip-path polygon for the intact portion of the card
  const getClipPath = (prog, time) => {
    if (prog <= 0.002) return 'none';
    if (prog >= 0.995) return 'inset(0 100% 0 0)';
    const baseX = (1 - prog) * 100;
    const steps = 18;
    const pts = ['0% 0%'];
    for (let i = 0; i <= steps; i++) {
      const yPct = (i / steps) * 100;
      const noisePx = jaggedOffset(i / steps, time) * 0.45;
      const xPct = Math.max(0, Math.min(100, baseX + noisePx));
      pts.push(`${xPct.toFixed(2)}% ${yPct.toFixed(1)}%`);
    }
    pts.push('0% 100%');
    return `polygon(${pts.join(', ')})`;
  };

  // Canvas flame, char, smoke, embers & ash particles
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || prefersReduced) return;

    const ctx = canvas.getContext('2d');
    let time = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const render = () => {
      time += 0.016;
      const rect = container.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      if (burnProgress > 0.005 && burnProgress < 0.995) {
        const frontBaseX = (1 - burnProgress) * w;

        // Draw charred + glowing flame front along the jagged edge
        const segments = 28;
        const edgePoints = [];
        for (let i = 0; i <= segments; i++) {
          const yn = i / segments;
          const x = Math.max(0, Math.min(w, frontBaseX + jaggedOffset(yn, time)));
          const y = yn * h;
          edgePoints.push({ x, y });
        }

        // Outer char band
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.beginPath();
        edgePoints.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.strokeStyle = 'rgba(20, 14, 12, 0.92)';
        ctx.lineWidth = 10;
        ctx.stroke();

        // Deep ember orange glow
        ctx.beginPath();
        edgePoints.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x - 1, p.y) : ctx.lineTo(p.x - 1, p.y)));
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.85)';
        ctx.shadowColor = '#ff5a1f';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 4.5;
        ctx.stroke();

        // White-hot core
        ctx.beginPath();
        edgePoints.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x - 1.5, p.y) : ctx.lineTo(p.x - 1.5, p.y)));
        ctx.strokeStyle = 'rgba(255, 245, 200, 0.95)';
        ctx.shadowBlur = 6;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();

        // Spawn smoke, embers, and ash flakes from edge points
        if (particlesRef.current.length < 140) {
          for (let s = 0; s < 2; s++) {
            const pt = edgePoints[Math.floor(Math.random() * edgePoints.length)];
            const roll = Math.random();
            if (roll < 0.45) {
              // Rising ember
              particlesRef.current.push({
                kind: 'ember',
                x: pt.x + (Math.random() - 0.5) * 4,
                y: pt.y,
                vx: (Math.random() - 0.3) * 0.9,
                vy: -(0.8 + Math.random() * 1.8),
                size: 1.2 + Math.random() * 2,
                life: 1,
                decay: 0.018 + Math.random() * 0.02
              });
            } else if (roll < 0.78) {
              // Rising smoke wisp
              particlesRef.current.push({
                kind: 'smoke',
                x: pt.x + (Math.random() - 0.5) * 6,
                y: pt.y,
                vx: (Math.random() - 0.5) * 0.5 + 0.25,
                vy: -(0.5 + Math.random() * 0.9),
                size: 5 + Math.random() * 8,
                life: 1,
                decay: 0.012 + Math.random() * 0.01
              });
            } else {
              // Falling charred ash flake
              particlesRef.current.push({
                kind: 'ash',
                x: pt.x + Math.random() * 4,
                y: pt.y,
                vx: 0.3 + Math.random() * 0.8,
                vy: 0.5 + Math.random() * 1.2,
                size: 2 + Math.random() * 3,
                rot: Math.random() * Math.PI,
                vrot: (Math.random() - 0.5) * 0.12,
                life: 1,
                decay: 0.014 + Math.random() * 0.012
              });
            }
          }
        }
      }

      // Update and draw particles
      const next = [];
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;
        if (p.kind === 'smoke') {
          p.size += 0.18;
          p.vx += Math.sin(time * 2 + p.y * 0.05) * 0.015;
        } else if (p.kind === 'ash') {
          p.vy += 0.03;
          p.rot += p.vrot;
        } else if (p.kind === 'ember') {
          p.vx += (Math.random() - 0.5) * 0.1;
        }

        if (p.life > 0) {
          next.push(p);
          ctx.save();
          if (p.kind === 'ember') {
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.fillStyle = p.life > 0.5 ? '#fde047' : '#f97316';
            ctx.shadowColor = '#f97316';
            ctx.shadowBlur = 6;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.kind === 'smoke') {
            ctx.globalAlpha = Math.max(0, p.life * 0.24);
            ctx.fillStyle = '#9ca3af';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.globalAlpha = Math.max(0, p.life * 0.85);
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = '#27272a';
            ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
          }
          ctx.restore();
        }
      }
      particlesRef.current = next;

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animRef.current);
      ro.disconnect();
    };
  }, [burnProgress, prefersReduced]);

  const mins = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const secs = String(remainingSec % 60).padStart(2, '0');
  const [tickPhase, setTickPhase] = useState(0);

  useEffect(() => {
    if (prefersReduced || !active || burnProgress <= 0 || burnProgress >= 1) return;
    const id = setInterval(() => setTickPhase((t) => t + 0.08), 80);
    return () => clearInterval(id);
  }, [prefersReduced, active, burnProgress]);

  return (
    <div
      ref={containerRef}
      className={`fuse-wrapper ${className}`}
      style={{
        position: 'relative',
        overflow: 'visible',
        ...style
      }}
    >
      {/* Intact surface clipped along the jagged combustion front */}
      <div
        className="fuse-surface"
        style={{
          position: 'relative',
          clipPath: prefersReduced ? 'none' : getClipPath(burnProgress, tickPhase),
          opacity: prefersReduced ? Math.max(0.2, 1 - burnProgress * 0.8) : 1,
          transition: prefersReduced ? 'opacity 0.2s linear' : 'none'
        }}
      >
        {showTimer && (
          <div
            style={{
              position: 'absolute',
              top: '8px',
              right: '10px',
              zIndex: 4,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '2px 8px',
              borderRadius: '999px',
              background: 'rgba(15, 18, 24, 0.85)',
              border: `1px solid ${burnProgress > 0.7 ? 'rgba(249, 115, 22, 0.6)' : 'rgba(255,255,255,0.12)'}`,
              fontFamily: 'var(--font-mono, monospace)',
              fontSize: '0.72rem',
              fontVariantNumeric: 'tabular-nums',
              color: burnProgress > 0.7 ? '#fb923c' : '#cbd5e1',
              pointerEvents: 'none'
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: burnProgress > 0.7 ? '#f97316' : '#38bdf8'
              }}
            />
            <span>{label}</span>
            <strong>{mins}:{secs}</strong>
          </div>
        )}
        {children}
      </div>

      {/* Reduced-motion progress bar */}
      {prefersReduced && (
        <div
          style={{
            height: '3px',
            width: '100%',
            background: 'rgba(255,255,255,0.08)',
            borderRadius: '2px',
            overflow: 'hidden',
            marginTop: '4px'
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${Math.max(0, (1 - burnProgress) * 100)}%`,
              background: 'linear-gradient(90deg, #f97316, #fbbf24)'
            }}
          />
        </div>
      )}

      {/* Flame, char, smoke & ember canvas */}
      {!prefersReduced && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: '-18px -8px',
            width: 'calc(100% + 16px)',
            height: 'calc(100% + 36px)',
            pointerEvents: 'none',
            zIndex: 10
          }}
        />
      )}
    </div>
  );
};

export default Fuse;
