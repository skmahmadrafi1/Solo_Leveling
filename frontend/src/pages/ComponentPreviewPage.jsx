import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Compass, Shield, Swords, Zap } from 'lucide-react';
import GlassTabs from '../components/scrolltide/GlassTabs';
import RimeSurface from '../components/scrolltide/RimeSurface';
import FullstopButton from '../components/scrolltide/FullstopButton';
import ServiceBento from '../components/scrolltide/ServiceBento';
import Fuse from '../components/scrolltide/Fuse';
import Drift from '../components/scrolltide/Drift';
import Selvedge from '../components/scrolltide/Selvedge';
import FocusBlinds from '../components/scrolltide/FocusBlinds';
import CinematicEntrance from '../components/cinematic/CinematicEntrance';

const TempraMoodScene = lazy(() => import('../components/cinematic/TempraMoodScene'));

const ComponentPreviewPage = () => {
  const [activeTab, setActiveTab] = useState('command');
  const [fuseKey, setFuseKey] = useState(0);
  const [fuseProgress, setFuseProgress] = useState(0.32);
  const [range, setRange] = useState({ startDate: new Date(2026, 10, 18), endDate: new Date(2026, 10, 27) });
  const [focusEnabled, setFocusEnabled] = useState(false);
  const [elapsed, setElapsed] = useState(1);
  const [mood, setMood] = useState(7);
  const [replayHouse, setReplayHouse] = useState(false);

  useEffect(() => {
    if (!focusEnabled) return;
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [focusEnabled]);

  return (
    <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '28px 20px 80px', color: '#f8fafc' }}>
      {replayHouse && <CinematicEntrance forcePlay onComplete={() => setReplayHouse(false)} />}

      <div style={{ marginBottom: '26px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ fontSize: '0.72rem', letterSpacing: '0.16em', color: '#f59e0b', fontWeight: 700 }}>
            DEV-ONLY COMPONENT LABORATORY
          </div>
          <h1 style={{ fontSize: '2rem', margin: '4px 0 0' }}>Scrolltide 14-Reference Showcase</h1>
        </div>
        <FullstopButton variant="amber" size="sm" onClick={() => setReplayHouse(true)}>
          Replay House Entrance
        </FullstopButton>
      </div>

      {/* GlassTabs & Fullstop */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px', marginBottom: '20px' }}>
        <section style={{ padding: '20px', borderRadius: '16px', background: 'rgba(14,18,26,0.9)', border: '1px solid rgba(255,255,255,0.09)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#38bdf8', marginBottom: '12px' }}>
            01 / GLASS TABS (#c-glass-tabs)
          </div>
          <GlassTabs
            items={[
              { id: 'command', label: 'Command' },
              { id: 'quests', label: 'Quests' },
              { id: 'growth', label: 'Growth' },
              { id: 'realm', label: 'Realm' }
            ]}
            activeId={activeTab}
            onChange={(i) => setActiveTab(i.id)}
          />
        </section>

        <section style={{ padding: '20px', borderRadius: '16px', background: 'rgba(14,18,26,0.9)', border: '1px solid rgba(255,255,255,0.09)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#f59e0b', marginBottom: '12px' }}>
            02 / FULLSTOP BUTTONS (#c-fullstop)
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <FullstopButton variant="primary">Primary Action</FullstopButton>
            <FullstopButton variant="light">Light Action</FullstopButton>
            <FullstopButton variant="amber">Amber</FullstopButton>
            <FullstopButton variant="emerald" success>Confirmed</FullstopButton>
            <FullstopButton variant="crimson" loading>Loading</FullstopButton>
          </div>
        </section>
      </div>

      {/* Rime & Tempra */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px', marginBottom: '20px' }}>
        <RimeSurface
          frostDensity={1}
          style={{
            padding: '24px',
            borderRadius: '16px',
            background: 'rgba(14,18,26,0.9)',
            border: '1px solid rgba(255,255,255,0.12)',
            minHeight: '260px'
          }}
        >
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#7dd3fc', marginBottom: '8px' }}>
            03 / RIME FROST (#c-rime) — Move pointer across surface
          </div>
          <h3 style={{ margin: '10px 0 6px', fontSize: '1.4rem' }}>Crystalline Frost Dendrites</h3>
          <p style={{ fontSize: '0.86rem', color: '#94a3b8', maxWidth: '340px' }}>
            Warm pointer movement melts a clear glass opening through the frost that gradually refreezes, stems first, once you move away.
          </p>
        </RimeSurface>

        <section style={{ padding: '20px', borderRadius: '16px', background: 'rgba(14,18,26,0.9)', border: '1px solid rgba(255,255,255,0.09)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fbbf24', marginBottom: '10px' }}>
            04 / TEMPRA MOOD (#u-tempra)
          </div>
          <Suspense fallback={<div style={{ height: '240px' }} />}>
            <TempraMoodScene mood={mood} />
          </Suspense>
          <input
            type="range"
            min="1"
            max="10"
            value={mood}
            onChange={(e) => setMood(Number(e.target.value))}
            style={{ width: '100%', marginTop: '10px', accentColor: '#fbbf24' }}
          />
        </section>
      </div>

      {/* Fuse, Drift, Selvedge, Focus Blinds */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <section style={{ padding: '20px', borderRadius: '16px', background: 'rgba(14,18,26,0.9)', border: '1px solid rgba(255,255,255,0.09)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fb923c' }}>05 / FUSE (#c-fuse)</span>
            <button type="button" onClick={() => { setFuseKey((k) => k + 1); setFuseProgress(0); }} style={{ fontSize: '0.72rem', background: 'none', border: '1px solid rgba(255,255,255,0.16)', color: '#fff', borderRadius: '6px', padding: '2px 8px', cursor: 'pointer' }}>
              Reset
            </button>
          </div>
          <Fuse key={fuseKey} durationSeconds={18} progress={fuseProgress} label="EXPIRING">
            <div style={{ padding: '16px', borderRadius: '12px', background: '#181e29', border: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ fontWeight: 600 }}>Timed Survival Quest</div>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>Jagged combustion edge with ash & embers.</div>
            </div>
          </Fuse>
          <input type="range" min="0" max="0.95" step="0.01" value={fuseProgress} onChange={(e) => setFuseProgress(parseFloat(e.target.value))} style={{ width: '100%', marginTop: '12px' }} />
        </section>

        <section style={{ padding: '20px', borderRadius: '16px', background: 'rgba(14,18,26,0.9)', border: '1px solid rgba(255,255,255,0.09)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#7dd3fc', marginBottom: '10px' }}>06 / DRIFT (#c-drift)</div>
          <Drift intensity={1.1}>
            <div style={{ padding: '18px' }}>
              <div data-drift-ledge style={{ fontSize: '1.6rem', fontWeight: 800, display: 'inline-block' }}>S-RANK</div>
              <p style={{ fontSize: '0.8rem', color: '#cbd5e1', marginTop: '8px' }}>Click anywhere on card to shed clumps.</p>
            </div>
          </Drift>
        </section>

        <section style={{ padding: '20px', borderRadius: '16px', background: 'rgba(14,18,26,0.9)', border: '1px solid rgba(255,255,255,0.09)', minHeight: '360px' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#e2e8f0', marginBottom: '10px' }}>07 / SELVEDGE (#c-selvedge)</div>
          <Selvedge startDate={range.startDate} endDate={range.endDate} onChange={setRange} />
        </section>

        <section style={{ padding: '20px', borderRadius: '16px', background: 'rgba(14,18,26,0.9)', border: '1px solid rgba(255,255,255,0.09)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fcd34d', marginBottom: '10px' }}>08 / FOCUS BLINDS (#c-focus-blinds)</div>
          <FocusBlinds enabled={focusEnabled} onToggle={setFocusEnabled} heldNotifications={6} elapsedSeconds={elapsed} />
        </section>
      </div>

      {/* Service Bento */}
      <ServiceBento
        title="09 / Service Bento (#s-service-bento)"
        subtitle="Asymmetric five-card dark bento architecture."
        items={[
          { id: '1', title: 'Command HQ', description: 'Live 3D operations console.', icon: Compass },
          { id: '2', title: 'Quest Contracts', description: 'Daily directives and discipline streaks.', icon: Zap },
          { id: '3', title: 'Guild Alliances', description: 'Shared raids and accountability.', icon: Shield },
          { id: '4', title: 'Dungeon Raids', description: 'Dimensional gates and world bosses.', icon: Swords },
          { id: '5', title: 'Telemetry', description: 'Server-verified historical analytics.', icon: Compass }
        ]}
      />
    </div>
  );
};

export default ComponentPreviewPage;
