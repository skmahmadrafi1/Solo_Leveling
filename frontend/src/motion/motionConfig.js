/**
 * Centralized 7-Layer Motion Configuration
 */
export const MOTION = {
  durations: {
    instant: 0.14,
    fast: 0.24,
    normal: 0.42,
    cinematic: 0.78
  },
  springs: {
    glassLens: { type: 'spring', stiffness: 360, damping: 26, mass: 0.9 },
    tactile: { type: 'spring', stiffness: 420, damping: 28 },
    gentle: { type: 'spring', stiffness: 220, damping: 26 }
  },
  ease: {
    architectural: [0.22, 1, 0.36, 1],
    liquid: [0.16, 1, 0.3, 1]
  }
};

export const pageTransitionVariants = {
  initial: { opacity: 0, y: 12, filter: 'blur(4px)' },
  animate: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.38, ease: MOTION.ease.architectural }
  },
  exit: {
    opacity: 0,
    y: -8,
    filter: 'blur(2px)',
    transition: { duration: 0.2, ease: 'easeIn' }
  }
};

export const staggerContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.04 }
  }
};

export const bentoItemVariants = {
  hidden: { opacity: 0, y: 14, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.42, ease: MOTION.ease.architectural }
  }
};

/**
 * Dispatches a genuine RPG celebration banner when server APIs confirm
 * progression events (level-up, rank-up, boss defeat, dungeon clear, etc.)
 */
export function triggerRPGEvent({ type, title, subtitle, xp = 0 }) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('sl:rpg-event', {
      detail: { id: Date.now() + Math.random(), type, title, subtitle, xp }
    })
  );
}

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  if (window.__SL_REDUCED_MOTION__) return true;
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}
