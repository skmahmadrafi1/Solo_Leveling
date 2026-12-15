import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import PageHeader from '../components/design/PageHeader';
import RimeSurface from '../components/scrolltide/RimeSurface';
import FullstopButton from '../components/scrolltide/FullstopButton';
import { pageTransitionVariants } from '../motion/motionConfig';

const DURATIONS = [7, 14, 21, 30, 60, 90];

const CreateChallengePage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    challengeName: '',
    description: '',
    duration: 21,
    startDate: new Date().toISOString().split('T')[0],
    category: 'custom',
    strictMode: false,
    graceDays: 0,
    linkedHabits: []
  });
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchHabits = async () => {
      try {
        const user = JSON.parse(localStorage.getItem('user'));
        const { data } = await axios.get('/api/habits', { headers: { Authorization: `Bearer ${user?.token}` } });
        setHabits(Array.isArray(data) ? data : []);
      } catch {
        // ignore
      }
    };
    fetchHabits();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.challengeName.trim()) return toast.error('Please enter a challenge name.');
    setLoading(true);
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      await axios.post('/api/challenges', formData, { headers: { Authorization: `Bearer ${user?.token}` } });
      toast.success('Challenge created!');
      navigate('/challenges');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create challenge.');
      setLoading(false);
    }
  };

  const toggleHabit = (id) => {
    setFormData((prev) => ({
      ...prev,
      linkedHabits: prev.linkedHabits.includes(id)
        ? prev.linkedHabits.filter((h) => h !== id)
        : [...prev.linkedHabits, id]
    }));
  };

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ maxWidth: '860px', margin: '0 auto', padding: '24px 20px 80px' }}
    >
      <PageHeader
        eyebrow="DISCIPLINE CONTRACT"
        title="Create New Challenge"
        subtitle="Commit to a time-bound discipline protocol with linked habits and strict tracking."
      />

      <RimeSurface
        frostDensity={0.5}
        style={{
          padding: '26px',
          borderRadius: '20px',
          background: 'rgba(14,18,26,0.9)',
          border: '1px solid rgba(255,255,255,0.09)'
        }}
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '5px' }}>Challenge Name</label>
            <input
              type="text"
              required
              value={formData.challengeName}
              onChange={(e) => setFormData({ ...formData, challengeName: e.target.value })}
              placeholder="e.g., 30-Day Dawn Training"
              style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '5px' }}>Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Define your rules and victory criteria..."
              style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '6px' }}>Duration</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {DURATIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setFormData({ ...formData, duration: d })}
                  style={{
                    padding: '7px 14px',
                    borderRadius: '8px',
                    border: `1px solid ${formData.duration === d ? '#f59e0b' : 'rgba(255,255,255,0.12)'}`,
                    background: formData.duration === d ? 'rgba(245,158,11,0.18)' : 'rgba(255,255,255,0.03)',
                    color: formData.duration === d ? '#fbbf24' : '#cbd5e1',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {d} Days
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '5px' }}>Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
              >
                <option value="fitness">Fitness</option>
                <option value="study">Study</option>
                <option value="mental">Mental</option>
                <option value="sleep">Sleep</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '5px' }}>Start Date</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
              />
            </div>
          </div>

          {habits.length > 0 && (
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '6px' }}>Link Existing Habits</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {habits.map((h) => {
                  const selected = formData.linkedHabits.includes(h._id);
                  return (
                    <button
                      key={h._id}
                      type="button"
                      onClick={() => toggleHabit(h._id)}
                      style={{
                        padding: '5px 11px',
                        borderRadius: '999px',
                        border: `1px solid ${selected ? '#38bdf8' : 'rgba(255,255,255,0.12)'}`,
                        background: selected ? 'rgba(56,189,248,0.18)' : 'transparent',
                        color: '#e2e8f0',
                        fontSize: '0.76rem',
                        cursor: 'pointer'
                      }}
                    >
                      {h.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
            <FullstopButton variant="ghost" onClick={() => navigate('/challenges')}>
              Cancel
            </FullstopButton>
            <FullstopButton type="submit" variant="light" loading={loading}>
              {loading ? 'Launching...' : 'Launch Challenge'}
            </FullstopButton>
          </div>
        </form>
      </RimeSurface>
    </motion.div>
  );
};

export default CreateChallengePage;
