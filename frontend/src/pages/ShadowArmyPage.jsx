import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const ShadowArmyPage = () => {
    const [shadows, setShadows] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [newName, setNewName] = useState('');

    useEffect(() => {
        fetchShadows();
    }, []);

    const fetchShadows = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.get('/api/shadows', config);
            setShadows(data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleRename = async (shadowId) => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.patch(`/api/shadows/${shadowId}/name`, { name: newName }, config);
            toast.success('Shadow renamed!');
            setEditingId(null);
            setNewName('');
            fetchShadows();
        } catch (error) {
            toast.error('Failed to rename');
        }
    };

    const handleDismiss = async (shadowId, name) => {
        if (!window.confirm(`Are you sure you want to dismiss ${name}?`)) return;

        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.delete(`/api/shadows/${shadowId}`, config);
            toast.success('Shadow dismissed');
            fetchShadows();
        } catch (error) {
            toast.error('Failed to dismiss');
        }
    };

    const handleToggleSummon = async (shadowId) => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.patch(`/api/shadows/${shadowId}/summon`, {}, config);
            toast.success(data.message);
            fetchShadows();
        } catch (error) {
            toast.error('Failed to summon/unsummon');
        }
    };

    const getRankColor = (rank) => {
        const colors = {
            Soldier: '#9ca3af',
            Elite: '#10b981',
            Knight: '#3b82f6',
            Commander: '#a855f7',
            Marshal: '#f59e0b',
            'Grand Marshal': '#ef4444'
        };
        return colors[rank] || '#fff';
    };

    return (
        <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
            <h1 className="gradient-text">Shadow Army</h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
                Shadows extracted from defeated bosses. They serve you eternally.
            </p>

            {shadows.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
                    <h3 style={{ color: 'var(--text-muted)' }}>No Shadows Yet</h3>
                    <p style={{ color: 'var(--text-muted)' }}>Clear dungeons and extract shadows from bosses!</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                    {shadows.map(shadow => (
                        <div
                            key={shadow._id}
                            className="card"
                            style={{
                                border: `2px solid ${getRankColor(shadow.rank)}`,
                                background: shadow.isSummoned ? 'rgba(59, 130, 246, 0.1)' : 'rgba(0,0,0,0.3)'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                {editingId === shadow._id ? (
                                    <input
                                        type="text"
                                        value={newName}
                                        onChange={(e) => setNewName(e.target.value)}
                                        placeholder={shadow.name}
                                        style={{
                                            flex: 1,
                                            padding: '0.5rem',
                                            background: '#0f172a',
                                            color: 'white',
                                            border: '1px solid #334155',
                                            borderRadius: '4px',
                                            marginRight: '0.5rem'
                                        }}
                                    />
                                ) : (
                                    <h3 style={{ color: getRankColor(shadow.rank) }}>{shadow.name}</h3>
                                )}
                                {editingId === shadow._id ? (
                                    <button
                                        className="btn btn-primary"
                                        style={{ fontSize: '0.8rem' }}
                                        onClick={() => handleRename(shadow._id)}
                                    >
                                        Save
                                    </button>
                                ) : (
                                    <button
                                        className="btn btn-outline"
                                        style={{ fontSize: '0.8rem' }}
                                        onClick={() => {
                                            setEditingId(shadow._id);
                                            setNewName(shadow.name);
                                        }}
                                    >
                                        Rename
                                    </button>
                                )}
                            </div>

                            <div style={{ marginBottom: '1rem' }}>
                                <div style={{ fontSize: '0.9rem', marginBottom: '0.3rem' }}>
                                    Rank: <span style={{ color: getRankColor(shadow.rank), fontWeight: 'bold' }}>{shadow.rank}</span>
                                </div>
                                <div style={{ fontSize: '0.9rem', marginBottom: '0.3rem' }}>Level: {shadow.level}</div>
                                <div style={{ fontSize: '0.9rem', marginBottom: '0.3rem' }}>Type: {shadow.type}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    Original: {shadow.originalName}
                                </div>
                            </div>

                            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '0.5rem', borderRadius: '4px', marginBottom: '1rem' }}>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>Stats:</div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                    <span>Power: {shadow.stats?.power || 0}</span>
                                    <span>Defense: {shadow.stats?.defense || 0}</span>
                                    <span>Speed: {shadow.stats?.speed || 0}</span>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button
                                    className={shadow.isSummoned ? 'btn btn-outline' : 'btn btn-primary'}
                                    style={{ flex: 1 }}
                                    onClick={() => handleToggleSummon(shadow._id)}
                                >
                                    {shadow.isSummoned ? '📤 Return to Shadow' : '📥 Summon'}
                                </button>
                                <button
                                    className="btn btn-outline"
                                    style={{ background: '#ef4444' }}
                                    onClick={() => handleDismiss(shadow._id, shadow.name)}
                                >
                                    Dismiss
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ShadowArmyPage;
