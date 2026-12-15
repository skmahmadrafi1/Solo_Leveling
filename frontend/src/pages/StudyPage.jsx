import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { BookOpen, Play, Square, Trash2 } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import PageHeader from '../components/design/PageHeader';
import RimeSurface from '../components/scrolltide/RimeSurface';
import Selvedge from '../components/scrolltide/Selvedge';
import FocusBlinds from '../components/scrolltide/FocusBlinds';
import FullstopButton from '../components/scrolltide/FullstopButton';
import { pageTransitionVariants, triggerRPGEvent } from '../motion/motionConfig';

const StudyPage = () => {
  const [stats, setStats] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [dateRange, setDateRange] = useState({ startDate: null, endDate: null });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    subject: 'DSA',
    topic: '',
    durationMinutes: 60,
    notes: ''
  });

  // Focus Blinds integrated deep-focus timer
  const [focusBlindsOn, setFocusBlindsOn] = useState(false);
  const [timerActive, setTimerActive] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);

  const getAuth = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    return { headers: { Authorization: `Bearer ${user?.token}` } };
  };

  const fetchStats = async () => {
    try {
      const { data } = await axios.get('/api/study/stats', getAuth());
      setStats(data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchSessions = async () => {
    try {
      const { data } = await axios.get('/api/study/sessions', getAuth());
      setSessions(Array.isArray(data) ? data : []);
    } catch {
      toast.error('Failed to load study sessions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchSessions();
  }, []);

  useEffect(() => {
    if (!timerActive && !focusBlindsOn) return;
    const id = setInterval(() => setElapsedTime((prev) => prev + 1), 1000);
    return () => clearInterval(id);
  }, [timerActive, focusBlindsOn]);

  const handleToggleBlinds = async (next) => {
    setFocusBlindsOn(next);
    if (next) {
      setTimerActive(true);
      toast.info('Blinds closed — Deep Focus timer started.');
    } else {
      setTimerActive(false);
      const mins = Math.floor(elapsedTime / 60);
      if (mins >= 1) {
        try {
          const res = await axios.post('/api/auth/focus-session', { durationMinutes: mins, title: 'Focus Blinds Deep Work' }, getAuth());
          toast.success(res.data?.message || `Focus session (${mins}m) recorded!`);
          if (res.data?.progression?.xpAwarded) {
            triggerRPGEvent({
              type: res.data.progression.leveledUp ? 'level_up' : 'quest_complete',
              title: res.data.progression.leveledUp ? 'LEVEL UP!' : 'DEEP FOCUS COMPLETE',
              subtitle: `${mins} minutes recorded`,
              xp: res.data.progression.xpAwarded
            });
          }
          fetchStats();
          fetchSessions();
        } catch {
          toast.error('Failed to save focus session.');
        }
      } else {
        setFormData((f) => ({ ...f, durationMinutes: Math.max(15, f.durationMinutes) }));
      }
      setElapsedTime(0);
    }
  };

  const toggleManualTimer = () => {
    if (!timerActive) {
      setTimerActive(true);
    } else {
      setTimerActive(false);
      const mins = Math.floor(elapsedTime / 60);
      if (mins > 0) {
        setFormData((f) => ({ ...f, durationMinutes: mins }));
        toast.info(`Timer stopped (${mins}m loaded into form).`);
      } else {
        toast.info('Timer stopped (< 1m).');
      }
      setElapsedTime(0);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return toast.error('Please enter a session title.');
    if (!formData.durationMinutes || Number(formData.durationMinutes) <= 0) return toast.error('Duration must be greater than 0.');

    setSubmitting(true);
    try {
      const { data } = await axios.post('/api/study/sessions', { ...formData, durationMinutes: Number(formData.durationMinutes) }, getAuth());
      toast.success(data?.message || 'Study session logged!');
      if (data?.progression?.xpAwarded) {
        triggerRPGEvent({
          type: data.progression.leveledUp ? 'level_up' : 'quest_complete',
          title: data.progression.leveledUp ? 'LEVEL UP!' : 'STUDY LOGGED',
          subtitle: `${formData.title} (${formData.durationMinutes}m)`,
          xp: data.progression.xpAwarded
        });
      }
      setFormData({ title: '', subject: 'DSA', topic: '', durationMinutes: 60, notes: '' });
      fetchStats();
      fetchSessions();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to log session.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/study/sessions/${id}`, getAuth());
      toast.success('Session removed.');
      setSessions((prev) => prev.filter((s) => s._id !== id));
      fetchStats();
    } catch {
      toast.error('Failed to delete session.');
    }
  };

  const filteredSessions = useMemo(() => {
    if (!dateRange.startDate && !dateRange.endDate) return sessions;
    return sessions.filter((s) => {
      const d = new Date(s.createdAt || s.date);
      if (dateRange.startDate && d < dateRange.startDate) return false;
      if (dateRange.endDate) {
        const end = new Date(dateRange.endDate);
        end.setHours(23, 59, 59, 999);
        if (d > end) return false;
      }
      return true;
    });
  }, [sessions, dateRange]);

  const subjectChart = useMemo(() => {
    const dist = stats?.subjectDistribution || {};
    return Object.entries(dist).map(([subject, mins]) => ({
      subject,
      hours: Number((mins / 60).toFixed(1))
    }));
  }, [stats]);

  const formatTimer = (sec) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{
        maxWidth: '1320px',
        margin: '0 auto',
        padding: '24px 20px 80px',
        transition: 'filter 0.5s ease'
      }}
    >
      <PageHeader
        eyebrow="KNOWLEDGE CHAMBER"
        title="Study & Deep Focus"
        subtitle="Engage Focus Blinds for distraction-free deep work, track study sessions, and inspect Selvedge history ranges."
        action={<Selvedge startDate={dateRange.startDate} endDate={dateRange.endDate} onChange={setDateRange} placeholder="Filter study dates" />}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', alignItems: 'start' }}>
        {/* FOCUS BLINDS + LOG FORM */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ borderRadius: '18px', border: '1px solid rgba(255,255,255,0.09)', overflow: 'hidden' }}>
            <FocusBlinds
              enabled={focusBlindsOn}
              onToggle={handleToggleBlinds}
              heldNotifications={0}
              elapsedSeconds={elapsedTime}
            />
          </div>

          <RimeSurface
            frostDensity={0.5}
            style={{
              padding: '22px',
              borderRadius: '18px',
              background: 'rgba(14,18,26,0.9)',
              border: '1px solid rgba(255,255,255,0.09)',
              opacity: focusBlindsOn ? 0.55 : 1,
              transition: 'opacity 0.45s ease'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BookOpen size={17} style={{ color: '#38bdf8' }} />
                <h2 style={{ fontSize: '1.08rem', margin: 0 }}>Log Study Session</h2>
              </div>
              <button
                type="button"
                onClick={toggleManualTimer}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '5px 10px',
                  borderRadius: '8px',
                  background: timerActive ? 'rgba(239,68,68,0.18)' : 'rgba(56,189,248,0.14)',
                  border: `1px solid ${timerActive ? '#ef4444' : '#38bdf8'}`,
                  color: '#f8fafc',
                  fontSize: '0.76rem',
                  cursor: 'pointer',
                  fontVariantNumeric: 'tabular-nums'
                }}
              >
                {timerActive ? <Square size={12} /> : <Play size={12} />}
                <span>{timerActive ? formatTimer(elapsedTime) : 'Start Timer'}</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="text"
                placeholder="Session Title (e.g., Dynamic Programming)"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                style={{ padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <select
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  style={{ padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
                >
                  {['DSA', 'System Design', 'Web Development', 'Mathematics', 'AI/ML', 'CS Core', 'Other'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  max="480"
                  value={formData.durationMinutes}
                  onChange={(e) => setFormData({ ...formData, durationMinutes: e.target.value })}
                  placeholder="Minutes"
                  style={{ padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
                />
              </div>
              <textarea
                rows={2}
                placeholder="Key takeaways or notes..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                style={{ padding: '10px 12px', borderRadius: '8px', background: '#090c12', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
              />
              <FullstopButton type="submit" variant="light" loading={submitting} style={{ width: '100%' }}>
                {submitting ? 'Saving...' : 'Save Study Session'}
              </FullstopButton>
            </form>
          </RimeSurface>
        </div>

        {/* TELEMETRY & SESSION HISTORY */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', opacity: focusBlindsOn ? 0.35 : 1, transition: 'opacity 0.5s ease' }}>
          <div style={{ padding: '20px', borderRadius: '18px', background: 'rgba(14,18,26,0.9)', border: '1px solid rgba(255,255,255,0.09)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '12px' }}>
              <div style={{ fontSize: '0.75rem', letterSpacing: '0.1em', color: '#94a3b8' }}>SUBJECT DISTRIBUTION</div>
              <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#38bdf8' }}>
                {stats ? (stats.totalMinutes / 60).toFixed(1) : '0.0'} hrs total
              </div>
            </div>
            {subjectChart.length > 0 ? (
              <div style={{ height: '160px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={subjectChart}>
                    <XAxis dataKey="subject" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip contentStyle={{ background: '#0d1118', border: '1px solid rgba(255,255,255,0.12)' }} />
                    <Bar dataKey="hours" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div style={{ padding: '24px 0', textAlign: 'center', color: '#64748b', fontSize: '0.84rem' }}>No subject hours logged yet.</div>
            )}
          </div>

          <div style={{ padding: '20px', borderRadius: '18px', background: 'rgba(14,18,26,0.9)', border: '1px solid rgba(255,255,255,0.09)' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#cbd5e1', marginBottom: '12px' }}>
              STUDY HISTORY ({filteredSessions.length})
            </div>
            {loading ? (
              <div style={{ color: '#64748b' }}>Loading sessions...</div>
            ) : filteredSessions.length === 0 ? (
              <div style={{ color: '#64748b', fontSize: '0.85rem' }}>No sessions found in this date range.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '340px', overflowY: 'auto' }}>
                {filteredSessions.map((s) => (
                  <div
                    key={s._id}
                    style={{
                      padding: '11px 14px',
                      borderRadius: '10px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.07)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{s.title}</div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                        {s.subject} • {s.durationMinutes}m • {new Date(s.createdAt || s.date).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label="Delete study session"
                      onClick={() => handleDelete(s._id)}
                      style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}
                    >
                      <Trash2 size={15} />
                    </button>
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

export default StudyPage;
