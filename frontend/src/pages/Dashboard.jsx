import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  Clock,
  Compass,
  Flame,
  Layers,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Target,
  Zap
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';

import OnboardingModal from '../components/OnboardingModal';
import DailyBriefingModal from '../components/DailyBriefingModal';
import FocusModeModal from '../components/FocusModeModal';
import DisciplineScoreWidget from '../components/DisciplineScoreWidget';
import WeaknessRecoveryWidget from '../components/WeaknessRecoveryWidget';
import Fuse from '../components/scrolltide/Fuse';
import Drift from '../components/scrolltide/Drift';
import FocusBlinds from '../components/scrolltide/FocusBlinds';
import { triggerRPGEvent } from '../motion/motionConfig';

const HunterHeadquarters = lazy(() => import('../components/cinematic/HunterHeadquarters'));

const Dashboard = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [mainQuest, setMainQuest] = useState(null);
  const [bossData, setBossData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showBriefingModal, setShowBriefingModal] = useState(false);
  const [showFocusModal, setShowFocusModal] = useState(false);
  const [showStatModal, setShowStatModal] = useState(false);

  // Quayline 3D HQ controls
  const [selectedZoneId, setSelectedZoneId] = useState(null);
  const [shiftHour, setShiftHour] = useState(20.7);
  const [heatMode, setHeatMode] = useState(false);
  const [focusBlindsOn, setFocusBlindsOn] = useState(false);
  const [focusElapsed, setFocusElapsed] = useState(0);
  const [activeRightTab, setActiveRightTab] = useState('boss'); // 'boss' | 'mainquest'

  // Stat allocation state
  const [statAllocation, setStatAllocation] = useState({
    strength: 0,
    agility: 0,
    intelligence: 0,
    vitality: 0,
    perception: 0,
    luck: 0
  });

  const getAuthHeader = () => {
    const token = JSON.parse(localStorage.getItem('user'))?.token;
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const config = getAuthHeader();
      const [profileRes, mainQuestRes, bossRes] = await Promise.all([
        axios.get('/api/auth/profile', config),
        axios.get('/api/main-quest', config),
        axios.get('/api/boss', config)
      ]);
      setProfile(profileRes.data);
      setMainQuest(mainQuestRes.data);
      setBossData(bossRes.data);
      if (profileRes.data?.needsInitialSetup) {
        setShowOnboarding(true);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load System data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (!focusBlindsOn) {
      setFocusElapsed(0);
      return;
    }
    const id = setInterval(() => setFocusElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [focusBlindsOn]);

  const handleCompleteQuest = async (questId) => {
    try {
      const config = getAuthHeader();
      const res = await axios.post(`/api/auth/quests/${questId}/complete`, {}, config);
      toast.success(res.data.message);
      const prog = res.data?.progression;
      if (prog?.xpAwarded) {
        triggerRPGEvent({
          type: prog.leveledUp ? 'level_up' : 'quest_complete',
          title: prog.leveledUp ? `LEVEL UP — LV.${prog.newLevel}` : 'QUEST COMPLETED',
          subtitle: res.data.message,
          xp: prog.xpAwarded
        });
      }
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to complete quest');
    }
  };

  const handleQuickAction = async (type, minutes = 30) => {
    try {
      const config = getAuthHeader();
      const res = await axios.post('/api/auth/quick-activity', { type, minutes }, config);
      toast.success(res.data.message);
      const prog = res.data?.progression;
      if (prog?.xpAwarded) {
        triggerRPGEvent({
          type: prog.leveledUp ? 'level_up' : 'quest_complete',
          title: prog.leveledUp ? `LEVEL UP — LV.${prog.newLevel}` : 'DISCIPLINE RECORDED',
          subtitle: res.data.message,
          xp: prog.xpAwarded
        });
      }
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Activity logging failed');
    }
  };

  const handleToggleMilestone = async (index) => {
    try {
      const config = getAuthHeader();
      const res = await axios.put(`/api/main-quest/milestones/${index}`, {}, config);
      toast.success('Milestone updated!');
      setMainQuest(res.data.mainQuest);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update milestone');
    }
  };

  const handleAllocateStatsSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = getAuthHeader();
      const res = await axios.post('/api/auth/allocate-stats', statAllocation, config);
      toast.success(res.data.message);
      setShowStatModal(false);
      setStatAllocation({ strength: 0, agility: 0, intelligence: 0, vitality: 0, perception: 0, luck: 0 });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Stat allocation failed');
    }
  };

  const {
    username = 'Hunter',
    rank = 'E',
    level = 1,
    experience = 0,
    experienceToNextLevel = 100,
    activeTitle = 'Novice Hunter',
    jobClass = 'None',
    stats = {},
    hp = { current: 100, max: 100 },
    mp = { current: 50, max: 50 },
    fatigue = 0,
    dailyQuests = [],
    questStreak = 0
  } = profile || {};

  const availablePoints = stats.availablePoints || 0;
  const xpPercent = Math.min(100, Math.round((experience / Math.max(1, experienceToNextLevel)) * 100));
  const completedQuestsCount = dailyQuests.filter((q) => q.isCompleted).length;

  // 7 Interactive HQ Zones mapped to real application features & user progress
  const hqZones = useMemo(
    () => [
      {
        id: 'command',
        code: 'HQ-01',
        name: 'Command Center',
        position: [0, 0, 0],
        color: '#38bdf8',
        heatColor: availablePoints > 0 ? '#f59e0b' : '#38bdf8',
        height: 1.8 + Math.min(1.4, level * 0.08),
        metric: `Lv.${level} • ${rank}-Rank`,
        description: `Job: ${jobClass} | Unallocated Points: ${availablePoints}`,
        route: '/profile',
        actionLabel: 'Open Profile'
      },
      {
        id: 'training',
        code: 'TRN-02',
        name: 'Training Grounds',
        position: [-4.2, 0, 2.2],
        color: '#10b981',
        heatColor: '#10b981',
        height: 1.2 + Math.min(1.2, (stats.strength || 10) * 0.04),
        metric: `STR ${stats.strength || 10} • AGI ${stats.agility || 10}`,
        description: 'Physical conditioning, workouts & discipline tracking.',
        route: '/workouts',
        actionLabel: 'Open Workouts'
      },
      {
        id: 'study',
        code: 'STD-03',
        name: 'Knowledge Chamber',
        position: [4.2, 0, 2.2],
        color: '#60a5fa',
        heatColor: '#3b82f6',
        height: 1.3 + Math.min(1.2, (stats.intelligence || 10) * 0.04),
        metric: `INT ${stats.intelligence || 10}`,
        description: 'Deep study sessions & focus timer chamber.',
        route: '/study',
        actionLabel: 'Open Study'
      },
      {
        id: 'discipline',
        code: 'DSC-04',
        name: 'Discipline Chamber',
        position: [-4.2, 0, -2.5],
        color: '#f59e0b',
        heatColor: questStreak > 0 ? '#f59e0b' : '#ef4444',
        height: 1.2 + Math.min(1.2, questStreak * 0.12),
        metric: `${questStreak}d Streak`,
        description: 'Daily habits, mental check-ins & streak integrity.',
        route: '/habits',
        actionLabel: 'Open Habits'
      },
      {
        id: 'dungeons',
        code: 'GAT-05',
        name: 'Dungeon Gates',
        position: [0, 0, -4.6],
        color: '#ef4444',
        heatColor: bossData?.boss ? '#ef4444' : '#f97316',
        height: 2.1,
        metric: bossData?.boss ? `Boss: ${bossData.boss.name}` : 'Gates Active',
        description: 'Enter dimensional gates and raid active world bosses.',
        route: '/dungeons',
        actionLabel: 'Enter Gates'
      },
      {
        id: 'shadows',
        code: 'SHD-06',
        name: 'Shadow Army HQ',
        position: [4.2, 0, -2.5],
        color: '#a855f7',
        heatColor: '#a855f7',
        height: 1.6,
        metric: 'Shadow Extraction',
        description: 'Command extracted shadows and guild operations.',
        route: '/shadows',
        actionLabel: 'Shadow Army'
      },
      {
        id: 'achievements',
        code: 'ACH-07',
        name: 'Achievement Vault',
        position: [0, 0, 4.4],
        color: '#fbbf24',
        heatColor: '#fbbf24',
        height: 1.4,
        metric: activeTitle,
        description: 'Trophies, skill trees, and hunter inventory.',
        route: '/achievements',
        actionLabel: 'Achievements'
      }
    ],
    [level, rank, jobClass, availablePoints, stats, questStreak, bossData, activeTitle]
  );

  const selectedZone = useMemo(
    () => hqZones.find((z) => z.id === selectedZoneId) || null,
    [hqZones, selectedZoneId]
  );

  // Velocity chart derived from real stats & quest progress
  const velocityData = useMemo(
    () => [
      { label: 'STR', val: stats.strength || 10 },
      { label: 'AGI', val: stats.agility || 10 },
      { label: 'INT', val: stats.intelligence || 10 },
      { label: 'VIT', val: stats.vitality || 10 },
      { label: 'PER', val: stats.perception || 10 },
      { label: 'LCK', val: stats.luck || 10 },
      { label: 'XP%', val: xpPercent }
    ],
    [stats, xpPercent]
  );

  const formatClock = (hr) => {
    const h = Math.floor(hr);
    const m = Math.round((hr - h) * 60) % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <div style={{ fontSize: '1.15rem', color: '#38bdf8', letterSpacing: '0.12em' }}>
          INITIALIZING SYSTEM HQ...
        </div>
      </div>
    );
  }

  return (
    <div
      className={`quayline-loft ${focusBlindsOn ? 'focus-dusk-active' : ''}`}
      style={{
        minHeight: 'calc(100vh - 70px)',
        padding: '16px 14px 28px',
        background: focusBlindsOn
          ? 'radial-gradient(circle at 50% 25%, #11131a 0%, #050608 85%)'
          : 'radial-gradient(circle at 18% 20%, rgba(217, 119, 6, 0.09) 0%, transparent 45%), radial-gradient(circle at 82% 75%, rgba(56, 189, 248, 0.08) 0%, transparent 45%), #07090d',
        transition: 'background 0.6s ease'
      }}
    >
      <OnboardingModal isOpen={showOnboarding} onClose={() => setShowOnboarding(false)} onComplete={fetchData} />
      <DailyBriefingModal isOpen={showBriefingModal} onClose={() => setShowBriefingModal(false)} />
      <FocusModeModal isOpen={showFocusModal} onClose={() => setShowFocusModal(false)} onComplete={fetchData} />

      {/* FLOATING QUAYLINE OPERATIONS WINDOW */}
      <div
        style={{
          maxWidth: '1420px',
          margin: '0 auto',
          borderRadius: '16px',
          background: 'rgba(14, 17, 23, 0.92)',
          border: '1px solid rgba(255, 255, 255, 0.09)',
          boxShadow: '0 32px 90px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255,255,255,0.06)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* TOP HEADER BAR */}
        <header
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            padding: '10px 16px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.07)',
            background: 'rgba(10, 13, 18, 0.7)'
          }}
        >
          {/* Left: Brand & Active Zone */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontWeight: 700,
                fontSize: '0.92rem',
                letterSpacing: '0.04em',
                color: '#f8fafc'
              }}
            >
              <img
                src="/solo-navbar-logo.png"
                alt="System HQ"
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '7px',
                  objectFit: 'cover',
                  border: '1px solid rgba(192, 132, 252, 0.4)',
                  boxShadow: '0 0 10px rgba(168, 85, 247, 0.4)'
                }}
              />
              <span>SYSTEM HQ</span>
            </div>
            <span style={{ color: 'rgba(255,255,255,0.18)' }}>|</span>
            <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
              {selectedZone ? selectedZone.name : 'Hunter Operations Yard'} •{' '}
              <span style={{ color: '#e2e8f0' }}>{jobClass}</span>
            </div>
          </div>

          {/* Center: 4 Quayline KPI Readouts */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '18px' }}>
            <div>
              <div style={{ fontSize: '0.62rem', color: '#64748b', letterSpacing: '0.08em' }}>RANK / LVL</div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                {rank}-RANK <span style={{ color: '#38bdf8' }}>Lv.{level}</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.62rem', color: '#64748b', letterSpacing: '0.08em' }}>XP PROGRESS</div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                {xpPercent}% <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>({experience}/{experienceToNextLevel})</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.62rem', color: '#64748b', letterSpacing: '0.08em' }}>QUESTS</div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                {completedQuestsCount}/{dailyQuests.length} <span style={{ color: '#10b981' }}>• {questStreak}d</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.62rem', color: '#64748b', letterSpacing: '0.08em' }}>HP / MP / FATIGUE</div>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                <span style={{ color: '#10b981' }}>{hp?.current ?? 100}</span>/
                <span style={{ color: '#38bdf8' }}>{mp?.current ?? 50}</span> •{' '}
                <span style={{ color: fatigue > 70 ? '#ef4444' : '#f59e0b' }}>{fatigue}%</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.62rem', color: '#64748b', letterSpacing: '0.08em' }}>STAT PTS</div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: availablePoints > 0 ? '#f59e0b' : '#e2e8f0' }}>
                +{availablePoints}
              </div>
            </div>
          </div>

          {/* Right: Shift Clock Scrubber + Briefing + Profile */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 10px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)'
              }}
            >
              <Clock size={13} style={{ color: '#f59e0b' }} />
              <input
                type="range"
                aria-label="Scrub headquarters shift lighting"
                min="7"
                max="22"
                step="0.1"
                value={shiftHour}
                onChange={(e) => setShiftHour(parseFloat(e.target.value))}
                style={{ width: '78px', accentColor: '#f59e0b' }}
              />
              <span style={{ fontSize: '0.75rem', fontVariantNumeric: 'tabular-nums', color: '#cbd5e1' }}>
                {formatClock(shiftHour)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowBriefingModal(true)}
              style={{
                padding: '5px 10px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#e2e8f0',
                fontSize: '0.76rem',
                cursor: 'pointer'
              }}
            >
              Daily Briefing
            </button>

            <button
              type="button"
              onClick={() => navigate('/profile')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 10px',
                borderRadius: '999px',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#f8fafc',
                fontSize: '0.76rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              <span
                style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  background: '#10b981',
                  color: '#06120e',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.68rem',
                  fontWeight: 800
                }}
              >
                {username.charAt(0).toUpperCase()}
              </span>
              <span>{username}</span>
            </button>
          </div>
        </header>

        {/* BODY: LEFT RAIL + BENTO GRID */}
        <div style={{ display: 'flex', flex: 1 }}>
          {/* LEFT VERTICAL ICON RAIL */}
          <aside
            className="quayline-rail"
            style={{
              width: '48px',
              borderRight: '1px solid rgba(255,255,255,0.07)',
              background: 'rgba(10, 12, 17, 0.65)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '12px 0',
              gap: '10px',
              flexShrink: 0
            }}
          >
            {[
              { icon: Compass, label: 'Overview', action: () => setSelectedZoneId(null), active: !selectedZoneId },
              { icon: Target, label: 'Daily Quests', action: () => setSelectedZoneId('discipline'), active: selectedZoneId === 'discipline' },
              { icon: Swords, label: 'Dungeon Gates', action: () => setSelectedZoneId('dungeons'), active: selectedZoneId === 'dungeons' },
              { icon: Shield, label: 'Shadow Army', action: () => setSelectedZoneId('shadows'), active: selectedZoneId === 'shadows' },
              { icon: Layers, label: 'Study Chamber', action: () => setSelectedZoneId('study'), active: selectedZoneId === 'study' },
              { icon: Award, label: 'Achievements', action: () => setSelectedZoneId('achievements'), active: selectedZoneId === 'achievements' },
              { icon: Zap, label: 'Allocate Stats', action: () => setShowStatModal(true), active: showStatModal }
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  onClick={item.action}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    border: 'none',
                    background: item.active ? 'rgba(245, 158, 11, 0.16)' : 'transparent',
                    color: item.active ? '#fbbf24' : '#64748b',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <Icon size={16} />
                </button>
              );
            })}
          </aside>

          {/* MAIN QUAYLINE BENTO GRID */}
          <div className="quayline-grid" style={{ flex: 1, padding: '12px', display: 'grid', gap: '12px' }}>
            {/* 1. CENTRAL 3D YARD (HQ — LIVE MODEL) */}
            <section
              className="quayline-yard"
              style={{
                position: 'relative',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.08)',
                background: '#0a0d13',
                overflow: 'hidden',
                minHeight: '360px',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              {/* Yard Top Overlay Bar */}
              <div
                style={{
                  position: 'absolute',
                  top: '10px',
                  left: '12px',
                  right: '12px',
                  zIndex: 8,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  pointerEvents: 'none'
                }}
              >
                <div style={{ pointerEvents: 'auto' }}>
                  <div style={{ fontSize: '0.62rem', letterSpacing: '0.12em', color: '#94a3b8' }}>HQ — LIVE MODEL</div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#f8fafc' }}>
                    Hunter Sector • <span style={{ color: '#10b981' }}>Live {formatClock(shiftHour)}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '6px', pointerEvents: 'auto' }}>
                  <button
                    type="button"
                    onClick={() => setHeatMode((v) => !v)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '7px',
                      border: `1px solid ${heatMode ? '#f59e0b' : 'rgba(255,255,255,0.12)'}`,
                      background: heatMode ? 'rgba(245, 158, 11, 0.18)' : 'rgba(14, 17, 23, 0.85)',
                      color: heatMode ? '#fbbf24' : '#cbd5e1',
                      fontSize: '0.72rem',
                      cursor: 'pointer'
                    }}
                  >
                    Activity Heat
                  </button>
                  {selectedZone && (
                    <button
                      type="button"
                      onClick={() => setSelectedZoneId(null)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '4px 9px',
                        borderRadius: '7px',
                        border: '1px solid rgba(255,255,255,0.12)',
                        background: 'rgba(14, 17, 23, 0.85)',
                        color: '#cbd5e1',
                        fontSize: '0.72rem',
                        cursor: 'pointer'
                      }}
                    >
                      <RotateCcw size={12} /> Reset
                    </button>
                  )}
                </div>
              </div>

              {/* 3D Canvas */}
              <div style={{ flex: 1 }}>
                <Suspense
                  fallback={
                    <div style={{ height: '340px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                      Loading 3D Headquarters...
                    </div>
                  }
                >
                  <HunterHeadquarters
                    zones={hqZones}
                    selectedZoneId={selectedZoneId}
                    onSelectZone={setSelectedZoneId}
                    shiftHour={shiftHour}
                    heatMode={heatMode}
                    focusMode={focusBlindsOn}
                  />
                </Suspense>
              </div>

              {/* Floating Zone Callout Card (like Quayline Block C2) */}
              {selectedZone && (
                <div
                  style={{
                    position: 'absolute',
                    top: '52px',
                    right: '14px',
                    zIndex: 9,
                    width: '235px',
                    padding: '12px',
                    borderRadius: '10px',
                    background: 'rgba(13, 16, 22, 0.94)',
                    border: `1px solid ${selectedZone.color}66`,
                    boxShadow: '0 14px 32px rgba(0,0,0,0.6)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.65rem', color: selectedZone.color, fontWeight: 700 }}>
                      {selectedZone.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedZoneId(null)}
                      style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '0.75rem' }}
                    >
                      ✕
                    </button>
                  </div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 700, marginTop: '2px' }}>{selectedZone.name}</div>
                  <div style={{ fontSize: '0.76rem', color: '#fbbf24', marginTop: '3px' }}>{selectedZone.metric}</div>
                  <p style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: '6px', lineHeight: 1.4 }}>
                    {selectedZone.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate(selectedZone.route)}
                    style={{
                      marginTop: '10px',
                      width: '100%',
                      padding: '6px 10px',
                      borderRadius: '7px',
                      border: 'none',
                      background: selectedZone.color,
                      color: '#090b0f',
                      fontWeight: 700,
                      fontSize: '0.76rem',
                      cursor: 'pointer'
                    }}
                  >
                    {selectedZone.actionLabel} →
                  </button>
                </div>
              )}

              {/* Bottom Stat Telemetry Bar */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  padding: '8px 12px',
                  borderTop: '1px solid rgba(255,255,255,0.06)',
                  background: 'rgba(10, 13, 18, 0.85)'
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '0.72rem', fontVariantNumeric: 'tabular-nums' }}>
                  {[
                    ['STR', stats.strength || 10],
                    ['AGI', stats.agility || 10],
                    ['INT', stats.intelligence || 10],
                    ['VIT', stats.vitality || 10],
                    ['PER', stats.perception || 10],
                    ['LCK', stats.luck || 10]
                  ].map(([k, v]) => (
                    <span key={k} style={{ color: '#94a3b8' }}>
                      {k} <strong style={{ color: '#f1f5f9' }}>{v}</strong>
                    </span>
                  ))}
                </div>

                {availablePoints > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowStatModal(true)}
                    style={{
                      padding: '3px 10px',
                      borderRadius: '6px',
                      border: 'none',
                      background: '#f59e0b',
                      color: '#090b0f',
                      fontWeight: 700,
                      fontSize: '0.72rem',
                      cursor: 'pointer'
                    }}
                  >
                    Allocate +{availablePoints} Pts
                  </button>
                )}
              </div>
            </section>

            {/* 2. TOP-RIGHT: BOSS RAID & MAIN QUEST */}
            <section
              className="quayline-boss"
              style={{
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(17, 21, 28, 0.85)',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                opacity: focusBlindsOn ? 0.45 : 1,
                transition: 'opacity 0.5s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {[
                    ['boss', 'Boss Raid'],
                    ['mainquest', 'Main Quest']
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveRightTab(key)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        border: 'none',
                        background: activeRightTab === key ? 'rgba(255,255,255,0.1)' : 'transparent',
                        color: activeRightTab === key ? '#f8fafc' : '#64748b',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <span style={{ fontSize: '0.68rem', color: '#10b981' }}>● Live</span>
              </div>

              {activeRightTab === 'boss' ? (
                bossData?.boss ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ fontSize: '1rem', fontWeight: 700 }}>{bossData.boss.name}</div>
                    <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>{bossData.boss.title}</div>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '4px' }}>
                        <span style={{ color: '#94a3b8' }}>HP</span>
                        <span style={{ color: '#ef4444', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                          {bossData.boss.currentHp} / {bossData.boss.maxHp}
                        </span>
                      </div>
                      <div style={{ height: '7px', borderRadius: '999px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${Math.round((bossData.boss.currentHp / Math.max(1, bossData.boss.maxHp)) * 100)}%`,
                            height: '100%',
                            background: 'linear-gradient(90deg, #ef4444, #f97316)'
                          }}
                        />
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                      <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                        Your DMG: <strong style={{ color: '#f8fafc' }}>{bossData.userContribution?.totalDamage || 0}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate('/boss')}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '6px',
                          border: '1px solid rgba(239, 68, 68, 0.4)',
                          background: 'rgba(239, 68, 68, 0.14)',
                          color: '#fca5a5',
                          fontSize: '0.72rem',
                          cursor: 'pointer'
                        }}
                      >
                        Raid Console →
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>No active Boss Raid.</div>
                )
              ) : mainQuest ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700 }}>{mainQuest.title}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem' }}>
                    <span style={{ color: '#94a3b8' }}>Progress</span>
                    <span style={{ color: '#10b981', fontWeight: 700 }}>{mainQuest.progress}%</span>
                  </div>
                  <div style={{ maxHeight: '120px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    {mainQuest.milestones?.map((m, mIdx) => (
                      <label
                        key={mIdx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          fontSize: '0.76rem',
                          cursor: 'pointer',
                          color: m.completed ? '#64748b' : '#e2e8f0'
                        }}
                      >
                        <input type="checkbox" checked={m.completed} onChange={() => handleToggleMilestone(mIdx)} />
                        <span style={{ textDecoration: m.completed ? 'line-through' : 'none' }}>{m.title}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ) : (
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>No Main Quest configured.</div>
              )}
            </section>

            {/* 3. MIDDLE-RIGHT: FOCUS BLINDS ENVIRONMENTAL SWITCH */}
            <section
              className="quayline-focus"
              style={{
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(17, 21, 28, 0.85)',
                padding: '10px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <FocusBlinds
                enabled={focusBlindsOn}
                onToggle={(next) => setFocusBlindsOn(next)}
                heldNotifications={dailyQuests.filter((q) => !q.isCompleted).length}
                elapsedSeconds={focusElapsed}
                style={{ width: '100%', padding: '14px 10px' }}
              />
              <button
                type="button"
                onClick={() => setShowFocusModal(true)}
                style={{
                  marginTop: '6px',
                  width: '100%',
                  padding: '6px 10px',
                  borderRadius: '7px',
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: 'rgba(255,255,255,0.05)',
                  color: '#e2e8f0',
                  fontSize: '0.75rem',
                  cursor: 'pointer'
                }}
              >
                Launch Timed Focus Session →
              </button>
            </section>

            {/* 4. BOTTOM-LEFT: DAILY QUEST LANES (with Fuse on active quests) */}
            <section
              className="quayline-quests"
              style={{
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(17, 21, 28, 0.85)',
                padding: '14px',
                opacity: focusBlindsOn ? 0.5 : 1,
                transition: 'opacity 0.5s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '0.72rem', letterSpacing: '0.1em', color: '#94a3b8', fontWeight: 600 }}>
                  QUEST LANES • {dailyQuests.length} ACTIVE
                </span>
                <span style={{ fontSize: '0.72rem', color: '#f59e0b', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Flame size={12} /> {questStreak}d Streak
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
                {dailyQuests.length === 0 ? (
                  <div style={{ fontSize: '0.8rem', color: '#64748b', padding: '12px 0' }}>
                    No active daily quests.
                  </div>
                ) : (
                  dailyQuests.map((item, idx) => {
                    const quest = item.questId || item;
                    const isCompleted = item.isCompleted;
                    const cardInner = (
                      <div
                        style={{
                          padding: '9px 11px',
                          borderRadius: '8px',
                          background: isCompleted ? 'rgba(16, 185, 129, 0.08)' : 'rgba(255,255,255,0.03)',
                          border: `1px solid ${isCompleted ? 'rgba(16, 185, 129, 0.35)' : 'rgba(255,255,255,0.08)'}`,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '0.8rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {quest.title || 'Daily Quest'}
                          </div>
                          <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                            +{quest.rewards?.exp || 100} XP
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={isCompleted}
                          onClick={() => handleCompleteQuest(item._id)}
                          style={{
                            padding: '4px 10px',
                            borderRadius: '6px',
                            border: 'none',
                            background: isCompleted ? 'rgba(16, 185, 129, 0.2)' : '#10b981',
                            color: isCompleted ? '#6ee7b7' : '#05140e',
                            fontWeight: 700,
                            fontSize: '0.72rem',
                            cursor: isCompleted ? 'default' : 'pointer',
                            flexShrink: 0
                          }}
                        >
                          {isCompleted ? 'Done' : 'Complete'}
                        </button>
                      </div>
                    );

                    // Wrap first uncompleted quest in Fuse for real midnight countdown combustion
                    if (!isCompleted && idx === 0) {
                      const midnight = new Date();
                      midnight.setHours(23, 59, 59, 999);
                      return (
                        <Fuse key={item._id || idx} expiresAt={midnight.toISOString()} label="DAILY" showTimer={false}>
                          {cardInner}
                        </Fuse>
                      );
                    }
                    return <React.Fragment key={item._id || idx}>{cardInner}</React.Fragment>;
                  })
                )}
              </div>
            </section>

            {/* 5. BOTTOM-CENTER: STAT VELOCITY & QUICK ACTION STRIKES */}
            <section
              className="quayline-velocity"
              style={{
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(17, 21, 28, 0.85)',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                opacity: focusBlindsOn ? 0.5 : 1,
                transition: 'opacity 0.5s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.72rem', letterSpacing: '0.1em', color: '#94a3b8', fontWeight: 600 }}>
                  ATTRIBUTE PROFILE & QUICK STRIKES
                </span>
                <Activity size={14} style={{ color: '#f59e0b' }} />
              </div>

              <div style={{ width: '100%', height: '95px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={velocityData}>
                    <defs>
                      <linearGradient id="qlAmber" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="label" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: '#0f141c',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        fontSize: '12px'
                      }}
                    />
                    <Area type="monotone" dataKey="val" stroke="#f59e0b" strokeWidth={2} fill="url(#qlAmber)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginTop: '8px' }}>
                {[
                  ['Study', 'study', 30],
                  ['Workout', 'workout', 30],
                  ['Meditate', 'meditation', 15],
                  ['Habit', 'habit', undefined]
                ].map(([lbl, type, mins]) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleQuickAction(type, mins)}
                    style={{
                      padding: '6px 4px',
                      borderRadius: '7px',
                      border: '1px solid rgba(255,255,255,0.1)',
                      background: 'rgba(255,255,255,0.04)',
                      color: '#e2e8f0',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    + {lbl}
                  </button>
                ))}
              </div>
            </section>

            {/* 6. BOTTOM-RIGHT: DRIFT HUNTER STATUS & RECOVERY */}
            <section
              className="quayline-status"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                opacity: focusBlindsOn ? 0.55 : 1,
                transition: 'opacity 0.5s ease'
              }}
            >
              <Drift intensity={0.9}>
                <div style={{ padding: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.68rem', letterSpacing: '0.12em', color: '#94a3b8' }}>
                      HUNTER STATUS • TAP TO SHED SNOW
                    </span>
                    <Sparkles size={13} style={{ color: '#7dd3fc' }} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginTop: '6px' }}>
                    <span data-drift-ledge style={{ fontSize: '1.5rem', fontWeight: 800, display: 'inline-block' }}>
                      {rank}-RANK
                    </span>
                    <span style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>{activeTitle}</span>
                  </div>
                </div>
              </Drift>

              <div style={{ borderRadius: '12px', overflow: 'hidden' }}>
                <WeaknessRecoveryWidget onQuestComplete={fetchData} />
              </div>
            </section>
          </div>
        </div>

        {/* COLLAPSIBLE DISCIPLINE SCORE FOOTER */}
        <div style={{ padding: '0 12px 12px', opacity: focusBlindsOn ? 0.4 : 1, transition: 'opacity 0.5s ease' }}>
          <DisciplineScoreWidget />
        </div>
      </div>

      {/* STAT ALLOCATION MODAL */}
      {showStatModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.85)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 9999,
            padding: '1rem'
          }}
        >
          <div className="card" style={{ width: '100%', maxWidth: '450px', border: '1px solid #f59e0b' }}>
            <h2 style={{ fontSize: '1.35rem', marginBottom: '0.75rem', color: '#f8fafc' }}>
              STAT POINT ALLOCATION
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
              Available Points: <strong style={{ color: '#f59e0b' }}>{availablePoints}</strong>
            </p>
            <form onSubmit={handleAllocateStatsSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {['strength', 'agility', 'intelligence', 'vitality', 'perception', 'luck'].map((statName) => (
                <div key={statName} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>
                    {statName} ({stats[statName] || 10})
                  </span>
                  <input
                    type="number"
                    min="0"
                    max={availablePoints}
                    value={statAllocation[statName]}
                    onChange={(e) =>
                      setStatAllocation({
                        ...statAllocation,
                        [statName]: parseInt(e.target.value, 10) || 0
                      })
                    }
                    style={{
                      width: '72px',
                      padding: '0.4rem',
                      borderRadius: '6px',
                      border: '1px solid rgba(255,255,255,0.2)',
                      background: 'rgba(0,0,0,0.5)',
                      color: '#fff'
                    }}
                  />
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowStatModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Confirm Allocation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
