import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { Flame, Shield, Swords } from 'lucide-react';
import PageHeader from '../components/design/PageHeader';
import RimeSurface from '../components/scrolltide/RimeSurface';
import FullstopButton from '../components/scrolltide/FullstopButton';
import { pageTransitionVariants, triggerRPGEvent } from '../motion/motionConfig';

const BossPage = () => {
  const [bossData, setBossData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [attacking, setAttacking] = useState('');

  const getAuthHeader = () => {
    const token = JSON.parse(localStorage.getItem('user'))?.token;
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  const fetchBossData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/boss', getAuthHeader());
      setBossData(res.data);
    } catch {
      toast.error('Failed to load Boss Battle.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBossData();
  }, []);

  const handleBossAttack = async (type, minutes = 30) => {
    setAttacking(type);
    try {
      const res = await axios.post('/api/auth/quick-activity', { type, minutes }, getAuthHeader());
      toast.success(res.data.message);
      if (res.data?.bossDamage?.bossDefeated) {
        triggerRPGEvent({
          type: 'boss_defeat',
          title: 'MONARCH DEFEATED!',
          subtitle: `${bossData?.boss?.name || 'World Boss'} vanquished!`,
          xp: res.data?.progression?.xpAwarded || 2500
        });
      } else if (res.data?.bossDamage?.damageDealt) {
        triggerRPGEvent({
          type: 'dungeon_clear',
          title: 'RAID STRIKE LANDED',
          subtitle: `Dealt ${res.data.bossDamage.damageDealt} DMG to ${bossData?.boss?.name || 'Boss'}`,
          xp: res.data?.progression?.xpAwarded || 0
        });
      }
      fetchBossData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Strike failed.');
    } finally {
      setAttacking('');
    }
  };

  const { boss, userContribution, topContributors = [] } = bossData || {};
  const hpPercent = boss ? Math.max(0, Math.round((boss.currentHp / Math.max(1, boss.maxHp)) * 100)) : 0;

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ maxWidth: '1320px', margin: '0 auto', padding: '24px 20px 80px' }}
    >
      <PageHeader
        eyebrow="HUNTER REALM • WORLD RAID"
        title="Community Boss Raid"
        subtitle="Every legitimate study session, workout, and quest strikes the active Monarch Boss."
      />

      {loading ? (
        <div style={{ color: '#94a3b8' }}>Entering Boss Raid...</div>
      ) : !boss ? (
        <div style={{ color: '#94a3b8' }}>No active Boss Raid right now.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <RimeSurface
            frostDensity={0.45}
            style={{
              padding: '26px',
              borderRadius: '20px',
              background: 'linear-gradient(155deg, rgba(34, 14, 18, 0.88) 0%, rgba(14, 17, 24, 0.94) 100%)',
              border: '1px solid rgba(239, 68, 68, 0.4)'
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '3px 10px', borderRadius: '999px', background: 'rgba(239,68,68,0.18)', color: '#fca5a5', fontSize: '0.7rem', fontWeight: 700 }}>
                  <Flame size={12} /> MONARCH RAID
                </div>
                <h2 style={{ fontSize: '2rem', margin: '10px 0 4px', color: '#f8fafc' }}>{boss.name}</h2>
                <p style={{ color: '#cbd5e1', fontSize: '0.88rem', margin: 0 }}>{boss.description || boss.title}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#ef4444', fontVariantNumeric: 'tabular-nums' }}>
                  {boss.currentHp} / {boss.maxHp} HP
                </div>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                  {hpPercent}% Remaining • Your DMG: <strong style={{ color: '#fbbf24' }}>{userContribution?.totalDamage || 0}</strong>
                </div>
              </div>
            </div>

            <div style={{ height: '14px', borderRadius: '999px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden', margin: '20px 0' }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${hpPercent}%` }}
                transition={{ duration: 0.7 }}
                style={{ height: '100%', background: 'linear-gradient(90deg, #ef4444, #f97316)' }}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <FullstopButton variant="crimson" loading={attacking === 'workout'} onClick={() => handleBossAttack('workout', 30)}>
                Physical Strike (30m Workout)
              </FullstopButton>
              <FullstopButton variant="amber" loading={attacking === 'study'} onClick={() => handleBossAttack('study', 30)}>
                Arcane Strike (30m Study)
              </FullstopButton>
              <FullstopButton variant="primary" loading={attacking === 'meditation'} onClick={() => handleBossAttack('meditation', 15)}>
                Focus Strike (15m Meditation)
              </FullstopButton>
            </div>
          </RimeSurface>

          {/* Top Contributors */}
          <div style={{ padding: '22px', borderRadius: '18px', background: 'rgba(14,18,26,0.9)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <Swords size={17} style={{ color: '#fbbf24' }} />
              <h3 style={{ fontSize: '1.05rem', margin: 0 }}>Top Raid Contributors</h3>
            </div>
            {topContributors.length === 0 ? (
              <div style={{ color: '#64748b', fontSize: '0.85rem' }}>No strikes recorded yet.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {topContributors.map((c, i) => (
                  <div
                    key={c._id || i}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.06)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ color: '#fbbf24', fontWeight: 700, width: '24px' }}>#{i + 1}</span>
                      <span style={{ fontWeight: 600 }}>{c.user?.username || 'Hunter'}</span>
                      <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{c.user?.rank}-Rank • Lv.{c.user?.level}</span>
                    </div>
                    <strong style={{ color: '#ef4444', fontVariantNumeric: 'tabular-nums' }}>{c.totalDamage} DMG</strong>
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

export default BossPage;
