import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { BarChart3, Calendar, TrendingUp } from 'lucide-react';
import PageHeader from '../components/design/PageHeader';
import Selvedge from '../components/scrolltide/Selvedge';
import RimeSurface from '../components/scrolltide/RimeSurface';
import { pageTransitionVariants } from '../motion/motionConfig';

const AnalyticsPage = () => {
  const [weekly, setWeekly] = useState(null);
  const [monthly, setMonthly] = useState(null);
  const [discipline, setDiscipline] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [dateRange, setDateRange] = useState({ startDate: null, endDate: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const user = JSON.parse(localStorage.getItem('user'));
        const cfg = { headers: { Authorization: `Bearer ${user?.token}` } };
        const [wRes, mRes, dRes, tRes] = await Promise.all([
          axios.get('/api/auth/weekly-report', cfg),
          axios.get('/api/auth/monthly-transformation', cfg),
          axios.get('/api/auth/discipline-score', cfg),
          axios.get('/api/auth/timeline-history', cfg)
        ]);
        setWeekly(wRes.data);
        setMonthly(mRes.data);
        setDiscipline(dRes.data);
        setTimeline(tRes.data?.events || []);
      } catch {
        toast.error('Failed to load analytics.');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const filteredEvents = useMemo(() => {
    if (!dateRange.startDate && !dateRange.endDate) return timeline;
    return timeline.filter((ev) => {
      const d = new Date(ev.date);
      if (dateRange.startDate && d < dateRange.startDate) return false;
      if (dateRange.endDate) {
        const end = new Date(dateRange.endDate);
        end.setHours(23, 59, 59, 999);
        if (d > end) return false;
      }
      return true;
    });
  }, [timeline, dateRange]);

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ maxWidth: '1320px', margin: '0 auto', padding: '24px 20px 80px' }}
    >
      <PageHeader
        eyebrow="HISTORICAL TELEMETRY"
        title="Activity History & Analytics"
        subtitle="Server-computed weekly, monthly, and discipline metrics backed directly by MongoDB activity records."
        action={<Selvedge startDate={dateRange.startDate} endDate={dateRange.endDate} onChange={setDateRange} placeholder="Filter timeline" />}
      />

      {loading ? (
        <div style={{ color: '#94a3b8', padding: '40px 0' }}>Computing historical analytics...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '14px' }}>
            {[
              { label: 'TODAY DISCIPLINE', value: `${discipline?.todayScore ?? 0}/100`, color: '#f59e0b' },
              { label: '7-DAY DISCIPLINE', value: `${discipline?.weekScore ?? 0}/100`, color: '#38bdf8' },
              { label: '30-DAY DISCIPLINE', value: `${discipline?.monthScore ?? 0}/100`, color: '#10b981' },
              { label: 'DUNGEONS CLEARED (ALL)', value: monthly?.metrics?.dungeonsCleared ?? 0, color: '#a855f7' }
            ].map((stat) => (
              <RimeSurface
                key={stat.label}
                frostDensity={0.5}
                style={{
                  padding: '20px',
                  borderRadius: '16px',
                  background: 'rgba(14, 18, 26, 0.88)',
                  border: '1px solid rgba(255,255,255,0.09)'
                }}
              >
                <div style={{ fontSize: '0.68rem', color: '#94a3b8', letterSpacing: '0.1em' }}>{stat.label}</div>
                <div style={{ fontSize: '1.85rem', fontWeight: 700, color: stat.color, marginTop: '6px' }}>{stat.value}</div>
              </RimeSurface>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '18px' }}>
            <div style={{ padding: '22px', borderRadius: '18px', background: 'rgba(14, 18, 26, 0.88)', border: '1px solid rgba(255,255,255,0.09)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <BarChart3 size={17} style={{ color: '#38bdf8' }} />
                <h2 style={{ fontSize: '1.05rem', margin: 0 }}>7-Day Weekly Report</h2>
              </div>
              <p style={{ fontSize: '0.86rem', color: '#cbd5e1', lineHeight: 1.6 }}>{weekly?.summary}</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginTop: '14px' }}>
                <div>
                  <div style={{ fontSize: '0.68rem', color: '#64748b' }}>STUDY</div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>{weekly?.studyHours ?? '0.0'}h</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.68rem', color: '#64748b' }}>WORKOUTS</div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>{weekly?.workoutCount ?? 0}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.68rem', color: '#64748b' }}>MENTAL</div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>{weekly?.mentalCheckins ?? 0}</div>
                </div>
              </div>
            </div>

            <div style={{ padding: '22px', borderRadius: '18px', background: 'rgba(14, 18, 26, 0.88)', border: '1px solid rgba(255,255,255,0.09)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <TrendingUp size={17} style={{ color: '#10b981' }} />
                <h2 style={{ fontSize: '1.05rem', margin: 0 }}>30-Day Transformation</h2>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.86rem' }}>
                <div>
                  <div style={{ color: '#64748b', fontSize: '0.72rem' }}>CURRENT RANK & LEVEL</div>
                  <div style={{ fontWeight: 700, marginTop: '3px' }}>
                    {monthly?.current?.rank}-Rank • Lv.{monthly?.current?.level}
                  </div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: '0.72rem' }}>STUDY / WORKOUTS (30D)</div>
                  <div style={{ fontWeight: 700, marginTop: '3px' }}>
                    {monthly?.metrics?.totalStudyHours}h • {monthly?.metrics?.totalWorkouts} sessions
                  </div>
                </div>
              </div>
              <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '14px' }}>{discipline?.explanation}</p>
            </div>
          </div>

          <div style={{ padding: '22px', borderRadius: '18px', background: 'rgba(14, 18, 26, 0.88)', border: '1px solid rgba(255,255,255,0.09)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <Calendar size={17} style={{ color: '#f59e0b' }} />
              <h2 style={{ fontSize: '1.05rem', margin: 0 }}>Hunter Timeline ({filteredEvents.length})</h2>
            </div>
            {filteredEvents.length === 0 ? (
              <div style={{ color: '#64748b', fontSize: '0.85rem' }}>No timeline milestones in this date window.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {filteredEvents.map((ev, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '10px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.07)',
                      display: 'flex',
                      justifyContent: 'space-between'
                    }}
                  >
                    <span style={{ fontWeight: 600, fontSize: '0.86rem' }}>{ev.title}</span>
                    <span style={{ fontSize: '0.76rem', color: '#94a3b8' }}>
                      {new Date(ev.date).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default AnalyticsPage;
