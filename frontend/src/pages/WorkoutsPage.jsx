import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { Dumbbell } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import PageHeader from '../components/design/PageHeader';
import RimeSurface from '../components/scrolltide/RimeSurface';
import Selvedge from '../components/scrolltide/Selvedge';
import FullstopButton from '../components/scrolltide/FullstopButton';
import { pageTransitionVariants, triggerRPGEvent } from '../motion/motionConfig';

const WorkoutsPage = () => {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [dateRange, setDateRange] = useState({ startDate: null, endDate: null });
  const [form, setForm] = useState({
    type: 'Strength & Conditioning',
    level: 'Medium',
    durationMinutes: 45,
    notes: ''
  });

  const getAuth = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    return { headers: { Authorization: `Bearer ${user?.token}` } };
  };

  const fetchWorkouts = async () => {
    try {
      const { data } = await axios.get('/api/workouts', getAuth());
      setWorkouts(Array.isArray(data) ? data : []);
    } catch {
      toast.error('Failed to load workout logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkouts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.durationMinutes || Number(form.durationMinutes) <= 0) {
      toast.error('Duration must be greater than 0.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await axios.post(
        '/api/workouts',
        { ...form, durationMinutes: Number(form.durationMinutes) },
        getAuth()
      );
      toast.success(res.data?.message || 'Workout logged!');
      if (res.data?.progression?.xpAwarded) {
        triggerRPGEvent({
          type: res.data.progression.leveledUp ? 'level_up' : 'quest_complete',
          title: res.data.progression.leveledUp ? 'LEVEL UP!' : 'TRAINING RECORDED',
          subtitle: `${form.type} (${form.durationMinutes}m)`,
          xp: res.data.progression.xpAwarded
        });
      }
      setForm({ type: 'Strength & Conditioning', level: 'Medium', durationMinutes: 45, notes: '' });
      fetchWorkouts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to log workout.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredWorkouts = useMemo(() => {
    if (!dateRange.startDate && !dateRange.endDate) return workouts;
    return workouts.filter((w) => {
      const d = new Date(w.date || w.createdAt);
      if (dateRange.startDate && d < dateRange.startDate) return false;
      if (dateRange.endDate) {
        const end = new Date(dateRange.endDate);
        end.setHours(23, 59, 59, 999);
        if (d > end) return false;
      }
      return true;
    });
  }, [workouts, dateRange]);

  const totalMinutes = filteredWorkouts.reduce((acc, w) => acc + (w.durationMinutes || 0), 0);

  const chartData = useMemo(
    () =>
      [...filteredWorkouts]
        .slice(0, 10)
        .reverse()
        .map((w) => ({
          day: new Date(w.date || w.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          minutes: w.durationMinutes || 0
        })),
    [filteredWorkouts]
  );

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ maxWidth: '1320px', margin: '0 auto', padding: '24px 20px 80px' }}
    >
      <PageHeader
        eyebrow="TRAINING GROUNDS"
        title="Physical Conditioning & Workouts"
        subtitle="Record legitimate training sessions to build Strength, Agility, and deal Boss Raid damage."
        action={<Selvedge startDate={dateRange.startDate} endDate={dateRange.endDate} onChange={setDateRange} placeholder="Filter workouts" />}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', alignItems: 'start' }}>
        <RimeSurface
          frostDensity={0.55}
          style={{
            borderRadius: '18px',
            background: 'rgba(14, 18, 26, 0.9)',
            border: '1px solid rgba(255,255,255,0.09)',
            padding: '22px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Dumbbell size={18} style={{ color: '#10b981' }} />
            <h2 style={{ fontSize: '1.1rem', margin: 0 }}>Log Training Session</h2>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '5px' }}>Training Focus</label>
              <input
                type="text"
                required
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#f8fafc' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '5px' }}>Intensity</label>
                <select
                  value={form.level}
                  onChange={(e) => setForm({ ...form, level: e.target.value })}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#f8fafc' }}
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                  <option value="Monarch">Monarch</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '5px' }}>Duration (mins)</label>
                <input
                  type="number"
                  min="5"
                  max="240"
                  required
                  value={form.durationMinutes}
                  onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#f8fafc' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '5px' }}>Session Notes</label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Sets, reps, distance, or conditioning notes..."
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#f8fafc' }}
              />
            </div>

            <FullstopButton type="submit" variant="emerald" loading={submitting} style={{ width: '100%' }}>
              {submitting ? 'Recording...' : 'Record Workout'}
            </FullstopButton>
          </form>
        </RimeSurface>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ padding: '18px', borderRadius: '14px', background: 'rgba(14, 18, 26, 0.88)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '0.68rem', color: '#94a3b8', letterSpacing: '0.1em' }}>SESSIONS IN RANGE</div>
              <div style={{ fontSize: '1.7rem', fontWeight: 700, marginTop: '4px' }}>{filteredWorkouts.length}</div>
            </div>
            <div style={{ padding: '18px', borderRadius: '14px', background: 'rgba(14, 18, 26, 0.88)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '0.68rem', color: '#94a3b8', letterSpacing: '0.1em' }}>TOTAL VOLUME</div>
              <div style={{ fontSize: '1.7rem', fontWeight: 700, color: '#10b981', marginTop: '4px' }}>
                {(totalMinutes / 60).toFixed(1)} hrs
              </div>
            </div>
          </div>

          <div style={{ padding: '18px', borderRadius: '16px', background: 'rgba(14, 18, 26, 0.88)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '12px', color: '#cbd5e1' }}>DURATION TELEMETRY</div>
            {chartData.length > 0 ? (
              <div style={{ height: '160px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip contentStyle={{ background: '#0d1118', border: '1px solid rgba(255,255,255,0.12)' }} />
                    <Bar dataKey="minutes" fill="#10b981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div style={{ padding: '24px 0', textAlign: 'center', color: '#64748b', fontSize: '0.84rem' }}>
                No workouts recorded yet.
              </div>
            )}
          </div>

          <div style={{ padding: '18px', borderRadius: '16px', background: 'rgba(14, 18, 26, 0.88)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: '10px', color: '#cbd5e1' }}>TRAINING LOGS</div>
            {loading ? (
              <div style={{ color: '#64748b', fontSize: '0.84rem' }}>Loading workouts...</div>
            ) : filteredWorkouts.length === 0 ? (
              <div style={{ color: '#64748b', fontSize: '0.84rem' }}>Log your first workout to start your Strength streak.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '280px', overflowY: 'auto' }}>
                {filteredWorkouts.map((w) => (
                  <div
                    key={w._id}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '10px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.07)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{w.type}</div>
                      <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                        {w.level} • {w.durationMinutes}m {w.notes ? `• ${w.notes}` : ''}
                      </div>
                    </div>
                    <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                      {new Date(w.date || w.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default WorkoutsPage;
