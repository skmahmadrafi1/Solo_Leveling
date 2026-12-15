import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import FullstopButton from '../components/scrolltide/FullstopButton';
import { pageTransitionVariants } from '../motion/motionConfig';

const NotFoundPage = () => {
  const navigate = useNavigate();
  const isAuth = Boolean((() => { try { return JSON.parse(localStorage.getItem('user'))?.token; } catch { return null; } })());

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{
        minHeight: 'calc(100vh - 180px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        textAlign: 'center'
      }}
    >
      <div style={{ fontSize: '0.75rem', letterSpacing: '0.2em', color: '#f59e0b', fontWeight: 700 }}>
        ERROR 404 • GATE UNCHARTED
      </div>
      <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)', margin: '10px 0 8px' }}>
        Dimensional Route Not Found
      </h1>
      <p style={{ color: '#94a3b8', maxWidth: '460px', marginBottom: '26px', fontSize: '0.92rem' }}>
        The coordinates you requested do not map to an active sector in the System.
      </p>
      <FullstopButton variant="light" onClick={() => navigate(isAuth ? '/dashboard' : '/')}>
        Return to {isAuth ? 'Command HQ' : 'Home'}
      </FullstopButton>
    </motion.div>
  );
};

export default NotFoundPage;
