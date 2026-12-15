import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { Edit2, Ghost, Trash2 } from 'lucide-react';
import PageHeader from '../components/design/PageHeader';
import RimeSurface from '../components/scrolltide/RimeSurface';
import FullstopButton from '../components/scrolltide/FullstopButton';
import { pageTransitionVariants, triggerRPGEvent } from '../motion/motionConfig';

const RANK_COLORS = {
  Soldier: '#94a3b8',
  Elite: '#10b981',
  Knight: '#38bdf8',
  Commander: '#a855f7',
  Marshal: '#f59e0b',
  'Grand Marshal': '#ef4444'
};

const ShadowArmyPage = () => {
  const [shadows, setShadows] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [newName, setNewName] = useState('');

  const getAuth = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    return { headers: { Authorization: `Bearer ${user?.token}` } };
  };

  const fetchShadows = async () => {
    try {
      const { data } = await axios.get('/api/shadows', getAuth());
      setShadows(Array.isArray(data) ? data : []);
    } catch {
      toast.error('Failed to load Shadow Army.');
    }
  };

  useEffect(() => {
    fetchShadows();
  }, []);

  const handleRename = async (shadowId) => {
    if (!newName.trim()) return;
    try {
      await axios.patch(`/api/shadows/${shadowId}/name`, { name: newName.trim() }, getAuth());
      toast.success('Shadow renamed.');
      setEditingId(null);
      setNewName('');
      fetchShadows();
    } catch {
      toast.error('Failed to rename shadow.');
    }
  };

  const handleDismiss = async (shadowId) => {
    try {
      await axios.delete(`/api/shadows/${shadowId}`, getAuth());
      toast.success('Shadow dismissed.');
      fetchShadows();
    } catch {
      toast.error('Failed to dismiss shadow.');
    }
  };

  const handleToggleSummon = async (shadowId) => {
    try {
      const { data } = await axios.patch(`/api/shadows/${shadowId}/summon`, {}, getAuth());
      toast.success(data.message);
      triggerRPGEvent({
        type: 'quest_complete',
        title: 'ARISE',
        subtitle: data.message
      });
      fetchShadows();
    } catch {
      toast.error('Failed to command shadow.');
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
        eyebrow="HUNTER REALM • ARISE"
        title="Shadow Army Command"
        subtitle="Command extracted shadow soldiers, toggle active deployment, and customize your legion."
      />

      {shadows.length === 0 ? (
        <div style={{ padding: '48px', borderRadius: '18px', background: 'rgba(14,18,26,0.88)', border: '1px solid rgba(255,255,255,0.08)', textAlign: 'center', color: '#94a3b8' }}>
          <Ghost size={32} style={{ color: '#a855f7', marginBottom: '10px' }} />
          <div style={{ fontSize: '1.1rem', color: '#f8fafc', fontWeight: 600 }}>No Shadows Extracted Yet</div>
          <p style={{ fontSize: '0.86rem', marginTop: '6px' }}>Clear Dungeon Gates to extract shadow soldiers into your army.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '16px' }}>
          {shadows.map((sh) => {
            const color = RANK_COLORS[sh.rank] || '#a855f7';
            return (
              <RimeSurface
                key={sh._id}
                frostDensity={0.7}
                style={{
                  padding: '20px',
                  borderRadius: '16px',
                  background: 'rgba(14, 17, 26, 0.92)',
                  border: `1px solid ${sh.isSummoned ? color : 'rgba(255,255,255,0.09)'}`
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '999px', background: `${color}22`, color, fontWeight: 700 }}>
                    {sh.rank || 'Soldier'} • Lv.{sh.level || 1}
                  </span>
                  <button
                    type="button"
                    aria-label="Dismiss shadow"
                    onClick={() => handleDismiss(sh._id)}
                    style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                {editingId === sh._id ? (
                  <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="New name"
                      style={{ flex: 1, padding: '6px 10px', borderRadius: '6px', background: '#090c12', border: '1px solid rgba(255,255,255,0.16)', color: '#fff', fontSize: '0.84rem' }}
                    />
                    <FullstopButton size="sm" variant="light" onClick={() => handleRename(sh._id)}>
                      Save
                    </FullstopButton>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                    <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#f8fafc' }}>{sh.name}</h3>
                    <button
                      type="button"
                      aria-label="Rename shadow"
                      onClick={() => { setEditingId(sh._id); setNewName(sh.name); }}
                      style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}
                    >
                      <Edit2 size={13} />
                    </button>
                  </div>
                )}

                <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: '14px' }}>
                  Origin: {sh.originalName || 'Dungeon Entity'} • Status:{' '}
                  <strong style={{ color: sh.isSummoned ? '#10b981' : '#cbd5e1' }}>
                    {sh.isSummoned ? 'Summoned' : 'In Shadow'}
                  </strong>
                </div>

                <FullstopButton
                  size="sm"
                  variant={sh.isSummoned ? 'ghost' : 'amber'}
                  onClick={() => handleToggleSummon(sh._id)}
                  style={{ width: '100%' }}
                >
                  {sh.isSummoned ? 'Return to Shadow' : 'Summon Soldier'}
                </FullstopButton>
              </RimeSurface>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default ShadowArmyPage;
