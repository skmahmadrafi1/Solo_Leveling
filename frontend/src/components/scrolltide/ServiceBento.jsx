import React from 'react';
import { motion } from 'framer-motion';
import RimeSurface from './RimeSurface';
import { bentoItemVariants, staggerContainerVariants } from '../../motion/motionConfig';

/**
 * ServiceBento — Scrolltide (#s-service-bento) asymmetric 5-card composition.
 * Top row: 1/3 + 2/3 | Middle row: 1/2 + 1/2 | Bottom row: 2/3 + 1/3
 */
const ServiceBento = ({ title, subtitle, items = [], onItemClick }) => {
  const spans = ['sb-span-4', 'sb-span-8', 'sb-span-6', 'sb-span-6', 'sb-span-8', 'sb-span-4'];

  return (
    <section
      style={{
        borderRadius: '20px',
        padding: '28px',
        background: 'rgba(13, 16, 22, 0.86)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        boxShadow: '0 28px 70px rgba(0, 0, 0, 0.5)'
      }}
    >
      {(title || subtitle) && (
        <div style={{ textAlign: 'center', maxWidth: '560px', margin: '0 auto 28px' }}>
          {title && (
            <h2 style={{ fontSize: 'clamp(1.4rem, 2.6vw, 2rem)', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
              {title}
            </h2>
          )}
          {subtitle && (
            <p style={{ fontSize: '0.88rem', color: '#94a3b8', marginTop: '8px', lineHeight: 1.55 }}>
              {subtitle}
            </p>
          )}
        </div>
      )}

      <motion.div
        variants={staggerContainerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        className="service-bento-grid"
      >
        {items.map((item, idx) => {
          const spanClass = spans[idx % spans.length];
          const Icon = item.icon;
          return (
            <motion.div
              key={item.id || idx}
              variants={bentoItemVariants}
              className={spanClass}
              onClick={() => onItemClick?.(item)}
              style={{ cursor: onItemClick || item.onClick ? 'pointer' : 'default' }}
            >
              <RimeSurface
                frostDensity={0.7}
                style={{
                  height: '100%',
                  borderRadius: '14px',
                  background: 'linear-gradient(155deg, rgba(24, 29, 39, 0.9) 0%, rgba(14, 17, 23, 0.94) 100%)',
                  border: '1px solid rgba(255, 255, 255, 0.085)',
                  padding: '22px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '170px',
                  transition: 'border-color 0.25s ease, transform 0.25s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                  <div>
                    {item.eyebrow && (
                      <div style={{ fontSize: '0.68rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#f59e0b', marginBottom: '6px' }}>
                        {item.eyebrow}
                      </div>
                    )}
                    <h3 style={{ fontSize: '1.12rem', fontWeight: 600, color: '#f8fafc', margin: 0 }}>
                      {item.title}
                    </h3>
                  </div>

                  {Icon && (
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '12px',
                        background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.16), rgba(255,255,255,0.03))',
                        border: '1px solid rgba(255,255,255,0.14)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#e2e8f0',
                        flexShrink: 0,
                        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22)'
                      }}
                    >
                      <Icon size={20} />
                    </div>
                  )}
                </div>

                <div>
                  <p style={{ fontSize: '0.84rem', color: '#94a3b8', lineHeight: 1.55, margin: '14px 0 0' }}>
                    {item.description}
                  </p>
                  {item.meta && (
                    <div style={{ marginTop: '12px', fontSize: '0.75rem', color: '#38bdf8', fontWeight: 600 }}>
                      {item.meta}
                    </div>
                  )}
                </div>
              </RimeSurface>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
};

export default ServiceBento;
