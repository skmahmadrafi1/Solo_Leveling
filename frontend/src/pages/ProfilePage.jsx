import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import PageHeader from '../components/design/PageHeader';
import Drift from '../components/scrolltide/Drift';
import RimeSurface from '../components/scrolltide/RimeSurface';
import FullstopButton from '../components/scrolltide/FullstopButton';
import CharacterTimelineWidget from '../components/CharacterTimelineWidget';
import { pageTransitionVariants } from '../motion/motionConfig';

const ProfilePage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [formData, setFormData] = useState({ username: '', email: '', biography: '' });

  const fetchProfile = async () => {
    try {
      const storedUser = JSON.parse(localStorage.getItem('user'));
      if (!storedUser?.token) {
        navigate('/login');
        return;
      }
      const { data } = await axios.get('/api/auth/profile', {
        headers: { Authorization: `Bearer ${storedUser.token}` }
      });
      setUser(data);
      setFormData({
        username: data.username || '',
        email: data.email || '',
        biography: data.biography || ''
      });
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('user');
        navigate('/login');
      } else {
        toast.error('Failed to load profile.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const storedUser = JSON.parse(localStorage.getItem('user'));
      const res = await axios.put('/api/auth/profile', formData, {
        headers: { Authorization: `Bearer ${storedUser.token}`, 'Content-Type': 'application/json' }
      });
      toast.success(res.data.message || 'Profile updated!');
      setEditing(false);
      fetchProfile();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed.');
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const storedUser = JSON.parse(localStorage.getItem('user'));
      await axios.delete('/api/auth/account', {
        headers: { Authorization: `Bearer ${storedUser.token}` }
      });
      localStorage.removeItem('user');
      toast.success('Account deleted.');
      navigate('/register');
    } catch {
      toast.error('Failed to delete account.');
    }
  };

  if (loading || !user) {
    return <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px', color: '#94a3b8' }}>Loading Hunter Profile...</div>;
  }

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ maxWidth: '1240px', margin: '0 auto', padding: '24px 20px 80px' }}
    >
      <PageHeader
        eyebrow="HUNTER DOSSIER"
        title={user.username}
        subtitle={`${user.rank}-Rank • Level ${user.level} • ${user.activeTitle || 'Novice Hunter'}`}
        action={
          <div style={{ display: 'flex', gap: '10px' }}>
            <FullstopButton size="sm" variant="ghost" onClick={() => setEditing((v) => !v)}>
              {editing ? 'Cancel Edit' : 'Edit Profile'}
            </FullstopButton>
            <FullstopButton size="sm" variant="crimson" onClick={() => setShowDeleteModal(true)}>
              Delete Account
            </FullstopButton>
          </div>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginBottom: '22px' }}>
        <Drift intensity={0.9}>
          <div style={{ padding: '24px' }}>
            <div style={{ fontSize: '0.7rem', letterSpacing: '0.14em', color: '#94a3b8' }}>RANK BADGE</div>
            <div data-drift-ledge style={{ fontSize: '2.4rem', fontWeight: 800, marginTop: '6px', display: 'inline-block' }}>
              {user.rank}-RANK
            </div>
            <div style={{ fontSize: '0.9rem', color: '#cbd5e1', marginTop: '8px' }}>
              Class: <strong>{user.jobClass}</strong> • Streak: <strong>{user.questStreak || 0} days</strong>
            </div>
            <p style={{ fontSize: '0.84rem', color: '#94a3b8', marginTop: '10px' }}>
              {user.biography || 'No hunter biography added yet.'}
            </p>
          </div>
        </Drift>

        <RimeSurface
          frostDensity={0.55}
          style={{
            padding: '24px',
            borderRadius: '18px',
            background: 'rgba(14,18,26,0.9)',
            border: '1px solid rgba(255,255,255,0.09)'
          }}
        >
          {editing ? (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                placeholder="Username"
                style={{ padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
              />
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="Email"
                style={{ padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
              />
              <textarea
                rows={3}
                value={formData.biography}
                onChange={(e) => setFormData({ ...formData, biography: e.target.value })}
                placeholder="Biography"
                style={{ padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
              />
              <FullstopButton type="submit" variant="light">Save Profile</FullstopButton>
            </form>
          ) : (
            <div>
              <div style={{ fontSize: '0.72rem', letterSpacing: '0.12em', color: '#94a3b8', marginBottom: '12px' }}>
                CORE ATTRIBUTES
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                {[
                  ['STR', user.stats?.strength ?? 10],
                  ['AGI', user.stats?.agility ?? 10],
                  ['INT', user.stats?.intelligence ?? 10],
                  ['VIT', user.stats?.vitality ?? 10],
                  ['PER', user.stats?.perception ?? 10],
                  ['LCK', user.stats?.luck ?? 1]
                ].map(([k, v]) => (
                  <div key={k} style={{ padding: '10px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                    <div style={{ fontSize: '0.68rem', color: '#64748b' }}>{k}</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f8fafc' }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </RimeSurface>
      </div>

      <CharacterTimelineWidget />

      {showDeleteModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.82)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ maxWidth: '420px', width: '100%', padding: '24px', borderRadius: '16px', background: '#111622', border: '1px solid rgba(239,68,68,0.45)' }}>
            <h3 style={{ margin: '0 0 8px' }}>Delete Hunter Account?</h3>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '18px' }}>
              This permanently removes your user account and activity logs. This cannot be undone.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <FullstopButton size="sm" variant="ghost" onClick={() => setShowDeleteModal(false)}>Cancel</FullstopButton>
              <FullstopButton size="sm" variant="crimson" onClick={handleDeleteAccount}>Delete Permanently</FullstopButton>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default ProfilePage;
