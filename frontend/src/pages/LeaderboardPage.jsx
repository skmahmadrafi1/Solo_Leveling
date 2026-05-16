import React, { useState, useEffect } from 'react';
import axios from 'axios';
import HunterDetailsModal from '../components/HunterDetailsModal';

const LeaderboardPage = () => {
    const [activeTab, setActiveTab] = useState('level');
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedHunter, setSelectedHunter] = useState(null);
    const [loadingHunter, setLoadingHunter] = useState(false);

    useEffect(() => {
        fetchLeaderboard(activeTab);
    }, [activeTab]);

    const fetchLeaderboard = async (type) => {
        setLoading(true);
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.get(`/api/leaderboard/${type}`, config);
            setLeaderboard(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchHunterDetails = async (userId) => {
        setLoadingHunter(true);
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.get(`/api/leaderboard/hunter/${userId}`, config);
            setSelectedHunter(data);
        } catch (error) {
            console.error('Failed to fetch hunter details:', error);
        } finally {
            setLoadingHunter(false);
        }
    };

    const handleHunterClick = (userId) => {
        fetchHunterDetails(userId);
    };

    const getRankColor = (rank) => {
        const colors = {
            E: '#9ca3af',
            D: '#10b981',
            C: '#3b82f6',
            B: '#a855f7',
            A: '#f59e0b',
            S: '#ef4444'
        };
        return colors[rank] || '#fff';
    };

    const getMedalIcon = (position) => {
        if (position === 0) return '🥇';
        if (position === 1) return '🥈';
        if (position === 2) return '🥉';
        return null;
    };

    return (
        <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
            <div className="animate-fade-in">
                <h1 className="gradient-text" style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>Leaderboards</h1>
                <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '1.1rem' }}>
                    Top 100 Hunters • Click to view details
                </p>

                {/* Tab Switcher */}
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
                    <button
                        className={activeTab === 'level' ? 'btn btn-primary' : 'btn btn-outline'}
                        onClick={() => setActiveTab('level')}
                    >
                        🏆 By Level
                    </button>
                    <button
                        className={activeTab === 'study' ? 'btn btn-primary' : 'btn btn-outline'}
                        onClick={() => setActiveTab('study')}
                    >
                        📚 By Study Hours
                    </button>
                    <button
                        className={activeTab === 'dungeons' ? 'btn btn-primary' : 'btn btn-outline'}
                        onClick={() => setActiveTab('dungeons')}
                    >
                        ⚔️ By Gates Cleared
                    </button>
                </div>

                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '4rem' }}>
                        <div className="spinner"></div>
                    </div>
                ) : (
                    <div className="card">
                        {activeTab === 'level' && (
                            <div>
                                {leaderboard.map((player, idx) => (
                                    <div
                                        key={idx}
                                        onClick={() => handleHunterClick(player._id)}
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            padding: '1.25rem',
                                            borderBottom: idx < leaderboard.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                                            background: idx < 3
                                                ? `linear-gradient(90deg, ${getRankColor(player.rank)}10 0%, transparent 100%)`
                                                : 'transparent',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s ease',
                                            borderRadius: '8px',
                                            margin: '0.25rem 0'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.background = `linear-gradient(90deg, ${getRankColor(player.rank)}20 0%, rgba(139, 92, 246, 0.1) 100%)`;
                                            e.currentTarget.style.transform = 'translateX(8px)';
                                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(139, 92, 246, 0.2)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.background = idx < 3
                                                ? `linear-gradient(90deg, ${getRankColor(player.rank)}10 0%, transparent 100%)`
                                                : 'transparent';
                                            e.currentTarget.style.transform = 'translateX(0)';
                                            e.currentTarget.style.boxShadow = 'none';
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                            <span style={{
                                                fontSize: '1.5rem',
                                                fontWeight: 'bold',
                                                fontFamily: 'var(--font-heading)',
                                                minWidth: '60px',
                                                color: idx < 3 ? getRankColor(player.rank) : 'var(--text-muted)'
                                            }}>
                                                {getMedalIcon(idx) ? `${getMedalIcon(idx)} #${idx + 1}` : `#${idx + 1}`}
                                            </span>
                                            <div>
                                                <div style={{ fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '0.25rem' }}>
                                                    {player.username}
                                                </div>
                                                <div style={{
                                                    fontSize: '0.9rem',
                                                    color: getRankColor(player.rank),
                                                    fontWeight: '600'
                                                }}>
                                                    {player.rank}-Rank Hunter
                                                </div>
                                            </div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{
                                                fontSize: '2rem',
                                                fontWeight: 'bold',
                                                fontFamily: 'var(--font-heading)',
                                                background: 'var(--gradient-primary)',
                                                WebkitBackgroundClip: 'text',
                                                WebkitTextFillColor: 'transparent'
                                            }}>
                                                {player.level}
                                            </div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                                {Math.floor(player.experience)} XP
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {activeTab === 'study' && (
                            <div>
                                {leaderboard.map((entry, idx) => (
                                    <div
                                        key={idx}
                                        onClick={() => handleHunterClick(entry.user._id)}
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            padding: '1.25rem',
                                            borderBottom: idx < leaderboard.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                                            background: idx < 3 ? 'rgba(59,130,246,0.1)' : 'transparent',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s ease',
                                            borderRadius: '8px',
                                            margin: '0.25rem 0'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.background = 'rgba(6, 182, 212, 0.15)';
                                            e.currentTarget.style.transform = 'translateX(8px)';
                                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(6, 182, 212, 0.2)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.background = idx < 3 ? 'rgba(59,130,246,0.1)' : 'transparent';
                                            e.currentTarget.style.transform = 'translateX(0)';
                                            e.currentTarget.style.boxShadow = 'none';
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                            <span style={{
                                                fontSize: '1.5rem',
                                                fontWeight: 'bold',
                                                fontFamily: 'var(--font-heading)',
                                                minWidth: '60px',
                                                color: idx < 3 ? 'var(--secondary)' : 'var(--text-muted)'
                                            }}>
                                                {getMedalIcon(idx) ? `${getMedalIcon(idx)} #${idx + 1}` : `#${idx + 1}`}
                                            </span>
                                            <div>
                                                <div style={{ fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '0.25rem' }}>
                                                    {entry.user.username}
                                                </div>
                                                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                                    Level {entry.user.level}
                                                </div>
                                            </div>
                                        </div>
                                        <div style={{
                                            fontSize: '2rem',
                                            fontWeight: 'bold',
                                            fontFamily: 'var(--font-heading)',
                                            color: 'var(--secondary)'
                                        }}>
                                            {entry.totalHours}h
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {activeTab === 'dungeons' && (
                            <div>
                                {leaderboard.map((entry, idx) => (
                                    <div
                                        key={idx}
                                        onClick={() => handleHunterClick(entry.user._id)}
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            padding: '1.25rem',
                                            borderBottom: idx < leaderboard.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                                            background: idx < 3 ? 'rgba(239,68,68,0.1)' : 'transparent',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s ease',
                                            borderRadius: '8px',
                                            margin: '0.25rem 0'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.background = 'rgba(239,68,68,0.15)';
                                            e.currentTarget.style.transform = 'translateX(8px)';
                                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(239,68,68,0.2)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.background = idx < 3 ? 'rgba(239,68,68,0.1)' : 'transparent';
                                            e.currentTarget.style.transform = 'translateX(0)';
                                            e.currentTarget.style.boxShadow = 'none';
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                            <span style={{
                                                fontSize: '1.5rem',
                                                fontWeight: 'bold',
                                                fontFamily: 'var(--font-heading)',
                                                minWidth: '60px',
                                                color: idx < 3 ? '#ef4444' : 'var(--text-muted)'
                                            }}>
                                                {getMedalIcon(idx) ? `${getMedalIcon(idx)} #${idx + 1}` : `#${idx + 1}`}
                                            </span>
                                            <div>
                                                <div style={{ fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '0.25rem' }}>
                                                    {entry.user.username}
                                                </div>
                                                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                                    Level {entry.user.level}
                                                </div>
                                            </div>
                                        </div>
                                        <div style={{
                                            fontSize: '2rem',
                                            fontWeight: 'bold',
                                            fontFamily: 'var(--font-heading)',
                                            color: '#ef4444'
                                        }}>
                                            {entry.dungeonsCleared} ⚔️
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {leaderboard.length === 0 && (
                            <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
                                <div style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.3 }}>📊</div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
                                    No data available yet.
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Hunter Details Modal */}
            {selectedHunter && (
                <HunterDetailsModal
                    hunter={selectedHunter}
                    onClose={() => setSelectedHunter(null)}
                />
            )}

            {/* Loading overlay for hunter details */}
            {loadingHunter && (
                <div className="modal-overlay">
                    <div className="spinner"></div>
                </div>
            )}
        </div>
    );
};

export default LeaderboardPage;
