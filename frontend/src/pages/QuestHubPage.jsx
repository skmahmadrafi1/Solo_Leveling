import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/design/PageHeader';
import Fuse from '../components/scrolltide/Fuse';
import FullstopButton from '../components/scrolltide/FullstopButton';
import WeaknessRecoveryWidget from '../components/WeaknessRecoveryWidget';
import { pageTransitionVariants, triggerRPGEvent } from '../motion/motionConfig';

const QuestHubPage = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [mainQuest, setMainQuest] = useState(null);
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);

  const getAuth = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    return { headers: { Authorization: `Bearer ${user?.token}` } };
  };

  const fetchHub = async () => {
    try {
      const cfg = getAuth();
      const [pRes, mRes, cRes] = await Promise.all([
        axios.get('/api/auth/profile', cfg),
        axios.get('/api/main-quest', cfg),
        axios.get('/api/challenges', cfg)
      ]);
      setProfile(pRes.data);
      setMainQuest(mRes.data);
      setChallenges(Array.isArray(cRes.data) ? cRes.data : []);
    } catch {
      toast.error('Failed to load Quest Hub.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHub();
  }, []);

  const completeDaily = async (id) => {
    try {
      const res = await axios.post(`/api/auth/quests/${id}/complete`, {}, getAuth());
      toast.success(res.data.message);
      if (res.data?.progression?.xpAwarded) {
        triggerRPGEvent({
          type: res.data.progression.leveledUp ? 'level_up' : 'quest_complete',
          title: res.data.progression.leveledUp ? 'LEVEL UP!' : 'DAILY QUEST CLEARED',
          subtitle: res.data.message,
          xp: res.data.progression.xpAwarded
        });
      }
      fetchHub();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to complete quest.');
    }
  };

  const toggleMilestone = async (idx) => {
    try {
      const res = await axios.put(`/api/main-quest/milestones/${idx}`, {}, getAuth());
      setMainQuest(res.data.mainQuest);
      toast.success('Milestone updated!');
      fetchHub();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update milestone.');
    }
  };

  const midnight = new Date();
  midnight.setHours(23, 59, 59, 999);

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ maxWidth: '1320px', margin: '0 auto', padding: '24px 20px 80px' }}
    >
      <PageHeader
        eyebrow="QUEST OPERATIONS"
        title="Unified Quest Hub"
        subtitle="Manage daily directives, main story milestones, weakness recovery, and multi-day discipline contracts."
        action={
          <FullstopButton variant="light" onClick={() => navigate('/challenges/create')}>
            New Challenge
          </FullstopButton>
        }
      />

      <div style={{ marginBottom: '20px' }}>
        <WeaknessRecoveryWidget onQuestComplete={fetchHub} />
      </div>

      {loading ? (
        <div style={{ color: '#94a3b8' }}>Loading quests...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: '20px' }}>
          {/* Daily Quests with Fuse */}
          <section style={{ padding: '20px', borderRadius: '18px', background: 'rgba(14,18,26,0.88)', border: '1px solid rgba(255,255,255,0.09)' }}>
            <h2 style={{ fontSize: '1.08rem', marginBottom: '14px' }}>Daily Directives</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {(profile?.dailyQuests || []).map((item, idx) => {
                const q = item.questId || item;
                const inner = (
                  <div
                    style={{
                      padding: '12px 14px',
                      borderRadius: '12px',
                      background: item.isCompleted ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.03)',
                      border: `1px solid ${item.isCompleted ? 'rgba(16,185,129,0.4)' : 'rgba(255,255,255,0.08)'}`,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '12px'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{q.title || 'Daily Quest'}</div>
                      <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>+{q.rewards?.exp || 100} XP</div>
                    </div>
                    <FullstopButton
                      size="sm"
                      variant={item.isCompleted ? 'emerald' : 'primary'}
                      disabled={item.isCompleted}
                      onClick={() => completeDaily(item._id)}
                    >
                      {item.isCompleted ? 'Done' : 'Complete'}
                    </FullstopButton>
                  </div>
                );
                return !item.isCompleted && idx === 0 ? (
                  <Fuse key={item._id || idx} expiresAt={midnight.toISOString()} label="EXPIRING">
                    {inner}
                  </Fuse>
                ) : (
                  <React.Fragment key={item._id || idx}>{inner}</React.Fragment>
                );
              })}
            </div>
          </section>

          {/* Main Quest */}
          <section style={{ padding: '20px', borderRadius: '18px', background: 'rgba(14,18,26,0.88)', border: '1px solid rgba(255,255,255,0.09)' }}>
            <h2 style={{ fontSize: '1.08rem', marginBottom: '14px' }}>Main Quest Progression</h2>
            {mainQuest ? (
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{mainQuest.title}</div>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '4px' }}>{mainQuest.description}</p>
                <div style={{ margin: '12px 0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '4px' }}>
                    <span>Completion</span>
                    <strong style={{ color: '#10b981' }}>{mainQuest.progress}%</strong>
                  </div>
                  <div style={{ height: '7px', borderRadius: '999px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                    <div style={{ width: `${mainQuest.progress}%`, height: '100%', background: '#10b981' }} />
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {mainQuest.milestones?.map((m, i) => (
                    <label key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={m.completed} onChange={() => toggleMilestone(i)} />
                      <span style={{ textDecoration: m.completed ? 'line-through' : 'none', color: m.completed ? '#64748b' : '#e2e8f0' }}>
                        {m.title}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ color: '#64748b', fontSize: '0.85rem' }}>No Main Quest active.</div>
            )}
          </section>

          {/* Active Challenges */}
          <section style={{ padding: '20px', borderRadius: '18px', background: 'rgba(14,18,26,0.88)', border: '1px solid rgba(255,255,255,0.09)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h2 style={{ fontSize: '1.08rem', margin: 0 }}>Discipline Challenges ({challenges.length})</h2>
              <button
                type="button"
                onClick={() => navigate('/challenges')}
                style={{ background: 'none', border: 'none', color: '#38bdf8', fontSize: '0.78rem', cursor: 'pointer' }}
              >
                View All →
              </button>
            </div>
            {challenges.length === 0 ? (
              <div style={{ color: '#64748b', fontSize: '0.85rem' }}>No active challenges. Start one to forge discipline!</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {challenges.slice(0, 4).map((c) => (
                  <div
                    key={c._id}
                    onClick={() => navigate(`/challenges/${c._id}`)}
                    style={{
                      padding: '12px',
                      borderRadius: '10px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{c.challengeName}</div>
                    <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '3px' }}>
                      {c.duration} days • {c.status}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </motion.div>
  );
};

export default QuestHubPage;
