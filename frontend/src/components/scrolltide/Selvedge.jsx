import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const toDateObj = (v) => {
  if (!v) return null;
  const d = v instanceof Date ? new Date(v) : new Date(v);
  if (Number.isNaN(d.getTime())) return null;
  d.setHours(0, 0, 0, 0);
  return d;
};

const isSameDay = (a, b) =>
  a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/**
 * Selvedge — Scrolltide (#c-selvedge) cloth-physics date-range picker.
 * Unfolds from the trigger using a Verlet spring-cloth mesh with
 * crease/halftone shading, swinging lower hem inertia, and natural settling.
 */
const Selvedge = ({
  startDate,
  endDate,
  onChange,
  placeholder = 'Select date range',
  reducedMotion = false,
  className = '',
  style = {}
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [phase, setPhase] = useState('closed'); // 'closed' | 'unfolding' | 'settled' | 'folding'
  const [viewMonth, setViewMonth] = useState(() => {
    const base = toDateObj(startDate) || new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const [hoverDate, setHoverDate] = useState(null);
  const [draftStart, setDraftStart] = useState(() => toDateObj(startDate));
  const [draftEnd, setDraftEnd] = useState(() => toDateObj(endDate));

  const wrapperRef = useRef(null);
  const canvasRef = useRef(null);

  const prefersReduced =
    reducedMotion ||
    (typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    setDraftStart(toDateObj(startDate));
    setDraftEnd(toDateObj(endDate));
  }, [startDate, endDate]);

  // Close on outside click or Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    const onClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, [isOpen]);

  const handleOpen = () => {
    setIsOpen(true);
    if (prefersReduced) {
      setPhase('settled');
    } else {
      setPhase('unfolding');
    }
  };

  const handleClose = () => {
    if (prefersReduced) {
      setPhase('closed');
      setIsOpen(false);
    } else {
      setPhase('folding');
    }
  };

  const toggleOpen = () => {
    if (isOpen && phase !== 'folding') handleClose();
    else handleOpen();
  };

  // Verlet cloth mesh simulation during unfolding & folding
  useEffect(() => {
    if (prefersReduced || (phase !== 'unfolding' && phase !== 'folding')) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const W = 310;
    const H = 340;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cols = 10;
    const rows = 12;
    const padX = 16;
    const clothW = W - padX * 2;
    const clothH = 308;
    const restX = clothW / (cols - 1);
    const restY = clothH / (rows - 1);

    // Initialize particles
    const nodes = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = padX + c * restX;
        const startY =
          phase === 'unfolding'
            ? r === 0
              ? 6
              : 6 + r * 3.5 // bunched up at top
            : 6 + r * restY; // full height when folding
        const zKick = phase === 'unfolding' ? Math.sin((r / rows) * Math.PI) * 26 : 0;
        nodes.push({
          x,
          y: startY,
          z: zKick,
          oldX: x - (phase === 'unfolding' ? (r / rows) * 1.6 : 0),
          oldY: startY,
          oldZ: zKick,
          pinned: r === 0
        });
      }
    }

    const idx = (r, c) => r * cols + c;
    let frame = 0;
    const maxFrames = phase === 'unfolding' ? 42 : 26;
    let rafId;

    const step = () => {
      frame++;
      const t = frame / maxFrames;

      // Verlet integration
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const p = nodes[idx(r, c)];
          if (p.pinned) continue;
          const vx = (p.x - p.oldX) * 0.91;
          const vy = (p.y - p.oldY) * 0.91;
          const vz = (p.z - p.oldZ) * 0.88;
          p.oldX = p.x;
          p.oldY = p.y;
          p.oldZ = p.z;

          if (phase === 'unfolding') {
            // Gravity + gentle lateral hem swing + subtle air resistance
            const swing = Math.sin(frame * 0.16) * (r / rows) * (1 - t) * 0.65;
            p.x += vx + swing;
            p.y += vy + 1.15;
            p.z += vz - p.z * 0.06;
          } else {
            // Retract upward toward trigger
            const targetY = 6 + r * 2;
            p.x += vx * 0.8;
            p.y += vy * 0.7 + (targetY - p.y) * 0.22;
            p.z += vz + Math.sin((r / rows) * Math.PI) * 1.4;
          }
        }
      }

      // Distance constraints (6 iterations for crisp fabric stiffness)
      const targetRestY = phase === 'unfolding' ? restY : restY * Math.max(0.08, 1 - t * 0.9);
      for (let iter = 0; iter < 6; iter++) {
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const p1 = nodes[idx(r, c)];
            if (c < cols - 1) {
              const p2 = nodes[idx(r, c + 1)];
              const dx = p2.x - p1.x;
              const dy = p2.y - p1.y;
              const dist = Math.hypot(dx, dy) || 0.001;
              const diff = (dist - restX) / dist;
              if (!p1.pinned) {
                p1.x += dx * 0.5 * diff;
                p1.y += dy * 0.5 * diff;
              }
              if (!p2.pinned) {
                p2.x -= dx * 0.5 * diff;
                p2.y -= dy * 0.5 * diff;
              }
            }
            if (r < rows - 1) {
              const p2 = nodes[idx(r + 1, c)];
              const dx = p2.x - p1.x;
              const dy = p2.y - p1.y;
              const dist = Math.hypot(dx, dy) || 0.001;
              const diff = (dist - targetRestY) / dist;
              if (!p1.pinned) {
                p1.x += dx * 0.45 * diff;
                p1.y += dy * 0.45 * diff;
              }
              if (!p2.pinned) {
                p2.x -= dx * 0.55 * diff;
                p2.y -= dy * 0.55 * diff;
              }
            }
          }
        }
      }

      // Render shaded cloth quads
      ctx.clearRect(0, 0, W, H);
      for (let r = 0; r < rows - 1; r++) {
        for (let c = 0; c < cols - 1; c++) {
          const p00 = nodes[idx(r, c)];
          const p10 = nodes[idx(r, c + 1)];
          const p01 = nodes[idx(r + 1, c)];
          const p11 = nodes[idx(r + 1, c + 1)];

          // Compute crease shading from vertical compression & z buckling
          const spanY = Math.max(1, p01.y - p00.y);
          const compression = Math.min(1.4, spanY / restY);
          const creaseLight = Math.max(0.45, Math.min(1.15, compression * 0.85 + (p00.z - p01.z) * 0.012));

          const baseR = Math.round(20 * creaseLight);
          const baseG = Math.round(24 * creaseLight);
          const baseB = Math.round(31 * creaseLight);

          ctx.beginPath();
          ctx.moveTo(p00.x + p00.z * 0.15, p00.y);
          ctx.lineTo(p10.x + p10.z * 0.15, p10.y);
          ctx.lineTo(p11.x + p11.z * 0.15, p11.y);
          ctx.lineTo(p01.x + p01.z * 0.15, p01.y);
          ctx.closePath();

          ctx.fillStyle = `rgb(${baseR}, ${baseG}, ${baseB})`;
          ctx.fill();

          // Subtle halftone weave line on folds
          if (compression < 0.85) {
            ctx.strokeStyle = 'rgba(255,255,255,0.04)';
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }

      // Draw outer selvedge stitch border
      ctx.beginPath();
      for (let c = 0; c < cols; c++) {
        const p = nodes[idx(0, c)];
        c === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
      }
      for (let r = 0; r < rows; r++) {
        const p = nodes[idx(r, cols - 1)];
        ctx.lineTo(p.x + p.z * 0.15, p.y);
      }
      for (let c = cols - 1; c >= 0; c--) {
        const p = nodes[idx(rows - 1, c)];
        ctx.lineTo(p.x + p.z * 0.15, p.y);
      }
      for (let r = rows - 1; r >= 0; r--) {
        const p = nodes[idx(r, 0)];
        ctx.lineTo(p.x + p.z * 0.15, p.y);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();

      if (frame < maxFrames) {
        rafId = requestAnimationFrame(step);
      } else {
        if (phase === 'unfolding') {
          setPhase('settled');
        } else {
          setPhase('closed');
          setIsOpen(false);
        }
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [phase, prefersReduced]);

  // Calendar grid days
  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();
    const cells = [];

    for (let i = firstDay - 1; i >= 0; i--) {
      cells.push({ date: new Date(year, month - 1, prevMonthDays - i), outside: true });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ date: new Date(year, month, d), outside: false });
    }
    while (cells.length < 42) {
      const nextDay = cells.length - (firstDay + daysInMonth) + 1;
      cells.push({ date: new Date(year, month + 1, nextDay), outside: true });
    }
    return cells;
  }, [viewMonth]);

  const handleDayClick = (day) => {
    if (!draftStart || (draftStart && draftEnd)) {
      setDraftStart(day);
      setDraftEnd(null);
    } else {
      let s = draftStart;
      let e = day;
      if (e < s) [s, e] = [e, s];
      setDraftStart(s);
      setDraftEnd(e);
      onChange?.({ startDate: s, endDate: e });
    }
  };

  const applyPreset = (days) => {
    const end = new Date();
    end.setHours(0, 0, 0, 0);
    const start = new Date(end);
    start.setDate(end.getDate() - (days - 1));
    setDraftStart(start);
    setDraftEnd(end);
    setViewMonth(new Date(end.getFullYear(), end.getMonth(), 1));
    onChange?.({ startDate: start, endDate: end });
  };

  const clearRange = (e) => {
    e.stopPropagation();
    setDraftStart(null);
    setDraftEnd(null);
    onChange?.({ startDate: null, endDate: null });
  };

  const formatTriggerLabel = () => {
    if (draftStart && draftEnd) {
      const sM = SHORT_MONTHS[draftStart.getMonth()];
      const eM = SHORT_MONTHS[draftEnd.getMonth()];
      if (draftStart.getFullYear() === draftEnd.getFullYear() && draftStart.getMonth() === draftEnd.getMonth()) {
        return `${sM} ${draftStart.getDate()} – ${draftEnd.getDate()}`;
      }
      return `${sM} ${draftStart.getDate()} – ${eM} ${draftEnd.getDate()}`;
    }
    if (draftStart) {
      return `${SHORT_MONTHS[draftStart.getMonth()]} ${draftStart.getDate()} – …`;
    }
    return placeholder;
  };

  return (
    <div ref={wrapperRef} className={`selvedge-picker ${className}`} style={{ position: 'relative', display: 'inline-block', ...style }}>
      {/* Trigger Pill */}
      <button
        type="button"
        onClick={toggleOpen}
        aria-expanded={isOpen}
        aria-label="Toggle date range picker"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '10px',
          padding: '8px 14px',
          borderRadius: '10px',
          background: 'rgba(17, 20, 27, 0.92)',
          border: `1px solid ${isOpen ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.1)'}`,
          color: '#f1f5f9',
          fontSize: '0.84rem',
          fontWeight: 500,
          cursor: 'pointer',
          fontVariantNumeric: 'tabular-nums',
          boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
          transition: 'border-color 0.2s ease'
        }}
      >
        <Calendar size={14} style={{ color: '#94a3b8' }} />
        <span>{formatTriggerLabel()}</span>
        {(draftStart || draftEnd) && (
          <span
            role="button"
            tabIndex={0}
            aria-label="Clear date range"
            onClick={clearRange}
            onKeyDown={(e) => e.key === 'Enter' && clearRange(e)}
            style={{ display: 'inline-flex', color: '#64748b', padding: '2px' }}
          >
            <X size={12} />
          </span>
        )}
        <ChevronDown
          size={14}
          style={{
            color: '#94a3b8',
            transform: isOpen && phase !== 'folding' ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.25s ease'
          }}
        />
      </button>

      {/* Cloth Unfolding / Settled Panel */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            zIndex: 60,
            width: '310px',
            minHeight: '320px'
          }}
        >
          {(phase === 'unfolding' || phase === 'folding') && !prefersReduced && (
            <canvas
              ref={canvasRef}
              style={{
                width: '310px',
                height: '340px',
                display: 'block',
                pointerEvents: 'none'
              }}
            />
          )}

          {phase === 'settled' && (
            <div
              role="dialog"
              aria-label="Date range calendar"
              style={{
                width: '296px',
                margin: '0 auto',
                padding: '14px',
                borderRadius: '12px',
                background: 'rgb(20, 24, 31)',
                border: '1px solid rgba(255,255,255,0.12)',
                boxShadow: '0 22px 50px rgba(0,0,0,0.65)',
                color: '#f8fafc'
              }}
            >
              {/* Month Nav */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1))}
                  style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
                >
                  <ChevronLeft size={16} />
                </button>
                <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                  {MONTHS[viewMonth.getMonth()]} {viewMonth.getFullYear()}
                </span>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1))}
                  style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>

              {/* Weekday Headers */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', marginBottom: '6px' }}>
                {DAYS.map((d, i) => (
                  <span key={i} style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 600 }}>
                    {d}
                  </span>
                ))}
              </div>

              {/* Calendar Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', rowGap: '3px' }}>
                {calendarDays.map(({ date, outside }, idx) => {
                  const isStart = isSameDay(date, draftStart);
                  const isEnd = isSameDay(date, draftEnd);
                  const rangeEnd = draftEnd || (draftStart && hoverDate && hoverDate > draftStart ? hoverDate : null);
                  const inRange = draftStart && rangeEnd && date > draftStart && date < rangeEnd;

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleDayClick(date)}
                      onMouseEnter={() => setHoverDate(date)}
                      style={{
                        height: '32px',
                        border: 'none',
                        borderRadius: isStart || isEnd ? '8px' : inRange ? '0px' : '6px',
                        background:
                          isStart || isEnd
                            ? '#e2e8f0'
                            : inRange
                            ? 'rgba(226, 232, 240, 0.14)'
                            : 'transparent',
                        color:
                          isStart || isEnd
                            ? '#0f172a'
                            : outside
                            ? '#475569'
                            : '#e2e8f0',
                        fontWeight: isStart || isEnd ? 700 : 500,
                        fontSize: '0.78rem',
                        fontVariantNumeric: 'tabular-nums',
                        cursor: 'pointer'
                      }}
                    >
                      {date.getDate()}
                    </button>
                  );
                })}
              </div>

              {/* Quick Presets */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: '12px',
                  paddingTop: '10px',
                  borderTop: '1px solid rgba(255,255,255,0.08)'
                }}
              >
                <div style={{ display: 'flex', gap: '6px' }}>
                  {[7, 30, 90].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => applyPreset(d)}
                      style={{
                        padding: '3px 8px',
                        fontSize: '0.72rem',
                        borderRadius: '6px',
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        color: '#cbd5e1',
                        cursor: 'pointer'
                      }}
                    >
                      {d}D
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  style={{
                    padding: '3px 10px',
                    fontSize: '0.72rem',
                    borderRadius: '6px',
                    background: '#f8fafc',
                    border: 'none',
                    color: '#0f172a',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Selvedge;
