import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer
      style={{
        background: 'rgba(8, 10, 15, 0.94)',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '32px 20px',
        marginTop: 'auto',
        color: '#94a3b8'
      }}
    >
      <div
        style={{
          maxWidth: '1400px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '24px',
          alignItems: 'start'
        }}
      >
        <div>
          <Link to="/" className="brand-logo-link" style={{ fontSize: '0.95rem' }}>
            <img
              src="/solo-navbar-logo.png"
              alt="Solo Leveling"
              className="brand-logo-img"
              style={{ width: '34px', height: '34px' }}
            />
            <span>SOLO LEVELING</span>
          </Link>
          <p style={{ fontSize: '0.8rem', marginTop: '10px', lineHeight: 1.55, color: '#64748b' }}>
            Hunter operations platform for real-world discipline, study, training, and mental clarity.
          </p>
        </div>

        <div>
          <div style={{ fontSize: '0.72rem', letterSpacing: '0.12em', color: '#cbd5e1', fontWeight: 700, marginBottom: '10px' }}>
            OPERATIONS
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', fontSize: '0.82rem' }}>
            <Link to="/dashboard" style={{ color: '#94a3b8', textDecoration: 'none' }}>Command Center</Link>
            <Link to="/quests" style={{ color: '#94a3b8', textDecoration: 'none' }}>Quest Hub</Link>
            <Link to="/study" style={{ color: '#94a3b8', textDecoration: 'none' }}>Study & Focus</Link>
            <Link to="/workouts" style={{ color: '#94a3b8', textDecoration: 'none' }}>Workouts</Link>
          </div>
        </div>

        <div>
          <div style={{ fontSize: '0.72rem', letterSpacing: '0.12em', color: '#cbd5e1', fontWeight: 700, marginBottom: '10px' }}>
            REALM & COMMUNITY
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', fontSize: '0.82rem' }}>
            <Link to="/dungeons" style={{ color: '#94a3b8', textDecoration: 'none' }}>Dungeon Gates</Link>
            <Link to="/boss" style={{ color: '#94a3b8', textDecoration: 'none' }}>Boss Battles</Link>
            <Link to="/guilds" style={{ color: '#94a3b8', textDecoration: 'none' }}>Guilds</Link>
            <Link to="/leaderboard" style={{ color: '#94a3b8', textDecoration: 'none' }}>Leaderboards</Link>
          </div>
        </div>

        <div>
          <div style={{ fontSize: '0.72rem', letterSpacing: '0.12em', color: '#cbd5e1', fontWeight: 700, marginBottom: '10px' }}>
            SYSTEM
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', fontSize: '0.82rem' }}>
            <Link to="/pricing" style={{ color: '#94a3b8', textDecoration: 'none' }}>Membership Tiers</Link>
            <Link to="/contact" style={{ color: '#94a3b8', textDecoration: 'none' }}>Contact & Support</Link>
            <Link to="/settings" style={{ color: '#94a3b8', textDecoration: 'none' }}>Settings</Link>
          </div>
        </div>
      </div>

      <div
        style={{
          maxWidth: '1400px',
          margin: '24px auto 0',
          paddingTop: '16px',
          borderTop: '1px solid rgba(255,255,255,0.06)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          gap: '8px',
          fontSize: '0.76rem',
          color: '#64748b'
        }}
      >
        <span>© {new Date().getFullYear()} Solo Leveling System</span>
        <span>Built on React 18, Three.js, Express 5 & MongoDB</span>
      </div>
    </footer>
  );
};

export default Footer;
