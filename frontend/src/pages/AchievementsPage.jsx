import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import Loader from '../components/Loader';

const AchievementsPage = () => {
    const [achievements, setAchievements] = useState([]);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const storedUser = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${storedUser.token}` } };

            // Fetch user profile for rank
            const profileRes = await axios.get('/api/auth/profile', config);
            setUser(profileRes.data);

            // Fetch achievements
            const achievementsRes = await axios.get('/api/achievements', config);
            setAchievements(achievementsRes.data);
        } catch (error) {
            console.error(error);
            toast.error('Failed to load achievements');
        } finally {
            setLoading(false);
        }
    };

    const handleCheck = async () => {
        try {
            const storedUser = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${storedUser.token}` } };
            const { data } = await axios.post('/api/achievements/check', {}, config);
            toast.success(data.message);
            if (data.rankUpdate && data.rankUpdate.includes('upgraded')) {
                toast.success(`🎉 ${data.rankUpdate}`);
            }
            fetchData();
        } catch (error) {
            toast.error('Failed to check achievements');
        }
    };

    const getRarityColor = (rarity) => {
        const colors = {
            Common: '#9ca3af',
            Rare: '#3b82f6',
            Epic: '#a855f7',
            Legendary: '#f59e0b'
        };
        return colors[rarity] || '#fff';
    };

    const getModuleIcon = (module) => {
        const icons = {
            Study: '📚',
            Mental: '🧠',
            Habit: '✓',
            Challenge: '🎯',
            Fitness: '💪',
            General: '⭐'
        };
        return icons[module] || '⭐';
    };

    if (loading) {
        return (
            <div className="container" style={{ paddingTop: '5rem', display: 'flex', justifyContent: 'center' }}>
                <Loader message="Loading Achievements..." />
            </div>
        );
    }

    return (
        <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
            {/* Header with Rank */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 className="gradient-text">Achievements</h1>
                    {user && (
                        <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                            Current Rank: <strong style={{ color: '#10b981', fontSize: '1.2rem' }}>{user.rank || 'Beginner'}</strong>
                        </p>
                    )}
                </div>
                <button className="btn btn-primary" onClick={handleCheck}>Check Progress</button>
            </div>

            {achievements.length === 0 && (
                <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                    <p style={{ color: 'var(--text-muted)' }}>No achievements available yet</p>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
                {achievements.map(ach => (
                    <div
                        key={ach._id}
                        className="card"
                        style={{
                            border: `2px solid ${getRarityColor(ach.rarity)}`,
                            opacity: ach.unlocked ? 1 : 0.6,
                            filter: ach.unlocked ? 'none' : 'grayscale(60%)',
                            position: 'relative'
                        }}
                    >
                        {/* Module Badge */}
                        <div style={{
                            position: 'absolute',
                            top: '1rem',
                            right: '1rem',
                            background: 'rgba(255,255,255,0.1)',
                            padding: '0.25rem 0.75rem',
                            borderRadius: '12px',
                            fontSize: '0.8rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.25rem'
                        }}>
                            <span>{getModuleIcon(ach.module)}</span>
                            <span>{ach.module || 'General'}</span>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingRight: '5rem' }}>
                            <h3 style={{ color: getRarityColor(ach.rarity), margin: 0 }}>{ach.name}</h3>
                            {ach.unlocked && <span style={{ fontSize: '1.5rem' }}>✅</span>}
                        </div>

                        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                            {ach.description}
                        </p>

                        {/* Unlocked Date */}
                        {ach.unlocked && ach.unlockedAt && (
                            <div style={{
                                background: 'rgba(16, 185, 129, 0.1)',
                                padding: '0.5rem',
                                borderRadius: '4px',
                                marginBottom: '1rem',
                                fontSize: '0.85rem',
                                color: '#10b981'
                            }}>
                                🎉 Unlocked: {new Date(ach.unlockedAt).toLocaleDateString()}
                            </div>
                        )}

                        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '0.5rem', borderRadius: '4px', marginBottom: '1rem' }}>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Condition:</div>
                            <div style={{ fontSize: '0.9rem' }}>
                                {ach.condition.type.replace(/_/g, ' ').toUpperCase()}: {ach.condition.target}
                            </div>
                        </div>

                        {ach.rewards && (ach.rewards.title || ach.rewards.statPoints > 0) && (
                            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '0.5rem', borderRadius: '4px' }}>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Rewards:</div>
                                {ach.rewards.title && <div style={{ fontSize: '0.9rem' }}>Title: {ach.rewards.title}</div>}
                                {ach.rewards.statPoints > 0 && <div style={{ fontSize: '0.9rem' }}>+{ach.rewards.statPoints} Stat Points</div>}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AchievementsPage;
