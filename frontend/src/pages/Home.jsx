import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Brain, Compass, Shield, Swords, Zap } from 'lucide-react';
import FullstopButton from '../components/scrolltide/FullstopButton';
import ServiceBento from '../components/scrolltide/ServiceBento';
import RimeSurface from '../components/scrolltide/RimeSurface';
import { MOTION, pageTransitionVariants } from '../motion/motionConfig';

const BENTO_FEATURES = [
  {
    id: 'hq',
    eyebrow: '01 / COMMAND CENTER',
    title: 'Interactive 3D Headquarters',
    description:
      'Command your daily progression inside a live Three.js operations yard. Inspect active zones, shift lighting, and telemetry in one console.',
    icon: Compass,
    meta: 'Quayline Architecture'
  },
  {
    id: 'study',
    eyebrow: '02 / DEEP WORK',
    title: 'Focus Blinds & Study Tracking',
    description:
      'Flip the architectural blinds shut to dim distractions into dusk while recording real timed focus sessions and Selvedge date-range analytics.',
    icon: Zap,
    meta: 'Environmental Focus'
  },
  {
    id: 'dungeons',
    eyebrow: '03 / HUNTER REALM',
    title: 'Dungeon Gates & World Bosses',
    description:
      'Turn real-world discipline into dimensional gate raids, team boss damage, skill-tree unlocks, and shadow extraction.',
    icon: Swords,
    meta: 'Server-Verified XP'
  },
  {
    id: 'tempra',
    eyebrow: '04 / WELLNESS',
    title: 'Tempra Mood Sanctuary',
    description:
      'Log daily mood, stress, energy, and private reflections with a weather-reactive 3D companion built for calm clarity.',
    icon: Brain,
    meta: 'Private Journal'
  },
  {
    id: 'community',
    eyebrow: '05 / GUILDS & DISCIPLINE',
    title: 'Habit Streaks & Guild Accountability',
    description:
      'Join hunter guilds, track verified discipline challenges, and measure genuine historical consistency on global leaderboards.',
    icon: Shield,
    meta: 'Real Activity Logs'
  }
];

