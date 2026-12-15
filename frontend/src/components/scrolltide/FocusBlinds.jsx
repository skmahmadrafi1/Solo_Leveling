import React from 'react';
import { Moon, Sun } from 'lucide-react';

/**
 * FocusBlinds — Scrolltide (#c-focus-blinds) environmental focus switch.
 * A skeuomorphic window-track switch with rotating Venetian blind slats,
 * sliding tactile knob, projected sun stripes, and daylight-to-dusk transition.
 */
const FocusBlinds = ({
  enabled = false,
  onToggle,
  heldNotifications = 0,
  elapsedSeconds = 0,
  showAtmosphere = true,
  reducedMotion = false,
  className = '',
  style = {}
}) => {
  const prefersReduced =
    reducedMotion ||
    (typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  const slats = Array.from({ length: 9 });
  const mins = String(Math.floor(elapsedSeconds / 60)).padStart(2, '0');
  const secs = String(elapsedSeconds % 60).padStart(2, '0');
  const transition = prefersReduced ? 'none' : 'all 0.65s cubic-bezier(0.22, 1, 0.36, 1)';

  return (
    <div
      className={`focus-blinds-container ${className}`}
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: showAtmosphere ? '28px 24px' : '12px',
        borderRadius: '16px',
        overflow: 'hidden',
        background: showAtmosphere
          ? enabled
            ? 'radial-gradient(circle at 50% 35%, rgba(62, 48, 32, 0.45) 0%, rgba(12, 14, 18, 0.96) 72%)'
            : 'radial-gradient(circle at 38% 30%, rgba(251, 191, 36, 0.24) 0%, rgba(30, 36, 48, 0.92) 72%)'
          : 'transparent',
        transition,
        ...style
      }}
    >
      {/* Projected diagonal sun stripes on the wall behind the window */}
      {showAtmosphere && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            opacity: enabled ? 0.04 : 0.42,
            transform: enabled ? 'scaleY(0.25) translateY(-10px)' : 'scaleY(1) translateY(0)',
            backgroundImage:
              'repeating-linear-gradient(155deg, rgba(253, 224, 150, 0.22) 0px, rgba(253, 224, 150, 0.22) 14px, transparent 14px, transparent 28px)',
            filter: 'blur(4px)',
            transition
          }}
        />
      )}

      {/* Window-Track Pill Switch */}
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label={enabled ? 'Disable focus mode (open blinds)' : 'Enable focus mode (close blinds)'}
        onClick={() => onToggle?.(!enabled)}
        style={{
          position: 'relative',
          width: '216px',
          height: '84px',
          borderRadius: '999px',
          padding: '7px',
          border: '1px solid rgba(255, 255, 255, 0.16)',
          background: enabled
            ? 'linear-gradient(180deg, #1d1e22 0%, #2b2926 100%)'
            : 'linear-gradient(180deg, #b8b3a8 0%, #dcd6ca 100%)',
          boxShadow: enabled
            ? 'inset 0 4px 12px rgba(0,0,0,0.75), 0 10px 30px rgba(0,0,0,0.5)'
            : 'inset 0 4px 10px rgba(0,0,0,0.22), 0 10px 30px rgba(251,191,36,0.12)',
          cursor: 'pointer',
          outline: 'none',
          overflow: 'hidden',
          transition
        }}
      >
        {/* Recessed Window Frame & Slats */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: '7px',
            borderRadius: '999px',
            overflow: 'hidden',
            perspective: '420px',
            background: enabled
              ? 'linear-gradient(180deg, #1b1917 0%, #2a2520 100%)'
              : 'linear-gradient(180deg, #e7d9bf 0%, #c8b698 100%)',
            boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.45)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-evenly',
            padding: '4px 0',
            transition
          }}
        >
          {slats.map((_, i) => (
            <div
              key={i}
              style={{
                width: '100%',
                height: '6px',
                background: enabled
                  ? 'linear-gradient(180deg, #8b857c 0%, #6b665f 100%)'
                  : 'linear-gradient(180deg, #d8d3c9 0%, #a8a298 100%)',
                boxShadow: enabled
                  ? '0 1px 2px rgba(0,0,0,0.55)'
                  : '0 1px 1px rgba(0,0,0,0.18)',
                transform: enabled ? 'rotateX(6deg) scaleY(1.25)' : 'rotateX(72deg) scaleY(0.55)',
                transformOrigin: 'center',
                transition: prefersReduced
                  ? 'none'
                  : `transform 0.55s cubic-bezier(0.22, 1, 0.36, 1) ${i * 18}ms, background 0.5s ease`
              }}
            />
          ))}

          {/* Vertical blind cord */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: '44%',
              width: '1.5px',
              background: 'rgba(0,0,0,0.22)'
            }}
          />
        </div>

        {/* Sliding Tactile Knob */}
        <div
          style={{
            position: 'relative',
            zIndex: 3,
            width: '68px',
            height: '68px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: enabled ? 'translateX(132px)' : 'translateX(0px)',
            background: enabled
              ? 'radial-gradient(circle at 35% 30%, #d4cfc7 0%, #9b958d 100%)'
              : 'radial-gradient(circle at 35% 30%, #ffffff 0%, #dfd9cf 100%)',
            boxShadow: '0 6px 16px rgba(0,0,0,0.42), inset 0 1px 2px rgba(255,255,255,0.65)',
            color: enabled ? '#334155' : '#b45309',
            transition
          }}
        >
          {enabled ? <Moon size={20} strokeWidth={2} /> : <Sun size={20} strokeWidth={2} />}
        </div>
      </button>

      {/* Status Readout */}
      <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', marginTop: '14px' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.68rem',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: enabled ? '#a5b4fc' : '#fcd34d',
            fontWeight: 600
          }}
        >
          <span
            style={{
              width: '5px',
              height: '5px',
              borderRadius: '50%',
              background: enabled ? '#818cf8' : '#f59e0b'
            }}
          />
          <span>FOCUS MODE</span>
        </div>
        <div
          style={{
            fontSize: '1.05rem',
            fontWeight: 500,
            color: '#e2e8f0',
            marginTop: '4px'
          }}
        >
          {enabled ? 'Blinds down. Deep work.' : 'Blinds open. Daylight.'}
        </div>
        <div
          style={{
            fontSize: '0.76rem',
            color: '#94a3b8',
            marginTop: '3px',
            fontVariantNumeric: 'tabular-nums'
          }}
        >
          {enabled
            ? `Holding ${heldNotifications} notification${heldNotifications === 1 ? '' : 's'} • ${mins}:${secs}`
            : 'Click switch to enter focus dusk'}
        </div>
      </div>
    </div>
  );
};

export default FocusBlinds;
