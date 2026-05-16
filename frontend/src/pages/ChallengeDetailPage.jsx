import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const ChallengeDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [challenge, setChallenge] = useState(null);
    const [loading, setLoading] = useState(true);
    const [checkInNote, setCheckInNote] = useState('');

    useEffect(() => {
        fetchChallenge();
    }, [id]);

    const fetchChallenge = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };

            const { data } = await axios.get(`/api/challenges/${id}`, config);
            setChallenge(data);
            setLoading(false);
        } catch (error) {
            toast.error('Failed to load challenge');
            navigate('/challenges');
        }
    };

    const handleCheckIn = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };

            const { data } = await axios.post(`/api/challenges/${id}/check-in`, { note: checkInNote }, config);

            toast.success(data.message);
            setCheckInNote('');
            fetchChallenge();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Check-in failed');
        }
    };

    const handleAbandon = async () => {
        if (!window.confirm('Are you sure you want to abandon this challenge? This cannot be undone.')) {
            return;
        }

        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };

            await axios.post(`/api/challenges/${id}/abandon`, {}, config);

            toast.success('Challenge abandoned');
            navigate('/challenges');
        } catch (error) {
            toast.error('Failed to abandon challenge');
        }
    };

    const getCheckInStatus = (checkIn) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const checkInDate = new Date(checkIn.date);
        checkInDate.setHours(0, 0, 0, 0);

        if (checkIn.status === 'completed') return { emoji: '✅', color: '#10b981' };
        if (checkIn.status === 'missed') return { emoji: '❌', color: '#ef4444' };
        if (checkInDate.getTime() === today.getTime()) return { emoji: '🔵', color: 'var(--primary)' };
        if (checkInDate > today) return { emoji: '⏳', color: '#64748b' };
        return { emoji: '⚪', color: '#334155' };
    };

    const isTodayCheckIn = (checkIn) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const checkInDate = new Date(checkIn.date);
        checkInDate.setHours(0, 0, 0, 0);
        return checkInDate.getTime() === today.getTime();
    };

    const isTodayCompleted = () => {
        if (!challenge) return false;
        const todayCheckIn = challenge.checkIns.find(isTodayCheckIn);
        return todayCheckIn && todayCheckIn.status === 'completed';
    };

    if (loading) {
        return <div className="container" style={{ paddingTop: '2rem' }}><h2>Loading...</h2></div>;
    }

    if (!challenge) {
        return <div className="container" style={{ paddingTop: '2rem' }}><h2>Challenge not found</h2></div>;
    }

    return (
        <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
            {/* Header */}
            <div style={{ marginBottom: '2rem' }}>
                <button
                    onClick={() => navigate('/challenges')}
                    className="btn btn-outline"
                    style={{ marginBottom: '1rem' }}
                >
                    ← Back to Challenges
                </button>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <h1 className="gradient-text" style={{ marginBottom: '0.5rem' }}>{challenge.challengeName}</h1>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                            <span style={{
                                padding: '0.25rem 0.75rem',
                                background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                                borderRadius: '1rem',
                                fontSize: '0.875rem'
                            }}>
                                {challenge.duration}-Day Challenge
                            </span>
                            {challenge.strictMode && (
                                <span style={{
                                    padding: '0.25rem 0.75rem',
                                    background: '#ef4444',
                                    borderRadius: '1rem',
                                    fontSize: '0.875rem'
                                }}>
                                    STRICT MODE
                                </span>
                            )}
                            <span style={{
                                padding: '0.25rem 0.75rem',
                                background: challenge.status === 'active' ? '#10b981' : '#64748b',
                                borderRadius: '1rem',
                                fontSize: '0.875rem'
                            }}>
                                {challenge.status.toUpperCase()}
                            </span>
                        </div>
                    </div>
                </div>

                {challenge.description && (
                    <p style={{ marginTop: '1rem', color: '#94a3b8', fontSize: '1.1rem' }}>
                        {challenge.description}
                    </p>
                )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                {/* Progress */}
                <div className="card">
                    <h3 style={{ marginBottom: '1rem' }}>Progress</h3>
                    <div style={{ fontSize: '3rem', fontWeight: 'bold', textAlign: 'center', margin: '1rem 0' }}>
                        <span className="gradient-text">{challenge.progressPercentage}%</span>
                    </div>
                    <div style={{
                        width: '100%',
                        height: '12px',
                        background: '#1e293b',
                        borderRadius: '6px',
                        overflow: 'hidden',
                        marginBottom: '1rem'
                    }}>
                        <div style={{
                            width: `${challenge.progressPercentage}%`,
                            height: '100%',
                            background: 'linear-gradient(90deg, var(--primary), var(--secondary))'
                        }}></div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                            Day {challenge.currentDayNumber}/{challenge.totalDays}
                        </div>
                        <div style={{ color: '#64748b', marginTop: '0.5rem' }}>
                            {challenge.remainingDays} days remaining
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div className="card">
                    <h3 style={{ marginBottom: '1rem' }}>Statistics</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <div style={{ fontSize: '0.875rem', color: '#64748b' }}>Completed</div>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                                {challenge.completedDays}
                            </div>
                        </div>
                        <div>
                            <div style={{ fontSize: '0.875rem', color: '#64748b' }}>Missed</div>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ef4444' }}>
                                {challenge.missedDays}
                            </div>
                        </div>
                        <div>
                            <div style={{ fontSize: '0.875rem', color: '#64748b' }}>Current Streak</div>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
                                🔥 {challenge.currentStreak}
                            </div>
                        </div>
                        <div>
                            <div style={{ fontSize: '0.875rem', color: '#64748b' }}>Longest Streak</div>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
                                🏆 {challenge.longestStreak}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Check-in Section */}
            {challenge.status === 'active' && !isTodayCompleted() && (
                <div className="card" style={{ marginBottom: '2rem', background: 'linear-gradient(135deg, #1e40af20, #7c3aed20)' }}>
                    <h3 style={{ marginBottom: '1rem' }}>💪 Daily Check-In</h3>
                    <p style={{ marginBottom: '1rem', color: '#94a3b8' }}>
                        Complete your check-in for today to maintain your streak!
                    </p>
                    <textarea
                        value={checkInNote}
                        onChange={(e) => setCheckInNote(e.target.value)}
                        placeholder="Optional note (how did it go today?)"
                        rows="2"
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            background: '#0f172a',
                            border: '1px solid #334155',
                            borderRadius: '0.5rem',
                            color: 'white',
                            marginBottom: '1rem',
                            resize: 'vertical'
                        }}
                    />
                    <button
                        onClick={handleCheckIn}
                        className="btn btn-primary"
                        style={{ width: '100%', fontSize: '1.1rem', padding: '1rem' }}
                    >
                        ✓ Complete Today's Check-In
                    </button>
                </div>
            )}

            {isTodayCompleted() && challenge.status === 'active' && (
                <div className="card" style={{ marginBottom: '2rem', background: 'linear-gradient(135deg, #10b98120, #059669 20)' }}>
                    <h3 style={{ marginBottom: '1rem' }}>✅ Today's Check-In Complete!</h3>
                    <p style={{ color: '#10b981' }}>Great job! Come back tomorrow to continue your streak.</p>
                </div>
            )}

            {/* Calendar View */}
            <div className="card" style={{ marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1.5rem' }}>📅 Challenge Calendar</h3>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(50px, 1fr))',
                    gap: '0.5rem'
                }}>
                    {challenge.checkIns.map((checkIn, index) => {
                        const status = getCheckInStatus(checkIn);
                        const date = new Date(checkIn.date);

                        return (
                            <div
                                key={index}
                                style={{
                                    aspectRatio: '1',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: '#0f172a',
                                    borderRadius: '0.5rem',
                                    border: `2px solid ${status.color}`,
                                    fontSize: '1.5rem',
                                    position: 'relative'
                                }}
                                title={`Day ${index + 1} - ${checkIn.status}`}
                            >
                                <span>{status.emoji}</span>
                                <span style={{ fontSize: '0.625rem', marginTop: '0.25rem', color: '#64748b' }}>
                                    D{index + 1}
                                </span>
                            </div>
                        );
                    })}
                </div>
                <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.875rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '1.25rem' }}>✅</span> Completed
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '1.25rem' }}>❌</span> Missed
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '1.25rem' }}>🔵</span> Today
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '1.25rem' }}>⏳</span> Future
                    </div>
                </div>
            </div>

            {/* Linked Habits */}
            {challenge.linkedHabits && challenge.linkedHabits.length > 0 && (
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <h3 style={{ marginBottom: '1rem' }}>🔗 Linked Habits</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {challenge.linkedHabits.map((habit) => (
                            <div
                                key={habit._id}
                                style={{
                                    padding: '1rem',
                                    background: '#0f172a',
                                    borderRadius: '0.5rem',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}
                            >
                                <div>
                                    <div style={{ fontWeight: '500' }}>{habit.name}</div>
                                    <div style={{ fontSize: '0.875rem', color: '#64748b' }}>
                                        {habit.type} habit
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Streak</div>
                                    <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
                                        🔥 {habit.currentStreak}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Actions */}
            {challenge.status === 'active' && (
                <div className="card" style={{ background: '#0f172a' }}>
                    <h3 style={{ marginBottom: '1rem', color: '#ef4444' }}>⚠️ Danger Zone</h3>
                    <p style={{ marginBottom: '1rem', color: '#64748b' }}>
                        Abandoning this challenge will result in a discipline point penalty.
                    </p>
                    <button
                        onClick={handleAbandon}
                        className="btn"
                        style={{
                            background: 'transparent',
                            border: '1px solid #ef4444',
                            color: '#ef4444'
                        }}
                    >
                        Abandon Challenge
                    </button>
                </div>
            )}
        </div>
    );
};

export default ChallengeDetailPage;
