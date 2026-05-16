import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const ChallengePage = () => {
    const navigate = useNavigate();
    const [activeChallenges, setActiveChallenges] = useState([]);
    const [completedChallenges, setCompletedChallenges] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchChallenges();
    }, []);

    const fetchChallenges = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };

            const { data } = await axios.get('/api/challenges', config);

            setActiveChallenges(data.filter(c => c.status === 'active'));
            setCompletedChallenges(data.filter(c => c.status === 'completed'));
            setLoading(false);
        } catch (error) {
            console.error(error);
            toast.error('Failed to load challenges');
            setLoading(false);
        }
    };

    const handleCheckIn = async (challengeId) => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };

            const { data } = await axios.post(`/api/challenges/${challengeId}/check-in`, {}, config);

            toast.success(data.message);
            fetchChallenges(); // Refresh data
        } catch (error) {
            toast.error(error.response?.data?.message || 'Check-in failed');
        }
    };

    const getCategoryIcon = (category) => {
        const icons = {
            fitness: '💪',
            study: '📚',
            mental: '🧠',
            sleep: '😴',
            custom: '🎯'
        };
        return icons[category] || '🎯';
    };

    const getCurrentDayNumber = (startDate) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);

        const diffTime = today - start;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        return diffDays + 1;
    };

    if (loading) {
        return <div className="container" style={{ paddingTop: '2rem' }}><h2>Loading...</h2></div>;
    }

    return (
        <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 className="gradient-text">🎯 Discipline Challenges</h1>
                <button
                    className="btn btn-primary"
                    onClick={() => navigate('/challenges/create')}
                >
                    + Create Challenge
                </button>
            </div>

            {/* Active Challenges */}
            <section>
                <h2 style={{ marginBottom: '1.5rem' }}>Active Challenges</h2>
                {activeChallenges.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                        <p style={{ fontSize: '1.2rem', color: '#64748b' }}>No active challenges</p>
                        <p style={{ marginTop: '0.5rem' }}>Start a new challenge to build discipline!</p>
                        <button
                            className="btn btn-primary"
                            onClick={() => navigate('/challenges/create')}
                            style={{ marginTop: '1rem' }}
                        >
                            Create Your First Challenge
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                        {activeChallenges.map((challenge) => {
                            const currentDay = getCurrentDayNumber(challenge.startDate);
                            const progressPercent = Math.round((challenge.completedDays / challenge.totalDays) * 100);

                            return (
                                <div key={challenge._id} className="card" style={{ position: 'relative' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                                        <div>
                                            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                {getCategoryIcon(challenge.category)}
                                                {challenge.challengeName}
                                            </h3>
                                            <p style={{ color: '#64748b', margin: '0.25rem 0 0 0' }}>
                                                {challenge.duration}-Day Challenge
                                            </p>
                                        </div>
                                        {challenge.strictMode && (
                                            <span style={{
                                                background: '#ef4444',
                                                color: 'white',
                                                padding: '0.25rem 0.5rem',
                                                borderRadius: '0.25rem',
                                                fontSize: '0.75rem'
                                            }}>
                                                STRICT
                                            </span>
                                        )}
                                    </div>

                                    <div style={{ marginBottom: '1rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                            <span>Day {currentDay}/{challenge.totalDays}</span>
                                            <span className="gradient-text" style={{ fontWeight: 'bold' }}>{progressPercent}%</span>
                                        </div>
                                        <div style={{
                                            width: '100%',
                                            height: '8px',
                                            background: '#1e293b',
                                            borderRadius: '4px',
                                            overflow: 'hidden'
                                        }}>
                                            <div style={{
                                                width: `${progressPercent}%`,
                                                height: '100%',
                                                background: 'linear-gradient(90deg, var(--primary), var(--secondary))',
                                                transition: 'width 0.3s ease'
                                            }}></div>
                                        </div>
                                    </div>

                                    <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: '1fr 1fr 1fr',
                                        gap: '0.5rem',
                                        padding: '1rem',
                                        background: '#0f172a',
                                        borderRadius: '0.5rem',
                                        marginBottom: '1rem'
                                    }}>
                                        <div>
                                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Streak</div>
                                            <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                                                🔥 {challenge.currentStreak}
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Completed</div>
                                            <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
                                                {challenge.completedDays}
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Missed</div>
                                            <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: challenge.missedDays > 0 ? '#ef4444' : 'inherit' }}>
                                                {challenge.missedDays}
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button
                                            className="btn btn-primary"
                                            onClick={() => handleCheckIn(challenge._id)}
                                            style={{ flex: 1 }}
                                        >
                                            ✓ Check In Today
                                        </button>
                                        <button
                                            className="btn btn-outline"
                                            onClick={() => navigate(`/challenges/${challenge._id}`)}
                                        >
                                            View Details
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* Completed Challenges */}
            {completedChallenges.length > 0 && (
                <section style={{ marginTop: '3rem' }}>
                    <h2 style={{ marginBottom: '1.5rem' }}>🏆 Completed Challenges</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
                        {completedChallenges.map((challenge) => (
                            <div key={challenge._id} className="card" style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <span style={{ fontSize: '2rem' }}>🏆</span>
                                    <div>
                                        <h4 style={{ margin: 0 }}>{challenge.challengeName}</h4>
                                        <p style={{ margin: '0.25rem 0 0 0', color: '#10b981', fontSize: '0.875rem' }}>
                                            {challenge.duration}-Day Challenge Completed!
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
};

export default ChallengePage;
