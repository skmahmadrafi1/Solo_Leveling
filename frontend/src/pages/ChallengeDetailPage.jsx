import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import PageHeader from '../components/design/PageHeader';
import RimeSurface from '../components/scrolltide/RimeSurface';
import FullstopButton from '../components/scrolltide/FullstopButton';
import { pageTransitionVariants } from '../motion/motionConfig';

const ChallengeDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [challenge, setChallenge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkInNote, setCheckInNote] = useState('');
  const [showAbandonModal, setShowAbandonModal] = useState(false);

  const getAuth = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    return { headers: { Authorization: `Bearer ${user?.token}` } };
  };

  const fetchChallenge = async () => {
    try {
      const { data } = await axios.get(`/api/challenges/${id}`, getAuth());
      setChallenge(data);
    } catch {
      toast.error('Failed to load challenge.');
      navigate('/challenges');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChallenge();
  }, [id]);

  const handleCheckIn = async () => {
    try {
      const { data } = await axios.post(`/api/challenges/${id}/check-in`, { note: checkInNote }, getAuth());
      toast.success(data.message);
      setCheckInNote('');
      fetchChallenge();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Check-in failed.');
    }
  };

  const handleAbandon = async () => {
    try {
      await axios.post(`/api/challenges/${id}/abandon`, {}, getAuth());
      toast.success('Challenge abandoned.');
      setShowAbandonModal(false);
      navigate('/challenges');
    } catch {
      toast.error('Failed to abandon challenge.');
    }
  };

  if (loading || !challenge) {
    return <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 20px', color: '#94a3b8' }}>Loading challenge...</div>;
  }

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ maxWidth: '1100px', margin: '0 auto', padding: '24px 20px 80px' }}
    >
      <PageHeader
        eyebrow={`${challenge.category?.toUpperCase()} • ${challenge.duration} DAYS`}
        title={challenge.challengeName}
        subtitle={challenge.description}
        action={
          challenge.status === 'active' && (
            <FullstopButton variant="crimson" size="sm" onClick={() => setShowAbandonModal(true)}>
              Abandon
            </FullstopButton>
          )
        }
      />

      <RimeSurface
        frostDensity={0.5}
        style={{
          padding: '22px',
          borderRadius: '18px',
          background: 'rgba(14,18,26,0.9)',
          border: '1px solid rgba(255,255,255,0.09)',
          marginBottom: '20px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px' }}>
          <span>Day {challenge.currentDayNumber || 1} of {challenge.duration}</span>
          <strong style={{ color: '#10b981' }}>{challenge.progressPercentage || 0}%</strong>
        </div>
        <div style={{ height: '9px', borderRadius: '999px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden', marginBottom: '16px' }}>
          <div style={{ width: `${challenge.progressPercentage || 0}%`, height: '100%', background: '#10b981' }} />
        </div>

        {challenge.status === 'active' && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <input
              type="text"
              value={checkInNote}
              onChange={(e) => setCheckInNote(e.target.value)}
              placeholder="Optional daily reflection note..."
              style={{ flex: 1, minWidth: '220px', padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
            />
            <FullstopButton variant="emerald" onClick={handleCheckIn}>
              Complete Today’s Check-In
            </FullstopButton>
          </div>
        )}
      </RimeSurface>

      {/* Historical Check-in Records */}
      <div style={{ padding: '22px', borderRadius: '18px', background: 'rgba(14,18,26,0.9)', border: '1px solid rgba(255,255,255,0.09)' }}>
        <h3 style={{ margin: '0 0 12px', fontSize: '1rem' }}>Check-In History</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '10px' }}>
          {(challenge.dailyCheckIns || []).map((ci, idx) => (
            <div
              key={idx}
              style={{
                padding: '10px 12px',
                borderRadius: '10px',
                background: ci.status === 'completed' ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${ci.status === 'completed' ? 'rgba(16,185,129,0.4)' : 'rgba(255,255,255,0.08)'}`
              }}
            >
              <div style={{ fontSize: '0.78rem', fontWeight: 700 }}>Day {idx + 1}</div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                {new Date(ci.date).toLocaleDateString()} • {ci.status}
              </div>
              {ci.note && <div style={{ fontSize: '0.72rem', color: '#cbd5e1', marginTop: '4px' }}>{ci.note}</div>}
            </div>
          ))}
        </div>
      </div>

      {showAbandonModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ maxWidth: '420px', width: '100%', padding: '24px', borderRadius: '16px', background: '#111622', border: '1px solid rgba(239,68,68,0.4)' }}>
            <h3 style={{ margin: '0 0 8px' }}>Abandon Challenge?</h3>
            <p style={{ fontSize: '0.86rem', color: '#94a3b8', marginBottom: '18px' }}>
              This will mark the contract as abandoned and preserve your historical record.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <FullstopButton size="sm" variant="ghost" onClick={() => setShowAbandonModal(false)}>Cancel</FullstopButton>
              <FullstopButton size="sm" variant="crimson" onClick={handleAbandon}>Confirm Abandon</FullstopButton>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default ChallengeDetailPage;
