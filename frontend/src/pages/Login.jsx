import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import axios from 'axios';
import RimeSurface from '../components/scrolltide/RimeSurface';
import FullstopButton from '../components/scrolltide/FullstopButton';
import { pageTransitionVariants } from '../motion/motionConfig';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { email, password } = formData;

  const onChange = (e) => {
    setErrorMsg('');
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        '/api/auth/login',
        { email: trimmedEmail, password },
        { headers: { 'Content-Type': 'application/json' } }
      );
      if (response.data) {
        localStorage.setItem('user', JSON.stringify(response.data));
        toast.success('Welcome back, Hunter.');
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Login failed due to server error.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: 'calc(100vh - 140px)',
        padding: '2rem 1rem'
      }}
    >
      <RimeSurface
        style={{
          width: '100%',
          maxWidth: '440px',
          borderRadius: '20px',
          background: 'rgba(13, 17, 24, 0.9)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 28px 70px rgba(0, 0, 0, 0.65)',
          padding: '32px'
        }}
      >
        <div style={{ marginBottom: '26px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <img
              src="/solo-navbar-logo.png"
              alt="Solo Leveling"
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '10px',
                objectFit: 'cover',
                border: '1px solid rgba(192, 132, 252, 0.35)',
                boxShadow: '0 0 14px rgba(168, 85, 247, 0.38)'
              }}
            />
            <div>
              <div style={{ fontSize: '0.68rem', letterSpacing: '0.16em', color: '#f59e0b', fontWeight: 700 }}>
                SYSTEM ACCESS
              </div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#e2e8f0', letterSpacing: '0.04em' }}>
                SOLO LEVELING
              </div>
            </div>
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 700, color: '#f8fafc', margin: '6px 0 4px' }}>
            Hunter Sign In
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.88rem', margin: 0 }}>
            Reconnect to your Command Headquarters.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            style={{
              padding: '10px 12px',
              borderRadius: '10px',
              background: 'rgba(239, 68, 68, 0.14)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              color: '#fca5a5',
              fontSize: '0.82rem',
              marginBottom: '16px'
            }}
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label htmlFor="login-email" style={{ display: 'block', fontSize: '0.78rem', color: '#cbd5e1', marginBottom: '6px' }}>
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              name="email"
              value={email}
              onChange={onChange}
              placeholder="hunter@system.com"
              required
              style={{
                width: '100%',
                padding: '11px 14px',
                borderRadius: '10px',
                background: 'rgba(8, 11, 16, 0.85)',
                border: '1px solid rgba(255,255,255,0.14)',
                color: '#f8fafc',
                fontSize: '0.9rem'
              }}
            />
          </div>

          <div>
            <label htmlFor="login-password" style={{ display: 'block', fontSize: '0.78rem', color: '#cbd5e1', marginBottom: '6px' }}>
              Password
            </label>
            <input
              id="login-password"
              type="password"
              name="password"
              value={password}
              onChange={onChange}
              placeholder="••••••••"
              required
              style={{
                width: '100%',
                padding: '11px 14px',
                borderRadius: '10px',
                background: 'rgba(8, 11, 16, 0.85)',
                border: '1px solid rgba(255,255,255,0.14)',
                color: '#f8fafc',
                fontSize: '0.9rem'
              }}
            />
          </div>

          <div style={{ marginTop: '6px' }}>
            <FullstopButton
              type="submit"
              variant="light"
              size="lg"
              loading={loading}
              error={Boolean(errorMsg)}
              style={{ width: '100%' }}
            >
              {loading ? 'Authenticating...' : 'Enter System'}
            </FullstopButton>
          </div>
        </form>

        <div style={{ marginTop: '20px', fontSize: '0.84rem', color: '#94a3b8', textAlign: 'center' }}>
          Unregistered Hunter?{' '}
          <Link to="/register" style={{ color: '#fbbf24', textDecoration: 'none', fontWeight: 600 }}>
            Begin Awakening
          </Link>
        </div>
      </RimeSurface>
    </motion.div>
  );
};

export default Login;
