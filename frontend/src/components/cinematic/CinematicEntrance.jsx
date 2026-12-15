import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * CinematicEntrance — Scrolltide (#t-house) architectural entrance choreography.
 * Symmetrical atrium perspective looking through floor-to-ceiling glass walls
 * toward the Hunter Headquarters horizon, with smooth GSAP dolly-in and parting doors.
 */
const CinematicEntrance = ({ onComplete, forcePlay = false }) => {
  const rootRef = useRef(null);
  const frameRef = useRef(null);
  const leftDoorRef = useRef(null);
  const rightDoorRef = useRef(null);
  const horizonRef = useRef(null);
  const copyRef = useRef(null);

  const finish = () => {
    try {
      sessionStorage.setItem('sl_house_seen', '1');
    } catch {
      // ignore storage errors
    }
    onComplete?.();
  };

  useEffect(() => {
    if (!forcePlay) {
      try {
        if (sessionStorage.getItem('sl_house_seen') === '1') {
          onComplete?.();
          return;
        }
      } catch {
        // ignore
      }
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      const id = setTimeout(finish, 300);
      return () => clearTimeout(id);
    }

    const onKey = (e) => {
      if (e.key === 'Escape') finish();
    };
    window.addEventListener('keydown', onKey);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'power3.inOut' },
        onComplete: finish
      });

      tl.fromTo(copyRef.current, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9 })
        .to(frameRef.current, { scale: 1.08, duration: 1.8, ease: 'power2.inOut' }, '-=0.4')
        .to(leftDoorRef.current, { xPercent: -96, duration: 1.35, ease: 'power3.inOut' }, '-=1.2')
        .to(rightDoorRef.current, { xPercent: 96, duration: 1.35, ease: 'power3.inOut' }, '<')
        .to(horizonRef.current, { scale: 1.12, opacity: 1, duration: 1.4 }, '<')
        .to(rootRef.current, { opacity: 0, duration: 0.65, ease: 'power2.out' }, '+=0.15');
    }, rootRef);

    return () => {
      window.removeEventListener('keydown', onKey);
      ctx.revert();
    };
  }, [forcePlay]);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-label="System Awakening Architectural Entrance"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: '#090b0f',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between'
      }}
    >
      {/* Minimalist House-style Top Bar */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '20px 32px',
          fontSize: '0.72rem',
          letterSpacing: '0.18em',
          color: '#cbd5e1',
          textTransform: 'uppercase'
        }}
      >
        <span>THE HEADQUARTERS</span>
        <span>SYSTEM AWAKENING</span>
        <button
          type="button"
          onClick={finish}
          style={{
            padding: '7px 16px',
            borderRadius: '999px',
            background: 'rgba(241, 245, 249, 0.92)',
            color: '#090b0f',
            border: 'none',
            fontWeight: 700,
            fontSize: '0.72rem',
            letterSpacing: '0.08em',
            cursor: 'pointer'
          }}
        >
          Enter HQ →
        </button>
      </div>

      {/* Architectural Perspective Room */}
      <div
        ref={frameRef}
        style={{
          position: 'absolute',
          inset: 0,
          perspective: '1100px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        {/* Horizon / Exterior HQ Vista */}
        <div
          ref={horizonRef}
          style={{
            position: 'absolute',
            inset: '-4%',
            background:
              'radial-gradient(circle at 50% 44%, rgba(245, 158, 11, 0.22) 0%, rgba(56, 189, 248, 0.14) 35%, #0a0d14 78%)',
            opacity: 0.72
          }}
        >
          {/* Distant horizon line & architectural silhouettes */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: '56%',
              height: '1px',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent)'
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '36%',
              transform: 'translateX(-50%)',
              width: '180px',
              height: '20%',
              background: 'linear-gradient(180deg, rgba(56,189,248,0.16), transparent)',
              clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)'
            }}
          />
        </div>

        {/* Ceiling Soffit & Floor Reflection Planes */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '8%',
            right: '8%',
            height: '16%',
            background: 'linear-gradient(180deg, #16181d 0%, rgba(22,24,29,0.2) 100%)',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            transform: 'perspective(600px) rotateX(-12deg)',
            transformOrigin: 'top'
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: '6%',
            right: '6%',
            height: '22%',
            background: 'linear-gradient(0deg, #0d1016 0%, rgba(13,16,22,0.15) 100%)',
            borderTop: '1px solid rgba(255,255,255,0.07)'
          }}
        />

        {/* Parting Glass & Obsidian Mullion Doors */}
        <div
          ref={leftDoorRef}
          style={{
            position: 'absolute',
            top: '12%',
            bottom: '16%',
            left: '14%',
            width: '36%',
            background: 'linear-gradient(135deg, rgba(24, 28, 36, 0.85), rgba(12, 15, 20, 0.72))',
            border: '1px solid rgba(255,255,255,0.12)',
            backdropFilter: 'blur(8px)',
            boxShadow: 'inset -1px 0 0 rgba(255,255,255,0.15)'
          }}
        />
        <div
          ref={rightDoorRef}
          style={{
            position: 'absolute',
            top: '12%',
            bottom: '16%',
            right: '14%',
            width: '36%',
            background: 'linear-gradient(225deg, rgba(24, 28, 36, 0.85), rgba(12, 15, 20, 0.72))',
            border: '1px solid rgba(255,255,255,0.12)',
            backdropFilter: 'blur(8px)',
            boxShadow: 'inset 1px 0 0 rgba(255,255,255,0.15)'
          }}
        />

        {/* Center Architectural Title */}
        <div ref={copyRef} style={{ position: 'relative', zIndex: 5, textAlign: 'center', padding: '0 24px' }}>
          <div style={{ fontSize: '0.75rem', letterSpacing: '0.28em', color: '#fbbf24', marginBottom: '10px' }}>
            ARISE • HUNTER OPERATIONS
          </div>
          <h1
            style={{
              fontSize: 'clamp(2rem, 5vw, 3.6rem)',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: '#f8fafc',
              margin: 0
            }}
          >
            Built to ascend.
          </h1>
          <p style={{ fontSize: '0.92rem', color: '#94a3b8', marginTop: '10px' }}>
            Entering Solo Leveling Command Headquarters
          </p>
        </div>
      </div>

      <div style={{ position: 'relative', zIndex: 10, padding: '18px 32px', textAlign: 'center', fontSize: '0.72rem', color: '#64748b' }}>
        Press ESC or click Enter HQ to skip
      </div>
    </div>
  );
};

export default CinematicEntrance;
