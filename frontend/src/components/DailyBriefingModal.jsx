import React, { useEffect, useState } from 'react';
import axios from 'axios';

const DailyBriefingModal = ({ isOpen, onClose }) => {
    const [briefing, setBriefing] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isOpen) {
            fetchBriefing();
        }
    }, [isOpen]);

    const fetchBriefing = async () => {
        try {
            setLoading(true);
            const token = JSON.parse(localStorage.getItem('user'))?.token;
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const res = await axios.get('/api/auth/daily-briefing', config);
            setBriefing(res.data);
        } catch (error) {
            console.error('Daily briefing error:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            zIndex: 9999, padding: '1rem'
        }}>
            <div className="card animate-fade-in" style={{
                width: '100%', maxWidth: '550px', border: '1px solid rgba(255, 255, 255, 0.14)',
                background: 'rgba(14, 18, 26, 0.96)',
                boxShadow: '0 28px 70px rgba(0, 0, 0, 0.72)', padding: '2.25rem'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🌌</div>
                    <h2 className="gradient-text" style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)' }}>
                        SYSTEM DAILY BRIEFING
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        Daily hunter calibration and discipline status
                    </p>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--primary)' }}>
                        CALIBRATING HUNTER DATA...
                    </div>
                ) : briefing && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <div style={{ padding: '1rem', background: 'rgba(56, 189, 248, 0.08)', borderRadius: '8px', border: '1px solid rgba(56, 189, 248, 0.3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{briefing.username}</div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--primary)' }}>[{briefing.rank}-RANK] Level {briefing.level}</div>
                            </div>
                            <div style={{ textAlign: 'right', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                🔥 Streak: <strong style={{ color: '#fff' }}>{briefing.questStreak} Days</strong>
                            </div>
                        </div>

                        <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
                            <div style={{ fontWeight: 'bold', color: '#22c55e', marginBottom: '0.5rem' }}>🎯 NEXT RANK UNLOCK:</div>
                            <div style={{ fontSize: '0.9rem' }}>Target: <strong>{briefing.nextUnlock?.nextRank}</strong> (Level {briefing.nextUnlock?.targetLevel})</div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Remaining: {briefing.nextUnlock?.levelsRemaining} Levels</div>
                        </div>

                        {briefing.mainQuest && (
                            <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
                                <div style={{ fontWeight: 'bold', color: 'var(--primary)', marginBottom: '0.25rem' }}>Main Quest Objective:</div>
                                <div style={{ fontSize: '0.95rem' }}>{briefing.mainQuest.title}</div>
                            </div>
                        )}

                        <button className="btn btn-primary" onClick={onClose} style={{ width: '100%', marginTop: '1rem', padding: '0.85rem' }}>
                            ⚡ ACCEPT TODAY&apos;S MISSIONS
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DailyBriefingModal;