const Home = () => {
  const navigate = useNavigate();
  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch {
      return null;
    }
  })();

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ maxWidth: '1320px', margin: '0 auto', padding: '24px 20px 80px' }}
    >
      {/* HOUSE-INSPIRED ARCHITECTURAL HERO */}
      <section
        style={{
          position: 'relative',
          borderRadius: '24px',
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          background:
            'linear-gradient(180deg, rgba(16, 20, 28, 0.86) 0%, rgba(9, 12, 18, 0.94) 100%)',
          padding: 'clamp(44px, 7vw, 88px) clamp(24px, 5vw, 64px)',
          marginBottom: '48px',
          boxShadow: '0 36px 90px rgba(0, 0, 0, 0.65)'
        }}
      >
        {/* Architectural glass mullions & horizon backdrop */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(180deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
            backgroundSize: '120px 100%, 100% 180px',
            pointerEvents: 'none'
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: '58%',
            height: '1px',
            background: 'linear-gradient(90deg, transparent, rgba(245,158,11,0.35), rgba(56,189,248,0.35), transparent)',
            pointerEvents: 'none'
          }}
        />

        <div style={{ position: 'relative', zIndex: 2, maxWidth: '720px' }}>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: MOTION.ease.architectural }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '5px 12px',
              borderRadius: '999px',
              background: 'rgba(245, 158, 11, 0.12)',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              color: '#fbbf24',
              fontSize: '0.72rem',
              letterSpacing: '0.14em',
              fontWeight: 700,
              marginBottom: '20px'
            }}
          >
            <span>SYSTEM V3.0</span>
            <span>•</span>
            <span>HUNTER OPERATIONS PLATFORM</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: MOTION.ease.architectural }}
            style={{
              fontSize: 'clamp(2.3rem, 5.2vw, 4.1rem)',
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: '-0.03em',
              color: '#f8fafc',
              margin: 0
            }}
          >
            Discipline architected for those who refuse to stay E-Rank.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18, ease: MOTION.ease.architectural }}
            style={{
              fontSize: '1.04rem',
              color: '#94a3b8',
              lineHeight: 1.65,
              marginTop: '20px',
              maxWidth: '580px'
            }}
          >
            Transform real-world study, workouts, habits, and mental clarity into verifiable RPG progression inside an interactive 3D Hunter Headquarters.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.26, ease: MOTION.ease.architectural }}
            style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '30px' }}
          >
            {user?.token ? (
              <FullstopButton variant="light" size="lg" onClick={() => navigate('/dashboard')}>
                Enter Command HQ
              </FullstopButton>
            ) : (
              <>
                <FullstopButton variant="light" size="lg" onClick={() => navigate('/register')}>
                  Begin Awakening
                </FullstopButton>
                <FullstopButton variant="ghost" size="lg" onClick={() => navigate('/login')}>
                  Hunter Login
                </FullstopButton>
              </>
            )}
            <FullstopButton variant="amber" size="lg" onClick={() => navigate('/pricing')}>
              View Tiers
            </FullstopButton>
          </motion.div>
        </div>
      </section>

      {/* SERVICE BENTO ARCHITECTURE */}
      <div style={{ marginBottom: '48px' }}>
        <ServiceBento
          title="Every discipline, unified in one System"
          subtitle="Built around real backend activity logs, server-verified progression, and tactile interactive surfaces."
          items={BENTO_FEATURES}
          onItemClick={() => navigate(user?.token ? '/dashboard' : '/register')}
        />
      </div>

      {/* HOW IT WORKS + CONTACT CTA */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
        <RimeSurface
          style={{
            borderRadius: '18px',
            padding: '28px',
            background: 'rgba(15, 19, 27, 0.88)',
            border: '1px solid rgba(255,255,255,0.08)'
          }}
        >
          <div style={{ fontSize: '0.7rem', letterSpacing: '0.14em', color: '#38bdf8', fontWeight: 700 }}>
            PROGRESSION LOOP
          </div>
          <h2 style={{ fontSize: '1.45rem', marginTop: '8px', color: '#f8fafc' }}>
            Real Effort → Verified XP
          </h2>
          <p style={{ fontSize: '0.88rem', color: '#94a3b8', lineHeight: 1.6, marginTop: '10px' }}>
            Every study session, workout, habit check-in, and mental log writes to MongoDB, triggers atomic idempotent XP calculations, damages active Raid Bosses, and unlocks achievements.
          </p>
          <div style={{ marginTop: '18px', display: 'flex', gap: '12px', alignItems: 'center', fontSize: '0.8rem', color: '#cbd5e1' }}>
            <Activity size={16} style={{ color: '#10b981' }} />
            <span>Zero fabricated metrics • Idempotent rewards</span>
          </div>
        </RimeSurface>

        <RimeSurface
          style={{
            borderRadius: '18px',
            padding: '28px',
            background: 'rgba(15, 19, 27, 0.88)',
            border: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}
        >
          <div>
            <div style={{ fontSize: '0.7rem', letterSpacing: '0.14em', color: '#f59e0b', fontWeight: 700 }}>
              SUPPORT & FEEDBACK
            </div>
            <h2 style={{ fontSize: '1.45rem', marginTop: '8px', color: '#f8fafc' }}>
              Need help or have a feature request?
            </h2>
            <p style={{ fontSize: '0.88rem', color: '#94a3b8', lineHeight: 1.6, marginTop: '10px' }}>
              Send bug reports, guild inquiries, or feature proposals directly through the System support desk.
            </p>
          </div>
          <div style={{ marginTop: '20px' }}>
            <Link to="/contact" style={{ textDecoration: 'none' }}>
              <FullstopButton variant="primary">Open Support Desk</FullstopButton>
            </Link>
          </div>
        </RimeSurface>
      </section>
    </motion.div>
  );
};

export default Home;
