import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, Crown, Shield, Sparkles, Swords } from 'lucide-react';

const ICON_MAP = {
  level_up: Crown,
  rank_up: Award,
  dungeon_clear: Swords,
  boss_defeat: Shield,
  quest_complete: Sparkles
};

/**
 * RPGEventOverlay — Layer 7 celebratory feedback triggered strictly by confirmed
 * backend progression responses (never fabricated or duplicated on refresh).
 */
const RPGEventOverlay = () => {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const onEvent = (e) => {
      const evt = e.detail;
      if (!evt) return;
      setEvents((prev) => [...prev.slice(-2), evt]);
      setTimeout(() => {
        setEvents((prev) => prev.filter((item) => item.id !== evt.id));
      }, 4200);
    };
    window.addEventListener('sl:rpg-event', onEvent);
    return () => window.removeEventListener('sl:rpg-event', onEvent);
  }, []);

  return (
    <div
      aria-live="polite"
      style={{
        position: 'fixed',
        top: '82px',
        right: '20px',
        zIndex: 9990,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        pointerEvents: 'none'
      }}
    >
      <AnimatePresence>
        {events.map((evt) => {
          const Icon = ICON_MAP[evt.type] || Sparkles;
          return (
            <motion.div
              key={evt.id}
              initial={{ opacity: 0, x: 40, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 30, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              style={{
                minWidth: '280px',
                maxWidth: '360px',
                padding: '12px 16px',
                borderRadius: '12px',
                background: 'rgba(13, 17, 24, 0.95)',
                border: '1px solid rgba(245, 158, 11, 0.55)',
                boxShadow: '0 18px 40px rgba(0, 0, 0, 0.65), 0 0 24px rgba(245, 158, 11, 0.2)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                color: '#f8fafc'
              }}
            >
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: 'rgba(245, 158, 11, 0.16)',
                  color: '#fbbf24',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <Icon size={18} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.68rem', letterSpacing: '0.12em', color: '#fbbf24', fontWeight: 700, textTransform: 'uppercase' }}>
                  {evt.title}
                </div>
                <div style={{ fontSize: '0.84rem', fontWeight: 600, marginTop: '2px' }}>
                  {evt.subtitle}
                </div>
              </div>
              {evt.xp > 0 && (
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#10b981', fontVariantNumeric: 'tabular-nums' }}>
                  +{evt.xp} XP
                </div>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

export default RPGEventOverlay;
