import React, { useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { MOTION, prefersReducedMotion } from '../../motion/motionConfig';

/**
 * GlassTabs — Scrolltide (#c-glass-tabs) optical liquid-glass tab switch.
 * A thick refractive lens slides across the track, bends light along its rim,
 * throws subtle chromatic glints, and squeezes/wobbles on transition.
 */
const GlassTabs = ({
  items = [],
  activeId,
  onChange,
  size = 'md', // 'sm' | 'md'
  ariaLabel = 'Primary navigation',
  className = '',
  style = {}
}) => {
  const trackRef = useRef(null);
  const tabRefs = useRef({});
  const [lensRect, setLensRect] = useState(null);
  const [isMoving, setIsMoving] = useState(false);

  const reduced = prefersReducedMotion();

  const measure = () => {
    const track = trackRef.current;
    const activeEl = tabRefs.current[activeId];
    if (!track || !activeEl) {
      setLensRect(null);
      return;
    }
    const tRect = track.getBoundingClientRect();
    const aRect = activeEl.getBoundingClientRect();
    setLensRect({
      x: aRect.left - tRect.left,
      width: aRect.width,
      height: aRect.height
    });
  };

  useLayoutEffect(() => {
    measure();
    const onResize = () => measure();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [activeId, items.length]);

  const handleSelect = (item) => {
    if (item.id !== activeId && !reduced) {
      setIsMoving(true);
      setTimeout(() => setIsMoving(false), 320);
    }
    onChange?.(item);
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = items[(idx + 1) % items.length];
      if (next) {
        tabRefs.current[next.id]?.focus();
        handleSelect(next);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = items[(idx - 1 + items.length) % items.length];
      if (prev) {
        tabRefs.current[prev.id]?.focus();
        handleSelect(prev);
      }
    }
  };

  const padY = size === 'sm' ? '5px' : '7px';
  const padX = size === 'sm' ? '11px' : '15px';
  const fontSize = size === 'sm' ? '0.76rem' : '0.83rem';

  return (
    <div
      ref={trackRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`glass-tabs-track ${className}`}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        padding: '4px',
        borderRadius: '999px',
        background: 'rgba(12, 16, 23, 0.78)',
        border: '1px solid rgba(255, 255, 255, 0.09)',
        boxShadow: 'inset 0 2px 6px rgba(0, 0, 0, 0.55)',
        backdropFilter: 'blur(12px)',
        maxWidth: '100%',
        overflowX: 'auto',
        scrollbarWidth: 'none',
        ...style
      }}
    >
      {/* Moving Optical Liquid-Glass Lens */}
      {lensRect && (
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{
            x: lensRect.x - 4,
            width: lensRect.width,
            scaleX: isMoving && !reduced ? 1.09 : 1,
            scaleY: isMoving && !reduced ? 0.91 : 1
          }}
          transition={reduced ? { duration: 0 } : MOTION.springs.glassLens}
          style={{
            position: 'absolute',
            top: '4px',
            height: `${lensRect.height}px`,
            borderRadius: '999px',
            pointerEvents: 'none',
            zIndex: 1,
            // Thick liquid glass material with specular rim & subtle chromatic glint
            background:
              'linear-gradient(135deg, rgba(248, 250, 252, 0.94) 0%, rgba(226, 232, 240, 0.86) 55%, rgba(203, 213, 225, 0.92) 100%)',
            boxShadow:
              'inset 0 2px 3px rgba(255, 255, 255, 0.95), inset 0 -2px 4px rgba(56, 189, 248, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.45), 0 6px 18px rgba(0, 0, 0, 0.42), -4px 0 12px rgba(245, 158, 11, 0.16), 4px 0 12px rgba(56, 189, 248, 0.18)'
          }}
        />
      )}

      {items.map((item, idx) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            ref={(el) => (tabRefs.current[item.id] = el)}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => handleSelect(item)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            style={{
              position: 'relative',
              zIndex: 2,
              padding: `${padY} ${padX}`,
              border: 'none',
              borderRadius: '999px',
              background: 'transparent',
              color: isActive ? '#090c12' : '#cbd5e1',
              fontWeight: isActive ? 700 : 500,
              fontSize,
              letterSpacing: '0.01em',
              whiteSpace: 'nowrap',
              cursor: 'pointer',
              transition: reduced ? 'none' : 'color 0.2s ease'
            }}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
};

export default GlassTabs;
