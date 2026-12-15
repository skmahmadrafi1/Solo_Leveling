import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import GlassTabs from '../components/scrolltide/GlassTabs';
import RimeSurface from '../components/scrolltide/RimeSurface';
import FullstopButton from '../components/scrolltide/FullstopButton';
import { pageTransitionVariants } from '../motion/motionConfig';

const TIERS = [
  {
    id: 'initiate',
    name: 'E-Rank Initiate',
    badge: 'Current Free Tier',
    priceMonthly: 'Free',
    priceYearly: 'Free',
    description: 'Full access to the core Solo Leveling progression engine, 3D HQ, quests, and wellness tracking.',
    features: [
      'Interactive 3D Hunter Headquarters',
      'Daily Quests, Main Quest & Boss Raids',
      'Study, Focus Blinds, Workouts & Habits',
      'Tempra Mood & Wellness Sanctuary',
      'Guilds & Global Leaderboards'
    ],
    availableNow: true,
    cta: 'Active Plan'
  },
  {
    id: 'vanguard',
    name: 'A-Rank Vanguard',
    badge: 'Configurable Tier',
    priceMonthly: 'Configurable',
    priceYearly: 'Configurable',
    featured: true,
    description: 'Planned extended analytics, custom shadow themes, and multi-quarter transformation exports.',
    features: [
      'Everything in E-Rank Initiate',
      'Extended multi-year Selvedge analytics',
      'Custom 3D HQ architectural themes',
      'Priority support transmission queue',
      'Automated weekly PDF reports'
    ],
    availableNow: false,
    cta: 'Billing Disabled'
  },
  {
    id: 'monarch',
    name: 'Shadow Monarch Guild',
    badge: 'Configurable Team Tier',
    priceMonthly: 'Configurable',
    priceYearly: 'Configurable',
    description: 'Planned guild-wide raid orchestration, shared discipline challenges, and cohort dashboards.',
    features: [
      'Everything in A-Rank Vanguard',
      'Dedicated Guild Raid telemetry',
      'Custom challenge rule presets',
      'Guild master analytics console',
      'Role-based member management'
    ],
    availableNow: false,
    cta: 'Request Early Access'
  }
];

/**
 * PricingPage — Scrolltide (#s-tier-cards) deep-blue three-tier pricing layout
 * with ghost wordmark, glass plan cards, ticked lists, and billing toggle.
 */
const PricingPage = () => {
  const navigate = useNavigate();
  const [billing, setBilling] = useState('monthly');
  const [selectedTier, setSelectedTier] = useState('vanguard');

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{
        position: 'relative',
        maxWidth: '1240px',
        margin: '0 auto',
        padding: '48px 20px 80px'
      }}
    >
      {/* Subtle deep-blue Tier Cards atmospheric glow & ghost wordmark */}
      <div
        aria-hidden="true"
        style={{
          position: 'relative',
          textAlign: 'center',
          marginBottom: '20px'
        }}
      >
        <div
          style={{
            fontSize: 'clamp(3.6rem, 11vw, 8.2rem)',
            fontWeight: 800,
            letterSpacing: '-0.04em',
            color: 'rgba(148, 163, 184, 0.08)',
            lineHeight: 0.9,
            userSelect: 'none'
          }}
        >
          Pricing
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: '-28px', marginBottom: '36px', position: 'relative', zIndex: 2 }}>
        <h1 style={{ fontSize: 'clamp(1.7rem, 3vw, 2.4rem)', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
          Hunter Membership Tiers
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '0.92rem', maxWidth: '580px', margin: '10px auto 0' }}>
          All core Solo Leveling features are included in the free Initiate tier. Paid billing is intentionally inactive; no simulated checkout is enabled.
        </p>
      </div>

      {/* Three Glass Tier Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: '20px',
          alignItems: 'stretch'
        }}
      >
        {TIERS.map((tier) => {
          const isSelected = selectedTier === tier.id;
          return (
            <div key={tier.id} onClick={() => setSelectedTier(tier.id)} style={{ cursor: 'pointer' }}>
              <RimeSurface
                frostDensity={isSelected ? 1 : 0.65}
                style={{
                  height: '100%',
                  borderRadius: '20px',
                  padding: '28px',
                  background: tier.featured
                    ? 'linear-gradient(165deg, rgba(16, 38, 72, 0.72) 0%, rgba(11, 17, 29, 0.92) 100%)'
                    : 'rgba(12, 18, 30, 0.84)',
                  border: isSelected
                    ? '1px solid rgba(56, 189, 248, 0.55)'
                    : '1px solid rgba(255, 255, 255, 0.1)',
                  boxShadow: tier.featured
                    ? '0 24px 64px rgba(14, 116, 184, 0.25)'
                    : '0 18px 46px rgba(0, 0, 0, 0.45)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'border-color 0.25s ease'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f8fafc' }}>{tier.name}</span>
                    <span
                      style={{
                        fontSize: '0.68rem',
                        padding: '3px 9px',
                        borderRadius: '999px',
                        background: tier.availableNow ? 'rgba(16,185,129,0.16)' : 'rgba(56,189,248,0.14)',
                        color: tier.availableNow ? '#6ee7b7' : '#7dd3fc',
                        fontWeight: 600
                      }}
                    >
                      {tier.badge}
                    </span>
                  </div>

                  <div style={{ fontSize: '1.9rem', fontWeight: 700, color: '#f8fafc', margin: '8px 0' }}>
                    {billing === 'monthly' ? tier.priceMonthly : tier.priceYearly}
                  </div>
                  <p style={{ fontSize: '0.84rem', color: '#94a3b8', lineHeight: 1.55, marginBottom: '20px' }}>
                    {tier.description}
                  </p>

                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {tier.features.map((feat) => (
                      <li key={feat} style={{ display: 'flex', alignItems: 'center', gap: '9px', fontSize: '0.83rem', color: '#e2e8f0' }}>
                        <Check size={15} style={{ color: '#38bdf8', flexShrink: 0 }} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div style={{ marginTop: '28px' }}>
                  {tier.availableNow ? (
                    <FullstopButton variant="emerald" style={{ width: '100%' }} onClick={() => navigate('/register')}>
                      {tier.cta}
                    </FullstopButton>
                  ) : (
                    <FullstopButton
                      variant="ghost"
                      style={{ width: '100%' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate('/contact');
                      }}
                    >
                      {tier.id === 'monarch' ? 'Contact for Guilds' : 'Billing Not Active'}
                    </FullstopButton>
                  )}
                </div>
              </RimeSurface>
            </div>
          );
        })}
      </div>

      {/* Billed-Yearly / Monthly GlassTabs Toggle under the grid (Tier Cards signature) */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px', marginTop: '34px' }}>
        <GlassTabs
          items={[
            { id: 'monthly', label: 'Monthly View' },
            { id: 'yearly', label: 'Annual View' }
          ]}
          activeId={billing}
          onChange={(item) => setBilling(item.id)}
          ariaLabel="Billing interval toggle"
        />

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.78rem',
            color: '#94a3b8',
            padding: '8px 14px',
            borderRadius: '10px',
            background: 'rgba(15, 23, 42, 0.7)',
            border: '1px solid rgba(255,255,255,0.08)'
          }}
        >
          <Info size={14} style={{ color: '#38bdf8' }} />
          <span>Commercial payment processing is not activated. All core features are open on the E-Rank Initiate tier.</span>
        </div>
      </div>
    </motion.div>
  );
};

export default PricingPage;
