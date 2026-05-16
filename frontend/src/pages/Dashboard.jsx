import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import Loader from '../components/Loader';

// Simple StatRow Component
const StatRow = ({ label, value, icon }) => (
    <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0.75rem 0',
        borderBottom: '1px solid rgba(255,255,255,0.05)'
    }}>
        <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {icon && <span>{icon}</span>}
            {label}
        </span>
        <span style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--text-light)' }}>
            {value}
        </span>
    </div>
);

// Progress Bar Component
const ProgressBar = ({ label, current, max, color, icon }) => {
    const percentage = Math.min(100, Math.max(0, (current / max) * 100));
    return (
        <div style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontWeight: '600' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {icon && <span>{icon}</span>}
                    {label}
                </span>
                <span style={{ color: color }}>{current} / {max}</span>
            </div>
            <div className="progress-bar">
                <div className="progress-bar-fill" style={{ width: `${percentage}%`, background: color }}></div>
            </div>
        </div>
    );
};

const Dashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const storedUserString = localStorage.getItem('user');
                if (!storedUserString) {
                    navigate('/login');
                    return;
                }

                const storedUser = JSON.parse(storedUserString);
                if (!storedUser.token) {
                    navigate('/login');
                    return;
                }

                const config = {
                    headers: {
                        Authorization: `Bearer ${storedUser.token}`,
                    },
                };

                const { data } = await axios.get('/api/auth/profile', config);
                setUser(data);
            } catch (error) {
                console.error('Profile fetch error:', error);

                // If unauthorized, redirect to login
                if (error.response && error.response.status === 401) {
                    localStorage.removeItem('user');
                    navigate('/login');
                    toast.error('Session expired. Please login again.');
                } else {
                    toast.error(error.response?.data?.message || 'Failed to load profile');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [navigate]);

    if (loading) {
        return (
            <div className="container" style={{ paddingTop: '5rem', display: 'flex', justifyContent: 'center' }}>
                <Loader message="Loading System..." />
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="container animate-fade-in" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>STATUS</h1>
                    <p style={{ color: 'var(--text-muted)' }}>NAME: <strong style={{ color: 'white' }}>{user.username}</strong></p>
                    <p style={{ color: 'var(--text-muted)' }}>TITLE: <strong style={{ color: 'white' }}>{user.title}</strong></p>
                    <p style={{ color: 'var(--text-muted)' }}>RANK: <strong style={{ color: '#10b981' }}>{user.rank || 'Beginner'}</strong></p>
                </div>
                <div className="card" style={{ textAlign: 'center', padding: '1.5rem', background: 'var(--gradient-primary)' }}>
                    <div style={{ fontSize: '0.9rem', marginBottom: '0.25rem' }}>LEVEL</div>
                    <div style={{ fontSize: '3rem', fontWeight: 'bold', lineHeight: 1 }}>{user.level}</div>
                    <div className="badge" style={{ marginTop: '0.5rem', background: 'rgba(255,255,255,0.2)' }}>
                        {user.rank || 'Beginner'}
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                {/* Stats */}
                <div className="card">
                    <h3 style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>⚡ STATS</h3>
                    <StatRow label="Strength" value={user.stats.strength} icon="💪" />
                    <StatRow label="Agility" value={user.stats.agility} icon="⚡" />
                    <StatRow label="Perception" value={user.stats.perception} icon="👁️" />
                    <StatRow label="Vitality" value={user.stats.vitality} icon="❤️" />
                    <StatRow label="Intelligence" value={user.stats.intelligence} icon="🧠" />
                    <div style={{ marginTop: '1rem', padding: '0.5rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '4px', textAlign: 'center' }}>
                        Points Available: <strong>{user.stats.availablePoints}</strong>
                    </div>
                </div>

                {/* Condition */}
                <div className="card">
                    <h3 style={{ borderBottom: '2px solid var(--secondary)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>💚 CONDITION</h3>
                    <ProgressBar label="HP" current={user.hp.current} max={user.hp.max} color="#ef4444" icon="❤️" />
                    <ProgressBar label="MP" current={user.mp.current} max={user.mp.max} color="#3b82f6" icon="💙" />
                    <ProgressBar label="Fatigue" current={user.fatigue} max={100} color="#f59e0b" icon="😓" />
                </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: '3rem' }}>
                <button
                    onClick={() => {
                        localStorage.removeItem('user');
                        navigate('/login');
                    }}
                    className="btn btn-outline"
                >
                    Log Out
                </button>
            </div>
        </div>
    );
};

export default Dashboard;
