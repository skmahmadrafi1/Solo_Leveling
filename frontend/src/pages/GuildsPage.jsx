import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { Shield, Users } from 'lucide-react';
import PageHeader from '../components/design/PageHeader';
import RimeSurface from '../components/scrolltide/RimeSurface';
import FullstopButton from '../components/scrolltide/FullstopButton';
import { pageTransitionVariants } from '../motion/motionConfig';

const GuildsPage = () => {
  const [guilds, setGuilds] = useState([]);
  const [myGuild, setMyGuild] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({ name: '', tag: '', description: '' });

  const getAuthHeader = () => {
    const token = JSON.parse(localStorage.getItem('user'))?.token;
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const [allRes, myRes] = await Promise.allSettled([
        axios.get('/api/guilds', getAuthHeader()),
        axios.get('/api/guilds/my-guild', getAuthHeader())
      ]);
      if (allRes.status === 'fulfilled') setGuilds(Array.isArray(allRes.value.data) ? allRes.value.data : []);
      if (myRes.status === 'fulfilled') setMyGuild(myRes.value.data);
      else setMyGuild(null);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateGuild = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/api/guilds', createForm, getAuthHeader());
      toast.success(res.data.message);
      setShowCreateModal(false);
      setCreateForm({ name: '', tag: '', description: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create guild.');
    }
  };

  const handleJoinGuild = async (guildId) => {
    try {
      const res = await axios.post(`/api/guilds/${guildId}/join`, {}, getAuthHeader());
      toast.success(res.data.message);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to join guild.');
    }
  };

  const handleLeaveGuild = async (guildId) => {
    try {
      const res = await axios.delete(`/api/guilds/${guildId}/leave`, getAuthHeader());
      toast.success(res.data.message);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to leave guild.');
    }
  };

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ maxWidth: '1320px', margin: '0 auto', padding: '24px 20px 80px' }}
    >
      <PageHeader
        eyebrow="COMMUNITY ALLIANCES"
        title="Hunter Guilds & Parties"
        subtitle="Join or establish a Hunter Guild to coordinate raid discipline and shared accountability."
        action={
          !myGuild && (
            <FullstopButton variant="light" onClick={() => setShowCreateModal(true)}>
              Establish Guild
            </FullstopButton>
          )
        }
      />

      {loading ? (
        <div style={{ color: '#94a3b8' }}>Connecting to Hunter Guilds...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {myGuild && (
            <RimeSurface
              frostDensity={0.5}
              style={{
                padding: '22px',
                borderRadius: '18px',
                background: 'linear-gradient(155deg, rgba(16,32,54,0.88), rgba(13,17,24,0.94))',
                border: '1px solid rgba(56,189,248,0.45)'
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                <div>
                  <span style={{ fontSize: '0.7rem', color: '#38bdf8', fontWeight: 700, letterSpacing: '0.12em' }}>YOUR ACTIVE GUILD</span>
                  <h2 style={{ margin: '4px 0', fontSize: '1.45rem' }}>
                    [{myGuild.tag}] {myGuild.name}
                  </h2>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: '#cbd5e1' }}>{myGuild.description}</p>
                </div>
                <FullstopButton variant="crimson" size="sm" onClick={() => handleLeaveGuild(myGuild._id)}>
                  Leave Guild
                </FullstopButton>
              </div>
            </RimeSurface>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
            {guilds.map((g) => (
              <RimeSurface
                key={g._id}
                frostDensity={0.55}
                style={{
                  padding: '20px',
                  borderRadius: '16px',
                  background: 'rgba(14,18,26,0.9)',
                  border: '1px solid rgba(255,255,255,0.09)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '14px'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.72rem', color: '#f59e0b', fontWeight: 700 }}>[{g.tag}]</span>
                    <span style={{ fontSize: '0.74rem', color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Users size={13} /> {g.members?.length || 1}/{g.maxMembers || 20}
                    </span>
                  </div>
                  <h3 style={{ margin: '8px 0 4px', fontSize: '1.12rem', color: '#f8fafc' }}>{g.name}</h3>
                  <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: 0 }}>{g.description}</p>
                </div>

                {!myGuild && (
                  <FullstopButton size="sm" variant="primary" onClick={() => handleJoinGuild(g._id)} style={{ width: '100%' }}>
                    Join Guild
                  </FullstopButton>
                )}
              </RimeSurface>
            ))}
          </div>
        </div>
      )}

      {showCreateModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ maxWidth: '460px', width: '100%', padding: '24px', borderRadius: '18px', background: '#111622', border: '1px solid rgba(255,255,255,0.14)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <Shield size={18} style={{ color: '#f59e0b' }} />
              <h3 style={{ margin: 0 }}>Establish Hunter Guild</h3>
            </div>
            <form onSubmit={handleCreateGuild} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="text"
                required
                placeholder="Guild Name"
                value={createForm.name}
                onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                style={{ padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
              />
              <input
                type="text"
                required
                maxLength={6}
                placeholder="Tag (e.g., AHJIN)"
                value={createForm.tag}
                onChange={(e) => setCreateForm({ ...createForm, tag: e.target.value.toUpperCase() })}
                style={{ padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
              />
              <textarea
                rows={3}
                placeholder="Guild charter..."
                value={createForm.description}
                onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                style={{ padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
                <FullstopButton size="sm" variant="ghost" onClick={() => setShowCreateModal(false)}>Cancel</FullstopButton>
                <FullstopButton size="sm" variant="light" type="submit">Create Guild</FullstopButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default GuildsPage;
