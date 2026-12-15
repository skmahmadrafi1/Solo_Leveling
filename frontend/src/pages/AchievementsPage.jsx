import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { Award, Lock } from 'lucide-react';
import PageHeader from '../components/design/PageHeader';
import Drift from '../components/scrolltide/Drift';
import RimeSurface from '../components/scrolltide/RimeSurface';
import FullstopButton from '../components/scrolltide/FullstopButton';
import { pageTransitionVariants, triggerRPGEvent } from '../motion/motionConfig';

const AchievementsPage = () => {
  const [achievements, setAchievements] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const getAuth = () => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    return { headers: { Authorization: `Bearer ${storedUser?.token}` } };
  };

  const fetchData = async () => {
    try {
      const cfg = getAuth();
      const [profileRes, achRes] = await Promise.all([
        axios.get('/api/auth/profile', cfg),
        axios.get('/api/achievements', cfg)
      ]);
      setUser(profileRes.data);
      setAchievements(Array.isArray(achRes.data) ? achRes.data : []);
    } catch {
      toast.error('Failed to load achievements.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCheck = async () => {
    try {
      const { data } = await axios.post('/api/achievements/check', {}, getAuth());
      toast.success(data.message);
      if (data.unlockedCount > 0) {
        triggerRPGEvent({
          type: 'quest_complete',
          title: 'ACHIEVEMENT UNLOCKED',
          subtitle: data.message
        });
      }
      fetchData();
    } catch {
      toast.error('Failed to check achievements.');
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
        eyebrow={`HONOR VAULT • ${user?.rank || 'E'}-RANK`}
        title="Achievements & Titles"
        subtitle="Unlocked milestones settle under Drift snowfall; tap any earned card to shed snow clumps."
        action={
          <FullstopButton variant="light" onClick={handleCheck}>
            Verify New Unlocks
          </FullstopButton>
        }
      />

      {loading ? (
        <div style={{ color: '#94a3b8' }}>Loading Achievements...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '16px' }}>
          {achievements.map((a) => {
            const unlocked = Boolean(a.unlocked || a.isUnlocked);
            const inner = (
              <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.7rem', color: unlocked ? '#fbbf24' : '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>
                    {a.rarity || 'Common'} • {a.module || 'General'}
                  </span>
                  {unlocked ? <Award size={16} style={{ color: '#fbbf24' }} /> : <Lock size={15} style={{ color: '#64748b' }} />}
                </div>
                <h3 data-drift-ledge style={{ margin: 0, fontSize: '1.08rem', color: unlocked ? '#f8fafc' : '#94a3b8', display: 'inline-block' }}>
                  {a.title || a.name}
                </h3>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: 0 }}>{a.description}</p>
              </div>
            );

            return unlocked ? (
              <Drift key={a._id} intensity={0.85}>
                {inner}
              </Drift>
            ) : (
              <RimeSurface
                key={a._id}
                frostDensity={0.5}
                style={{
                  borderRadius: '16px',
                  background: 'rgba(14,18,26,0.72)',
                  border: '1px solid rgba(255,255,255,0.07)',
                  opacity: 0.72
                }}
              >
                {inner}
              </RimeSurface>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default AchievementsPage;
