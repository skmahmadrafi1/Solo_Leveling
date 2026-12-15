import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { Check, Flame, RotateCcw, Trash2 } from 'lucide-react';
import PageHeader from '../components/design/PageHeader';
import RimeSurface from '../components/scrolltide/RimeSurface';
import FullstopButton from '../components/scrolltide/FullstopButton';
import { pageTransitionVariants, triggerRPGEvent } from '../motion/motionConfig';

const HabitPage = () => {
  const [habits, setHabits] = useState([]);
  const [newHabit, setNewHabit] = useState({ name: '', type: 'Good', difficulty: 'Medium', isRelapseTracker: false });

  const getAuth = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    return { headers: { Authorization: `Bearer ${user?.token}` } };
  };

  const fetchHabits = async () => {
    try {
      const { data } = await axios.get('/api/habits', getAuth());
      setHabits(Array.isArray(data) ? data : []);
    } catch {
      toast.error('Failed to load habits.');
    }
  };

  useEffect(() => {
    fetchHabits();
  }, []);

  const createHabit = async (e) => {
    e.preventDefault();
    if (!newHabit.name.trim()) return toast.error('Please enter a habit name.');
    try {
      await axios.post('/api/habits', newHabit, getAuth());
      setNewHabit({ name: '', type: 'Good', difficulty: 'Medium', isRelapseTracker: false });
      toast.success('Habit protocol created.');
      fetchHabits();
    } catch {
      toast.error('Failed to create habit.');
    }
  };

  const handleAction = async (id, action) => {
    try {
      const res = await axios.post(`/api/habits/${id}/action`, { action }, getAuth());
      if (action === 'checkin') {
        toast.success('Check-in complete! Streak updated.');
        if (res.data?.progression?.xpAwarded) {
          triggerRPGEvent({
            type: 'quest_complete',
            title: 'HABIT CHECK-IN',
            subtitle: 'Consistency streak reinforced',
            xp: res.data.progression.xpAwarded
          });
        }
      } else {
        toast.warning('Relapse logged. Streak reset.');
      }
      fetchHabits();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed.');
    }
  };

  const handleDelete = async (habitId) => {
    try {
      await axios.delete(`/api/habits/${habitId}`, getAuth());
      toast.success('Habit deleted.');
      setHabits((prev) => prev.filter((h) => h._id !== habitId));
    } catch {
      toast.error('Failed to delete habit.');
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
        eyebrow="DISCIPLINE PROTOCOLS"
        title="Habits & Daily Streaks"
        subtitle="Build unbreakable daily protocols and track genuine consistency streaks."
      />

      <RimeSurface
        frostDensity={0.5}
        style={{
          padding: '20px',
          borderRadius: '18px',
          background: 'rgba(14,18,26,0.9)',
          border: '1px solid rgba(255,255,255,0.09)',
          marginBottom: '22px'
        }}
      >
        <form onSubmit={createHabit} style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 220px' }}>
            <label style={{ display: 'block', fontSize: '0.74rem', color: '#94a3b8', marginBottom: '5px' }}>Habit Protocol Name</label>
            <input
              type="text"
              placeholder="e.g., Read 30 mins / No Sugar"
              value={newHabit.name}
              onChange={(e) => setNewHabit({ ...newHabit, name: e.target.value })}
              style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.74rem', color: '#94a3b8', marginBottom: '5px' }}>Type</label>
            <select
              value={newHabit.type}
              onChange={(e) => setNewHabit({ ...newHabit, type: e.target.value })}
              style={{ padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
            >
              <option value="Good">Positive Habit</option>
              <option value="Bad">Break Bad Habit</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.74rem', color: '#94a3b8', marginBottom: '5px' }}>Difficulty</label>
            <select
              value={newHabit.difficulty}
              onChange={(e) => setNewHabit({ ...newHabit, difficulty: e.target.value })}
              style={{ padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
          <FullstopButton type="submit" variant="light">
            Add Protocol
          </FullstopButton>
        </form>
      </RimeSurface>

      {habits.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', borderRadius: '16px', background: 'rgba(14,18,26,0.85)', border: '1px solid rgba(255,255,255,0.08)', color: '#94a3b8' }}>
          No habit protocols defined yet.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '16px' }}>
          {habits.map((h) => (
            <RimeSurface
              key={h._id}
              frostDensity={0.55}
              style={{
                padding: '18px',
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
                  <span style={{ fontSize: '0.7rem', color: h.type === 'Bad' ? '#fca5a5' : '#6ee7b7', fontWeight: 700, textTransform: 'uppercase' }}>
                    {h.type} • {h.difficulty}
                  </span>
                  <button
                    type="button"
                    aria-label="Delete habit"
                    onClick={() => handleDelete(h._id)}
                    style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <h3 style={{ margin: '8px 0 4px', fontSize: '1.08rem', color: '#f8fafc' }}>{h.name}</h3>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.82rem', color: '#fbbf24' }}>
                  <Flame size={14} /> <strong>{h.currentStreak || 0}</strong> day streak (Best: {h.longestStreak || 0})
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <FullstopButton size="sm" variant="emerald" onClick={() => handleAction(h._id, 'checkin')} style={{ flex: 1 }}>
                  <Check size={13} /> Check In
                </FullstopButton>
                {h.type === 'Bad' && (
                  <FullstopButton size="sm" variant="crimson" onClick={() => handleAction(h._id, 'relapse')}>
                    <RotateCcw size={13} /> Reset
                  </FullstopButton>
                )}
              </div>
            </RimeSurface>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default HabitPage;
