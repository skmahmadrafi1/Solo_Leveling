import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { CheckCircle2, Lock, Zap } from 'lucide-react';
import PageHeader from '../components/design/PageHeader';
import GlassTabs from '../components/scrolltide/GlassTabs';
import RimeSurface from '../components/scrolltide/RimeSurface';
import FullstopButton from '../components/scrolltide/FullstopButton';
import { pageTransitionVariants, triggerRPGEvent } from '../motion/motionConfig';

const CATEGORIES = ['All', 'Discipline', 'Intelligence', 'Strength', 'Vitality', 'Perception'];

const SkillTreePage = () => {
  const [skills, setSkills] = useState([]);
  const [activeTab, setActiveTab] = useState('All');
  const [loading, setLoading] = useState(true);

  const getAuthHeader = () => {
    const token = JSON.parse(localStorage.getItem('user'))?.token;
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  const fetchSkills = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/skills', getAuthHeader());
      setSkills(Array.isArray(res.data) ? res.data : []);
    } catch {
      toast.error('Failed to load Skill Tree.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const handleUnlockSkill = async (skillId) => {
    try {
      const res = await axios.post('/api/skills/unlock', { skillId }, getAuthHeader());
      toast.success(res.data.message);
      triggerRPGEvent({
        type: 'quest_complete',
        title: 'SKILL UNLOCKED',
        subtitle: res.data.message
      });
      fetchSkills();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to unlock skill.');
    }
  };

  const filteredSkills = activeTab === 'All' ? skills : skills.filter((s) => s.category === activeTab);

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ maxWidth: '1320px', margin: '0 auto', padding: '24px 20px 80px' }}
    >
      <PageHeader
        eyebrow="HUNTER REALM • PASSIVES & ABILITIES"
        title="Hunter Skill Tree"
        subtitle="Unlock discipline abilities and passive multipliers as your hunter level and stats grow."
        action={
          <GlassTabs
            size="sm"
            items={CATEGORIES.map((c) => ({ id: c, label: c }))}
            activeId={activeTab}
            onChange={(item) => setActiveTab(item.id)}
            ariaLabel="Skill categories"
          />
        }
      />

      {loading ? (
        <div style={{ color: '#94a3b8' }}>Loading Skill Tree...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {filteredSkills.map((skill) => (
            <RimeSurface
              key={skill._id}
              frostDensity={skill.isUnlocked ? 0.45 : 0.75}
              style={{
                padding: '20px',
                borderRadius: '16px',
                background: 'rgba(14, 18, 26, 0.9)',
                border: skill.isUnlocked
                  ? '1px solid rgba(16, 185, 129, 0.5)'
                  : skill.isEligible
                  ? '1px solid rgba(56, 189, 248, 0.5)'
                  : '1px solid rgba(255, 255, 255, 0.08)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '14px'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontSize: '0.7rem', color: '#fbbf24', fontWeight: 700, textTransform: 'uppercase' }}>
                    {skill.category}
                  </span>
                  {skill.isUnlocked ? (
                    <CheckCircle2 size={16} style={{ color: '#10b981' }} />
                  ) : skill.isEligible ? (
                    <Zap size={16} style={{ color: '#38bdf8' }} />
                  ) : (
                    <Lock size={15} style={{ color: '#64748b' }} />
                  )}
                </div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#f8fafc' }}>{skill.name}</h3>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '6px', lineHeight: 1.5 }}>{skill.description}</p>
              </div>

              <div>
                <div style={{ fontSize: '0.75rem', color: '#cbd5e1', marginBottom: '10px' }}>
                  Required Level: <strong>Lv.{skill.requiredLevel || 1}</strong>
                </div>
                <FullstopButton
                  size="sm"
                  variant={skill.isUnlocked ? 'emerald' : skill.isEligible ? 'light' : 'ghost'}
                  disabled={skill.isUnlocked || !skill.isEligible}
                  onClick={() => handleUnlockSkill(skill._id)}
                  style={{ width: '100%' }}
                >
                  {skill.isUnlocked ? 'Unlocked' : skill.isEligible ? 'Unlock Skill' : 'Locked'}
                </FullstopButton>
              </div>
            </RimeSurface>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default SkillTreePage;
