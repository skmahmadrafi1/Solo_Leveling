import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { Swords, ShieldAlert, Clock } from 'lucide-react';
import PageHeader from '../components/design/PageHeader';
import GlassTabs from '../components/scrolltide/GlassTabs';
import RimeSurface from '../components/scrolltide/RimeSurface';
import Drift from '../components/scrolltide/Drift';
import FullstopButton from '../components/scrolltide/FullstopButton';
import { pageTransitionVariants, triggerRPGEvent } from '../motion/motionConfig';

const DIFF_COLORS = {
  E: '#94a3b8',
  D: '#10b981',
  C: '#38bdf8',
  B: '#a855f7',
  A: '#f59e0b',
  S: '#ef4444'
};

const DungeonsPage = () => {
  const [gates, setGates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');

  const getAuthHeader = () => {
    const token = JSON.parse(localStorage.getItem('user'))?.token;
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  const fetchGates = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/dungeons/gates', getAuthHeader());
      setGates(Array.isArray(res.data) ? res.data : []);
    } catch {
      toast.error('Failed to load Gate Dungeons.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGates();
  }, []);

  const handleEnterDungeon = async (dungeonId) => {
    try {
      const res = await axios.post(`/api/dungeons/enter/${dungeonId}`, {}, getAuthHeader());
      toast.success(res.data.message);
      fetchGates();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to enter gate.');
    }
  };

  const handleClearDungeon = async (dungeonId) => {
    try {
      const res = await axios.post(`/api/dungeons/clear/${dungeonId}`, {}, getAuthHeader());
      toast.success(res.data.message);
      if (res.data.loot) toast.info(`Loot Received: ${res.data.loot}`);
      if (res.data?.progression?.xpAwarded) {
        triggerRPGEvent({
          type: res.data.progression.leveledUp ? 'level_up' : 'dungeon_clear',
          title: res.data.progression.leveledUp ? 'LEVEL UP!' : 'GATE CLEARED',
          subtitle: res.data.message,
          xp: res.data.progression.xpAwarded
        });
      }
      fetchGates();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to clear gate.');
    }
  };

  const categories = ['All', 'Normal', 'Red Gate', 'Instant'];
  const filteredGates =
    activeCategory === 'All'
      ? gates
      : gates.filter((g) => g.type === activeCategory || g.name?.toLowerCase().includes(activeCategory.toLowerCase()));

  const currentUserId = (() => {
    try {
      return JSON.parse(localStorage.getItem('user'))?._id;
    } catch {
      return null;
    }
  })();

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ maxWidth: '1320px', margin: '0 auto', padding: '24px 20px 80px' }}
    >
      <PageHeader
        eyebrow="HUNTER REALM • DIMENSIONAL GATES"
        title="Dungeon Gates & Raid Instances"
        subtitle="Enter open gates matching your hunter level, clear dimensional bosses, and claim server-verified XP and loot."
        action={
          <GlassTabs
            size="sm"
            items={categories.map((c) => ({ id: c, label: c }))}
            activeId={activeCategory}
            onChange={(item) => setActiveCategory(item.id)}
            ariaLabel="Gate type filter"
          />
        }
      />

      {loading ? (
        <div style={{ color: '#94a3b8', padding: '40px 0' }}>Scanning dimensional gates...</div>
      ) : filteredGates.length === 0 ? (
        <div style={{ padding: '48px', borderRadius: '18px', background: 'rgba(14,18,26,0.85)', border: '1px solid rgba(255,255,255,0.08)', textAlign: 'center', color: '#94a3b8' }}>
          No open gates match this filter right now.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '16px' }}>
          {filteredGates.map((gate) => {
            const diffColor = DIFF_COLORS[gate.difficulty] || '#38bdf8';
            const isFrost = gate.name?.toLowerCase().includes('ice') || gate.type === 'Red Gate';
            const entered =
              currentUserId &&
              Array.isArray(gate.participants) &&
              gate.participants.some((p) => (p._id || p).toString() === currentUserId.toString());

            const body = (
              <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px', height: '100%' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span
                      style={{
                        padding: '3px 9px',
                        borderRadius: '6px',
                        background: `${diffColor}22`,
                        border: `1px solid ${diffColor}66`,
                        color: diffColor,
                        fontSize: '0.72rem',
                        fontWeight: 700
                      }}
                    >
                      {gate.difficulty}-RANK • {gate.type}
                    </span>
                    <span style={{ fontSize: '0.74rem', color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={12} /> {gate.timeLimitMinutes || 60}m
                    </span>
                  </div>

                  <h3 data-drift-ledge style={{ fontSize: '1.15rem', margin: 0, color: '#f8fafc', display: 'inline-block' }}>
                    {gate.name}
                  </h3>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ShieldAlert size={14} style={{ color: diffColor }} />
                    <span>Boss: {gate.bossName}</span>
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#cbd5e1', marginBottom: '12px' }}>
                    <span>Rec. Level: <strong>Lv.{gate.recommendedLevel || 1}</strong></span>
                    <span style={{ color: '#10b981', fontWeight: 700 }}>+{gate.rewards?.exp || 200} XP</span>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <FullstopButton
                      size="sm"
                      variant={entered ? 'emerald' : 'primary'}
                      disabled={entered}
                      onClick={() => handleEnterDungeon(gate._id)}
                      style={{ flex: 1 }}
                    >
                      {entered ? 'Entered' : 'Enter Gate'}
                    </FullstopButton>
                    <FullstopButton
                      size="sm"
                      variant="amber"
                      disabled={!entered}
                      onClick={() => handleClearDungeon(gate._id)}
                      style={{ flex: 1 }}
                    >
                      Clear Gate
                    </FullstopButton>
                  </div>
                </div>
              </div>
            );

            return isFrost ? (
              <Drift key={gate._id} intensity={0.8}>
                {body}
              </Drift>
            ) : (
              <RimeSurface
                key={gate._id}
                frostDensity={0.55}
                style={{
                  borderRadius: '16px',
                  background: 'rgba(14, 18, 26, 0.9)',
                  border: `1px solid ${entered ? 'rgba(16,185,129,0.45)' : 'rgba(255,255,255,0.09)'}`
                }}
              >
                {body}
              </RimeSurface>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default DungeonsPage;
