import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/design/PageHeader';
import FullstopButton from '../components/scrolltide/FullstopButton';
import { pageTransitionVariants } from '../motion/motionConfig';

const SettingsPage = () => {
  const navigate = useNavigate();
  const [prefs, setPrefs] = useState({
    reducedMotion: false,
    highQuality3D: true,
    rimeEnabled: true,
    publicProfile: true,
    dailyBriefingNotify: true
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const getAuth = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    return { headers: { Authorization: `Bearer ${user?.token}` } };
  };

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await axios.get('/api/auth/profile', getAuth());
        if (data?.preferences) {
          setPrefs((prev) => ({ ...prev, ...data.preferences }));
          window.__SL_REDUCED_MOTION__ = Boolean(data.preferences.reducedMotion);
          window.__SL_DISABLE_RIME__ = !data.preferences.rimeEnabled;
        }
      } catch {
        toast.error('Failed to load preferences.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.put('/api/auth/preferences', prefs, getAuth());
      window.__SL_REDUCED_MOTION__ = Boolean(prefs.reducedMotion);
      window.__SL_DISABLE_RIME__ = !prefs.rimeEnabled;
      toast.success('System preferences saved.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save preferences.');
    } finally {
      setSaving(false);
    }
  };

  const toggle = (key) => setPrefs((p) => ({ ...p, [key]: !p[key] }));

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ maxWidth: '920px', margin: '0 auto', padding: '24px 20px 80px' }}
    >
      <PageHeader
        eyebrow="SYSTEM CONFIGURATION"
        title="Settings & Preferences"
        subtitle="Control animation behavior, rendering quality, privacy, and notifications stored to your Hunter account."
      />

      {loading ? (
        <div style={{ color: '#94a3b8' }}>Loading settings...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ padding: '22px', borderRadius: '18px', background: 'rgba(14,18,26,0.9)', border: '1px solid rgba(255,255,255,0.09)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              { key: 'highQuality3D', title: 'High-Quality 3D Headquarters', desc: 'Enable full shadow mapping and high-DPI rendering in the 3D HQ.' },
              { key: 'rimeEnabled', title: 'Rime Crystalline Frost Surface', desc: 'Interactive pointer frost melting across dashboard and feature cards.' },
              { key: 'reducedMotion', title: 'Reduced Motion Override', desc: 'Minimize continuous shaders, cloth physics, and particle animations.' },
              { key: 'publicProfile', title: 'Public Leaderboard Visibility', desc: 'Allow your rank and level to appear on community leaderboards.' },
              { key: 'dailyBriefingNotify', title: 'Daily System Briefing Prompts', desc: 'Receive daily quest and briefing reminders inside the console.' }
            ].map((item) => (
              <div
                key={item.key}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '16px',
                  paddingBottom: '12px',
                  borderBottom: '1px solid rgba(255,255,255,0.06)'
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{item.title}</div>
                  <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '2px' }}>{item.desc}</div>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(prefs[item.key])}
                  onChange={() => toggle(item.key)}
                  aria-label={item.title}
                  style={{ width: '20px', height: '20px', accentColor: '#f59e0b', cursor: 'pointer' }}
                />
              </div>
            ))}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '6px' }}>
              <FullstopButton variant="ghost" onClick={() => navigate('/profile')}>
                Manage Hunter Profile
              </FullstopButton>
              <FullstopButton variant="light" loading={saving} onClick={handleSave}>
                {saving ? 'Saving...' : 'Save Preferences'}
              </FullstopButton>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default SettingsPage;
