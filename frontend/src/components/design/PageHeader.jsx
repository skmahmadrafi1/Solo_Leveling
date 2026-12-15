import React from 'react';

/**
 * Shared intentional header for reconstructed V3 pages.
 */
const PageHeader = ({ eyebrow, title, subtitle, action }) => (
  <div
    style={{
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      gap: '16px',
      marginBottom: '24px',
      paddingBottom: '18px',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
    }}
  >
    <div>
      {eyebrow && (
        <div
          style={{
            fontSize: '0.7rem',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: '#f59e0b',
            fontWeight: 700,
            marginBottom: '6px'
          }}
        >
          {eyebrow}
        </div>
      )}
      <h1
        style={{
          fontSize: 'clamp(1.6rem, 3vw, 2.3rem)',
          fontWeight: 700,
          letterSpacing: '-0.02em',
          color: '#f8fafc',
          margin: 0
        }}
      >
        {title}
      </h1>
      {subtitle && (
        <p style={{ fontSize: '0.9rem', color: '#94a3b8', marginTop: '6px', maxWidth: '640px' }}>
          {subtitle}
        </p>
      )}
    </div>
    {action && <div>{action}</div>}
  </div>
);

export default PageHeader;
