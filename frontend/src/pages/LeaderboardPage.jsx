import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Trophy } from 'lucide-react';
import PageHeader from '../components/design/PageHeader';
import GlassTabs from '../components/scrolltide/GlassTabs';
import HunterDetailsModal from '../components/HunterDetailsModal';
import { pageTransitionVariants } from '../motion/motionConfig';

const LeaderboardPage = () => {
  const [activeTab, setActiveTab] = useState('level');
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedHunter, setSelectedHunter] = useState(null);

  const getAuth = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    return { headers: { Authorization: `Bearer ${user?.token}` } };
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await axios.get(`/api/leaderboard/${activeTab}`, getAuth());
        setLeaderboard(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [activeTab]);

  const inspectHunter = async (userId) => {
    try {
      const { data } = await axios.get(`/api/leaderboard/hunter/${userId}`, getAuth());
      setSelectedHunter(data);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ maxWidth: '1240px', margin: '0 auto', padding: '24px 20px 80px' }}
    >
      <PageHeader
        eyebrow="COMMUNITY RANKINGS"
        title="Global Hunter Leaderboards"
        subtitle="Real server-computed rankings across Hunter Level, Study Hours, and Cleared Dungeons."
        action={
          <GlassTabs
            size="sm"
            items={[
              { id: 'level', label: 'By Level' },
              { id: 'study', label: 'Study Hours' },
              { id: 'dungeons', label: 'Dungeons Cleared' }
            ]}
            activeId={activeTab}
            onChange={(item) => setActiveTab(item.id)}
          />
        }
      />

      <div style={{ borderRadius: '18px', background: 'rgba(14,18,26,0.9)', border: '1px solid rgba(255,255,255,0.09)', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '32px', color: '#94a3b8' }}>Loading rankings...</div>
        ) : leaderboard.length === 0 ? (
          <div style={{ padding: '48px', textAlign: 'center', color: '#94a3b8' }}>No ranking data available yet.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {leaderboard.map((entry, idx) => {
              const u = entry.user || entry;
              const metric =
                activeTab === 'level'
                  ? `Lv.${u.level || 1}`
                  : activeTab === 'study'
                  ? `${entry.totalHours || 0} hrs`
                  : `${entry.clearedCount || 0} gates`;

              return (
                <button
                  key={u._id || idx}
                  type="button"
                  onClick={() => u._id && inspectHunter(u._id)}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '14px 20px',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                    color: '#f8fafc',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <span style={{ width: '32px', fontWeight: 700, color: idx < 3 ? '#fbbf24' : '#64748b' }}>
                      {idx === 0 ? <Trophy size={16} /> : `#${idx + 1}`}
                    </span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>{u.username}</div>
                      <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>{u.rank || 'E'}-Rank Hunter</div>
                    </div>
                  </div>
                  <div style={{ fontWeight: 700, color: '#38bdf8', fontVariantNumeric: 'tabular-nums' }}>{metric}</div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {selectedHunter && <HunterDetailsModal hunter={selectedHunter} onClose={() => setSelectedHunter(null)} />}
    </motion.div>
  );
};

export default LeaderboardPage;
