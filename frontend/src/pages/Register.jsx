import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import axios from 'axios';
import RimeSurface from '../components/scrolltide/RimeSurface';
import FullstopButton from '../components/scrolltide/FullstopButton';
import { pageTransitionVariants } from '../motion/motionConfig';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { username, email, password, confirmPassword } = formData;

  const onChange = (e) => {
    setErrorMsg('');
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();

    if (trimmedUsername.length < 3) {
      setErrorMsg('Hunter Name must be at least 3 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        '/api/auth/register',
        { username: trimmedUsername, email: trimmedEmail, password },
        { headers: { 'Content-Type': 'application/json' } }
      );
      if (response.data) {
        localStorage.setItem('user', JSON.stringify(response.data));
        toast.success('Hunter awakened successfully.');
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Registration failed.';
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
          maxWidth: '460px',
          borderRadius: '20px',
          background: 'rgba(13, 17, 24, 0.9)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 28px 70px rgba(0, 0, 0, 0.65)',
          padding: '32px'
        }}
      >
        <div style={{ marginBottom: '24px' }}>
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
              <div style={{ fontSize: '0.68rem', letterSpacing: '0.16em', color: '#38bdf8', fontWeight: 700 }}>
                SYSTEM REGISTRATION
              </div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#e2e8f0', letterSpacing: '0.04em' }}>
                SOLO LEVELING
              </div>
            </div>
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 700, color: '#f8fafc', margin: '6px 0 4px' }}>
            Hunter Awakening
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.88rem', margin: 0 }}>
            Initialize your System profile and begin leveling up.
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

        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {[
            { id: 'reg-username', label: 'Hunter Name', name: 'username', type: 'text', placeholder: 'SungJinWoo' },
            { id: 'reg-email', label: 'Email Address', name: 'email', type: 'email', placeholder: 'hunter@system.com' },
            { id: 'reg-password', label: 'Password', name: 'password', type: 'password', placeholder: 'Minimum 6 characters' },
            { id: 'reg-confirm', label: 'Confirm Password', name: 'confirmPassword', type: 'password', placeholder: 'Re-enter password' }
          ].map((field) => (
            <div key={field.name}>
              <label htmlFor={field.id} style={{ display: 'block', fontSize: '0.78rem', color: '#cbd5e1', marginBottom: '6px' }}>
                {field.label}
              </label>
              <input
                id={field.id}
                type={field.type}
                name={field.name}
                value={formData[field.name]}
                onChange={onChange}
                placeholder={field.placeholder}
                required
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  background: 'rgba(8, 11, 16, 0.85)',
                  border: '1px solid rgba(255,255,255,0.14)',
                  color: '#f8fafc',
                  fontSize: '0.9rem'
                }}
              />
            </div>
          ))}

          <div style={{ marginTop: '8px' }}>
            <FullstopButton
              type="submit"
              variant="light"
              size="lg"
              loading={loading}
              error={Boolean(errorMsg)}
              style={{ width: '100%' }}
            >
              {loading ? 'Awakening...' : 'Accept System Quest'}
            </FullstopButton>
          </div>
        </form>

        <div style={{ marginTop: '20px', fontSize: '0.84rem', color: '#94a3b8', textAlign: 'center' }}>
          Already awakened?{' '}
          <Link to="/login" style={{ color: '#fbbf24', textDecoration: 'none', fontWeight: 600 }}>
            Sign In
          </Link>
        </div>
      </RimeSurface>
    </motion.div>
  );
};

export default Register;
