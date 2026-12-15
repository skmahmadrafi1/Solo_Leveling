import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { Target } from 'lucide-react';
import PageHeader from '../components/design/PageHeader';
import GlassTabs from '../components/scrolltide/GlassTabs';
import Fuse from '../components/scrolltide/Fuse';
import RimeSurface from '../components/scrolltide/RimeSurface';
import FullstopButton from '../components/scrolltide/FullstopButton';
import { pageTransitionVariants } from '../motion/motionConfig';

const ChallengePage = () => {
  const navigate = useNavigate();
  const [challenges, setChallenges] = useState([]);
  const [tab, setTab] = useState('active');
  const [loading, setLoading] = useState(true);

  const getAuth = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    return { headers: { Authorization: `Bearer ${user?.token}` } };
  };

  const fetchChallenges = async () => {
    try {
      const { data } = await axios.get('/api/challenges', getAuth());
      setChallenges(Array.isArray(data) ? data : []);
    } catch {
      toast.error('Failed to load challenges.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChallenges();
  }, []);

  const handleCheckIn = async (e, id) => {
    e.stopPropagation();
    try {
      const { data } = await axios.post(`/api/challenges/${id}/check-in`, {}, getAuth());
      toast.success(data.message);
      fetchChallenges();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Check-in failed.');
    }
  };

  const shown = challenges.filter((c) => (tab === 'active' ? c.status === 'active' : c.status === 'completed'));

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ maxWidth: '1320px', margin: '0 auto', padding: '24px 20px 80px' }}
    >
      <PageHeader
        eyebrow="DISCIPLINE CONTRACTS"
        title="Discipline Challenges"
        subtitle="Multi-day commitment contracts with strict check-ins and Fuse countdowns."
        action={
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <GlassTabs
              size="sm"
              items={[
                { id: 'active', label: 'Active' },
                { id: 'completed', label: 'Completed' }
              ]}
              activeId={tab}
              onChange={(i) => setTab(i.id)}
            />
            <FullstopButton variant="light" size="sm" onClick={() => navigate('/challenges/create')}>
              New Challenge
            </FullstopButton>
          </div>
        }
      />

      {loading ? (
        <div style={{ color: '#94a3b8' }}>Loading challenges...</div>
      ) : shown.length === 0 ? (
        <div style={{ padding: '48px', borderRadius: '18px', background: 'rgba(14,18,26,0.88)', border: '1px solid rgba(255,255,255,0.08)', textAlign: 'center', color: '#94a3b8' }}>
          <Target size={30} style={{ color: '#f59e0b', marginBottom: '10px' }} />
          <div>No {tab} challenges found.</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '16px' }}>
          {shown.map((c, idx) => {
            const inner = (
              <RimeSurface
                frostDensity={0.55}
                style={{
                  padding: '20px',
                  borderRadius: '16px',
                  background: 'rgba(14,18,26,0.9)',
                  border: '1px solid rgba(255,255,255,0.09)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '12px'
                }}
              >
                <div onClick={() => navigate(`/challenges/${c._id}`)}>
                  <div style={{ fontSize: '0.7rem', color: '#f59e0b', fontWeight: 700, textTransform: 'uppercase' }}>
                    {c.category} • {c.duration} Days
                  </div>
                  <h3 style={{ margin: '6px 0 4px', fontSize: '1.1rem', color: '#f8fafc' }}>{c.challengeName}</h3>
                  <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: 0 }}>{c.description}</p>
                </div>

                {c.status === 'active' && (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <FullstopButton size="sm" variant="emerald" onClick={(e) => handleCheckIn(e, c._id)} style={{ flex: 1 }}>
                      Check In Today
                    </FullstopButton>
                    <FullstopButton size="sm" variant="ghost" onClick={() => navigate(`/challenges/${c._id}`)}>
                      Details
                    </FullstopButton>
                  </div>
                )}
              </RimeSurface>
            );

            if (c.status === 'active' && c.endDate && idx === 0) {
              return (
                <Fuse key={c._id} expiresAt={c.endDate} label="CONTRACT" showTimer={true}>
                  {inner}
                </Fuse>
              );
            }
            return <React.Fragment key={c._id}>{inner}</React.Fragment>;
          })}
        </div>
      )}
    </motion.div>
  );
};

export default ChallengePage;
