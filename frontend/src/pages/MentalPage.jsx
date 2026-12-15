import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { Lock, Trash2 } from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import PageHeader from '../components/design/PageHeader';
import RimeSurface from '../components/scrolltide/RimeSurface';
import Selvedge from '../components/scrolltide/Selvedge';
import FullstopButton from '../components/scrolltide/FullstopButton';
import { pageTransitionVariants, triggerRPGEvent } from '../motion/motionConfig';

const TempraMoodScene = lazy(() => import('../components/cinematic/TempraMoodScene'));

const MOOD_TAGS = ['Focused', 'Calm', 'Grateful', 'Energized', 'Overwhelmed', 'Fatigued', 'Anxious', 'Determined'];

const getWeatherLabel = (mood) => {
  if (mood <= 2) return { label: 'Stormy', desc: 'Heavy skies — take time to decompress.' };
  if (mood <= 4) return { label: 'Overcast', desc: 'Low cloud cover — steady breathing helps.' };
  if (mood <= 6) return { label: 'Partly Clear', desc: 'Balanced horizon — steady operational clarity.' };
  if (mood <= 8) return { label: 'Clear Sky', desc: 'Bright visibility — strong mental momentum.' };
  return { label: 'Sunny', desc: 'Full sunburst — peak emotional clarity.' };
};

/**
 * MentalPage — Reconstructed around Scrolltide Tempra (#u-tempra).
 * Weather-reactive 3D companion, Stormy-to-Sunny mood slider, tags,
 * private journaling, Selvedge history filtering, and Recharts telemetry.
 */
const MentalPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [dateRange, setDateRange] = useState({ startDate: null, endDate: null });
  const [selectedTags, setSelectedTags] = useState([]);

  const [form, setForm] = useState({
    mood: 7,
    stressLevel: 4,
    energyLevel: 7,
    motivationLevel: 7,
    anxietyLevel: 3,
    confidenceScore: 7,
    journalEntry: '',
    gratitude: ''
  });

  const getAuth = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    return { headers: { Authorization: `Bearer ${user?.token}` } };
  };

  const fetchLogs = async () => {
    try {
      const { data } = await axios.get('/api/mental', getAuth());
      setLogs(Array.isArray(data) ? data : []);
    } catch {
      toast.error('Failed to load wellness logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        mood: Number(form.mood),
        stressLevel: Number(form.stressLevel),
        energyLevel: Number(form.energyLevel),
        motivationLevel: Number(form.motivationLevel),
        anxietyLevel: Number(form.anxietyLevel),
        confidenceScore: Number(form.confidenceScore),
        activities: selectedTags
      };
      const res = await axios.post('/api/mental', payload, getAuth());
      toast.success(res.data?.message || 'Sky check-in recorded.');
      if (res.data?.progression?.xpAwarded) {
        triggerRPGEvent({
          type: res.data.progression.leveledUp ? 'level_up' : 'quest_complete',
          title: res.data.progression.leveledUp ? 'LEVEL UP!' : 'WELLNESS LOGGED',
          subtitle: `Mood check-in recorded (${getWeatherLabel(form.mood).label})`,
          xp: res.data.progression.xpAwarded
        });
      }
      setSelectedTags([]);
      setForm((f) => ({ ...f, journalEntry: '', gratitude: '' }));
      fetchLogs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to record mental check-in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/mental/${id}`, getAuth());
      toast.success('Log deleted.');
      setLogs((prev) => prev.filter((l) => l._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete log.');
    }
  };

  const filteredLogs = useMemo(() => {
    if (!dateRange.startDate && !dateRange.endDate) return logs;
    return logs.filter((item) => {
      const d = new Date(item.date || item.createdAt);
      if (dateRange.startDate && d < dateRange.startDate) return false;
      if (dateRange.endDate) {
        const end = new Date(dateRange.endDate);
        end.setHours(23, 59, 59, 999);
        if (d > end) return false;
      }
      return true;
    });
  }, [logs, dateRange]);

  const chartData = useMemo(() => {
    return [...filteredLogs]
      .slice(0, 14)
      .reverse()
      .map((l) => ({
        day: new Date(l.date || l.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        mood: l.mood,
        energy: l.energyLevel,
        stress: l.stressLevel
      }));
  }, [filteredLogs]);

  const weather = getWeatherLabel(Number(form.mood));

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ maxWidth: '1320px', margin: '0 auto', padding: '24px 20px 80px' }}
    >
      <PageHeader
        eyebrow="TEMPRA WELLNESS SANCTUARY"
        title="How’s the weather inside you today?"
        subtitle="Slide from Stormy to Sunny, tag your current state, and keep private reflections secure to your account."
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px', alignItems: 'start' }}>
        {/* LEFT: TEMPRA 3D COMPANION & CHECK-IN FORM */}
        <RimeSurface
          frostDensity={0.55}
          style={{
            borderRadius: '20px',
            background: 'rgba(14, 18, 26, 0.9)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            padding: '22px'
          }}
        >
          <Suspense fallback={<div style={{ height: '240px', borderRadius: '16px', background: 'rgba(15,23,42,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>Loading Tempra Scene...</div>}>
            <TempraMoodScene mood={Number(form.mood)} />
          </Suspense>

          <div style={{ textAlign: 'center', margin: '14px 0 18px' }}>
            <div style={{ fontSize: '1.55rem', fontWeight: 700, color: '#f8fafc' }}>{weather.label}</div>
            <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '3px' }}>{weather.desc}</div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Stormy -> Sunny Slider */}
            <div
              style={{
                padding: '12px 14px',
                borderRadius: '12px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.08)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: '#94a3b8', marginBottom: '6px' }}>
                <span>Stormy (1)</span>
                <strong style={{ color: '#fbbf24' }}>{form.mood} / 10</strong>
                <span>Sunny (10)</span>
              </div>
              <input
                type="range"
                aria-label="Mood weather slider"
                min="1"
                max="10"
                value={form.mood}
                onChange={(e) => setForm({ ...form, mood: Number(e.target.value) })}
                style={{ width: '100%', accentColor: '#fbbf24' }}
              />
            </div>

            {/* Secondary Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#cbd5e1', marginBottom: '4px' }}>
                  <span>Stress</span>
                  <span>{form.stressLevel}/10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={form.stressLevel}
                  onChange={(e) => setForm({ ...form, stressLevel: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: '#ef4444' }}
                />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#cbd5e1', marginBottom: '4px' }}>
                  <span>Energy</span>
                  <span>{form.energyLevel}/10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={form.energyLevel}
                  onChange={(e) => setForm({ ...form, energyLevel: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: '#10b981' }}
                />
              </div>
            </div>

            {/* Mood Tags */}
            <div>
              <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginBottom: '6px' }}>State Tags</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {MOOD_TAGS.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '999px',
                        border: `1px solid ${active ? '#38bdf8' : 'rgba(255,255,255,0.12)'}`,
                        background: active ? 'rgba(56, 189, 248, 0.18)' : 'rgba(255,255,255,0.03)',
                        color: active ? '#e0f2fe' : '#94a3b8',
                        fontSize: '0.74rem',
                        cursor: 'pointer'
                      }}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Private Journal */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.74rem', color: '#94a3b8', marginBottom: '5px' }}>
                <Lock size={12} />
                <span>Private Journal (never shared on profiles or guilds)</span>
              </div>
              <textarea
                rows={3}
                placeholder="Write a brief reflection..."
                value={form.journalEntry}
                onChange={(e) => setForm({ ...form, journalEntry: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  background: 'rgba(7, 9, 14, 0.85)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  color: '#f8fafc',
                  fontSize: '0.85rem'
                }}
              />
            </div>

            <FullstopButton type="submit" variant="light" loading={submitting} style={{ width: '100%' }}>
              {submitting ? 'Saving Check-in...' : 'Log Today’s Sky'}
            </FullstopButton>
          </form>
        </RimeSurface>

        {/* RIGHT: WEEKLY SNAPSHOTS, CHART & SELVEDGE FILTERED HISTORY */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Trend Chart */}
          <div
            style={{
              borderRadius: '18px',
              padding: '20px',
              background: 'rgba(14, 18, 26, 0.88)',
              border: '1px solid rgba(255,255,255,0.09)'
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              <div>
                <div style={{ fontSize: '0.7rem', letterSpacing: '0.12em', color: '#94a3b8', textTransform: 'uppercase' }}>
                  WEATHER TELEMETRY
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc' }}>
                  Mood, Energy & Stress History
                </div>
              </div>
              <Selvedge
                startDate={dateRange.startDate}
                endDate={dateRange.endDate}
                onChange={setDateRange}
                placeholder="Filter dates"
              />
            </div>

            {chartData.length > 0 ? (
              <div style={{ height: '190px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                    <YAxis domain={[0, 10]} stroke="#64748b" fontSize={11} />
                    <Tooltip
                      contentStyle={{ background: '#0d1118', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '8px' }}
                    />
                    <Area type="monotone" dataKey="mood" stroke="#fbbf24" fill="rgba(251,191,36,0.18)" strokeWidth={2} />
                    <Area type="monotone" dataKey="energy" stroke="#10b981" fill="rgba(16,185,129,0.12)" strokeWidth={1.6} />
                    <Area type="monotone" dataKey="stress" stroke="#ef4444" fill="rgba(239,68,68,0.1)" strokeWidth={1.5} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div style={{ padding: '32px 0', textAlign: 'center', color: '#64748b', fontSize: '0.86rem' }}>
                No mood snapshots logged for this window yet.
              </div>
            )}
          </div>

          {/* Snapshot List */}
          <div
            style={{
              borderRadius: '18px',
              padding: '20px',
              background: 'rgba(14, 18, 26, 0.88)',
              border: '1px solid rgba(255,255,255,0.09)'
            }}
          >
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#cbd5e1', marginBottom: '12px' }}>
              RECENT CHECK-INS ({filteredLogs.length})
            </div>

            {loading ? (
              <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Loading snapshots...</div>
            ) : filteredLogs.length === 0 ? (
              <div style={{ color: '#64748b', fontSize: '0.85rem' }}>No check-ins recorded yet.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '340px', overflowY: 'auto' }}>
                {filteredLogs.map((item) => {
                  const w = getWeatherLabel(item.mood);
                  return (
                    <div
                      key={item._id}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '12px',
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.07)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: '12px'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <strong style={{ color: '#fbbf24', fontSize: '0.88rem' }}>{w.label}</strong>
                          <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                            Mood {item.mood}/10 • Energy {item.energyLevel}/10 • Stress {item.stressLevel}/10
                          </span>
                        </div>
                        {item.journalEntry && (
                          <p style={{ fontSize: '0.82rem', color: '#cbd5e1', margin: '6px 0 0', lineHeight: 1.45 }}>
                            {item.journalEntry}
                          </p>
                        )}
                        <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '6px' }}>
                          {new Date(item.date || item.createdAt).toLocaleString()}
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label="Delete mental check-in"
                        onClick={() => handleDelete(item._id)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#64748b',
                          cursor: 'pointer',
                          padding: '4px'
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default MentalPage;
