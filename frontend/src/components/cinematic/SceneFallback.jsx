import React from 'react';

/**
 * Non-WebGL / Reduced-Motion tactical 2.5D fallback for HunterHeadquarters.
 * Preserves full zone selection and navigation without requiring WebGL.
 */
const SceneFallback = ({ zones = [], selectedZoneId, onSelectZone, heatMode = false }) => {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        minHeight: '320px',
        background: 'radial-gradient(circle at 50% 45%, #161d29 0%, #0b0e14 85%)',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        overflow: 'hidden'
      }}
    >
      {/* Subtle tactical grid */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '32px 32px'
        }}
      />

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
          gap: '10px',
          width: '100%',
          maxWidth: '640px'
        }}
      >
        {zones.map((z) => {
          const active = selectedZoneId === z.id;
          return (
            <button
              key={z.id}
              type="button"
              onClick={() => onSelectZone?.(z.id)}
              style={{
                padding: '12px 10px',
                borderRadius: '10px',
                border: `1px solid ${active ? z.color : 'rgba(255,255,255,0.1)'}`,
                background: active
                  ? 'rgba(255,255,255,0.08)'
                  : heatMode
                  ? `${z.color}22`
                  : 'rgba(15, 19, 26, 0.85)',
                color: '#f1f5f9',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: z.color }} />
                <span style={{ fontSize: '0.68rem', color: '#94a3b8', textTransform: 'uppercase' }}>{z.code}</span>
              </div>
              <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>{z.name}</div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '2px' }}>{z.metric}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default SceneFallback;
