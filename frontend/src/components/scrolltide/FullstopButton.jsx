import React, { useState } from 'react';
import { Check, AlertCircle, Loader2 } from 'lucide-react';
import { prefersReducedMotion } from '../../motion/motionConfig';

/**
 * FullstopButton — Scrolltide (#c-fullstop) pill button system.
 * Ends with a trailing full-stop dot. On hover/focus, the dot floods leftward
 * like a drop of liquid ink, inverting the label inside.
 */
const VARIANT_STYLES = {
  primary: {
    bg: '#0f131b',
    text: '#f8fafc',
    border: 'rgba(255, 255, 255, 0.16)',
    dot: '#f8fafc',
    floodText: '#090b0f'
  },
  light: {
    bg: '#f1f5f9',
    text: '#090b0f',
    border: 'rgba(255, 255, 255, 0.4)',
    dot: '#0f172a',
    floodText: '#f8fafc'
  },
  amber: {
    bg: '#1c150c',
    text: '#fef3c7',
    border: 'rgba(245, 158, 11, 0.45)',
    dot: '#f59e0b',
    floodText: '#090b0f'
  },
  emerald: {
    bg: '#0b1c15',
    text: '#d1fae5',
    border: 'rgba(16, 185, 129, 0.45)',
    dot: '#10b981',
    floodText: '#05150e'
  },
  crimson: {
    bg: '#1f0d10',
    text: '#fee2e2',
    border: 'rgba(239, 68, 68, 0.45)',
    dot: '#ef4444',
    floodText: '#fff5f5'
  },
  ghost: {
    bg: 'rgba(255, 255, 255, 0.04)',
    text: '#e2e8f0',
    border: 'rgba(255, 255, 255, 0.16)',
    dot: '#f59e0b',
    floodText: '#090b0f'
  }
};

const SIZE_STYLES = {
  sm: { padding: '6px 14px', fontSize: '0.76rem', dotSize: 6 },
  md: { padding: '10px 20px', fontSize: '0.86rem', dotSize: 7 },
  lg: { padding: '13px 26px', fontSize: '0.94rem', dotSize: 8 }
};

const FullstopButton = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  success = false,
  error = false,
  disabled = false,
  type = 'button',
  onClick,
  className = '',
  style = {},
  ...rest
}) => {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const reduced = prefersReducedMotion();

  const palette = VARIANT_STYLES[variant] || VARIANT_STYLES.primary;
  const dims = SIZE_STYLES[size] || SIZE_STYLES.md;
  const isBlocked = disabled || loading;
  const activeFlood = (hovered || success) && !isBlocked;

  const activeDotColor = error ? '#ef4444' : success ? '#10b981' : palette.dot;

  return (
    <button
      type={type}
      disabled={isBlocked}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setPressed(false);
      }}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      className={`fullstop-btn ${className}`}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        padding: dims.padding,
        borderRadius: '999px',
        background: palette.bg,
        border: `1px solid ${error ? '#ef4444' : success ? '#10b981' : palette.border}`,
        color: palette.text,
        fontSize: dims.fontSize,
        fontWeight: 600,
        letterSpacing: '-0.01em',
        cursor: isBlocked ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.52 : 1,
        overflow: 'hidden',
        transform: pressed && !isBlocked && !reduced ? 'scale(0.97)' : 'scale(1)',
        transition: reduced ? 'none' : 'transform 0.16s ease, border-color 0.25s ease',
        ...style
      }}
      {...rest}
    >
      {/* Expanding ink flood originating from the trailing full-stop dot */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          right: '14px',
          top: '50%',
          width: `${dims.dotSize}px`,
          height: `${dims.dotSize}px`,
          borderRadius: '50%',
          background: activeDotColor,
          transform: activeFlood
            ? 'translateY(-50%) scale(46)'
            : 'translateY(-50%) scale(1)',
          transformOrigin: 'center',
          transition: reduced
            ? 'none'
            : 'transform 0.48s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.25s ease',
          pointerEvents: 'none',
          zIndex: 1
        }}
      />

      {/* Label + status icon */}
      <span
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '7px',
          color: activeFlood ? palette.floodText : palette.text,
          transition: reduced ? 'none' : 'color 0.28s ease'
        }}
      >
        {loading && <Loader2 size={14} className="spin-icon" />}
        {!loading && success && <Check size={14} />}
        {!loading && error && <AlertCircle size={14} />}
        <span>{children}</span>
      </span>

      {/* Spacer for trailing dot alignment */}
      <span
        aria-hidden="true"
        style={{
          width: `${dims.dotSize}px`,
          height: `${dims.dotSize}px`,
          flexShrink: 0
        }}
      />
    </button>
  );
};

export default FullstopButton;
