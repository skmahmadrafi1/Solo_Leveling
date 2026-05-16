import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const MentalPage = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [log, setLog] = useState({
        mood: 5,
        stressLevel: 5,
        energyLevel: 5,
        motivationLevel: 5,
        anxietyLevel: 5,
        confidenceScore: 5,
        journalEntry: '',
        gratitude: ''
    });

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.get('/api/mental', config);
            setLogs(data);
            setLoading(false);
        } catch (error) {
            console.error('Failed to fetch logs:', error);
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setLog({ ...log, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };

            await axios.post('/api/mental', log, config);

            toast.success('Mental state recorded.');
            setLog({
                mood: 5, stressLevel: 5, energyLevel: 5, motivationLevel: 5,
                anxietyLevel: 5, confidenceScore: 5, journalEntry: '', gratitude: ''
            });
            fetchLogs(); // Refresh logs
        } catch (error) {
            console.error(error);
            toast.error('Failed to log mental state');
        }
    };

    const handleDelete = async (logId) => {
        if (!window.confirm('Are you sure you want to delete this mental health log?')) {
            return;
        }

        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };

            await axios.delete(`/api/mental/${logId}`, config);

            toast.success('Log deleted');

            // Update UI immediately
            setLogs(logs.filter(l => l._id !== logId));
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete log');
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getMoodEmoji = (mood) => {
        if (mood <= 3) return '😢';
        if (mood <= 5) return '😐';
        if (mood <= 7) return '🙂';
        return '😊';
    };

    const renderSlider = (label, name, color) => (
        <div style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <label style={{ fontWeight: '500' }}>{label}</label>
                <span style={{ color: color, fontWeight: 'bold' }}>{log[name]}/10</span>
            </div>
            <input
                type="range"
                min="1"
                max="10"
                name={name}
                value={log[name]}
                onChange={handleChange}
                style={{ width: '100%', accentColor: color }}
            />
        </div>
    );

    return (
        <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
            <h1 className="gradient-text">🧠 Mental Leveling</h1>

            <div className="card" style={{ marginTop: '2rem', maxWidth: '800px', marginLeft: 'auto', marginRight: 'auto' }}>
                <h3>Daily Check-in</h3>
                <form onSubmit={handleSubmit} style={{ marginTop: '2rem' }}>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
                        <div>
                            {renderSlider("😊 Mood", "mood", "#10b981")}
                            {renderSlider("⚡ Energy", "energyLevel", "#f59e0b")}
                            {renderSlider("💪 Confidence", "confidenceScore", "#3b82f6")}
                        </div>
                        <div>
                            {renderSlider("😰 Stress", "stressLevel", "#ef4444")}
                            {renderSlider("😟 Anxiety", "anxietyLevel", "#8b5cf6")}
                            {renderSlider("🎯 Motivation", "motivationLevel", "#ec4899")}
                        </div>
                    </div>

                    <div style={{ marginTop: '2rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>📝 Journal / Brain Dump</label>
                        <textarea
                            name="journalEntry"
                            value={log.journalEntry}
                            onChange={handleChange}
                            rows="4"
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                background: '#0f172a',
                                color: 'white',
                                border: '1px solid #334155',
                                borderRadius: '0.5rem',
                                resize: 'vertical'
                            }}
                            placeholder="What's on your mind?"
                        ></textarea>
                    </div>

                    <div style={{ marginTop: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>🙏 Gratitude</label>
                        <input
                            type="text"
                            name="gratitude"
                            value={log.gratitude}
                            onChange={handleChange}
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                background: '#0f172a',
                                color: 'white',
                                border: '1px solid #334155',
                                borderRadius: '0.5rem'
                            }}
                            placeholder="One thing you are grateful for..."
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ marginTop: '2rem', width: '100%', padding: '0.75rem', fontSize: '1rem' }}>
                        💾 Save Log
                    </button>

                    <p style={{ fontSize: '0.875rem', color: '#64748b', textAlign: 'center', marginTop: '1rem' }}>
                        * Data is private and encrypted. Be honest with yourself.
                    </p>
                </form>
            </div>

            {/* Mental Health Logs */}
            <div className="card" style={{ marginTop: '2rem' }}>
                <h3 style={{ marginBottom: '1.5rem' }}>📊 Mental Health History</h3>

                {loading ? (
                    <p style={{ textAlign: 'center', color: '#64748b' }}>Loading logs...</p>
                ) : logs.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
                        <p style={{ fontSize: '1.1rem' }}>No mental health logs yet</p>
                        <p>Start tracking your mental well-being above!</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {logs.map((l) => (
                            <div
                                key={l._id}
                                style={{
                                    padding: '1.25rem',
                                    background: '#0f172a',
                                    borderRadius: '0.75rem',
                                    border: '1px solid #1e293b'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                                            <span style={{ fontSize: '1.5rem' }}>{getMoodEmoji(l.mood)}</span>
                                            <span style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
                                                {formatDate(l.date || l.createdAt)}
                                            </span>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(l._id)}
                                        className="btn"
                                        style={{
                                            background: 'transparent',
                                            border: '1px solid #ef4444',
                                            color: '#ef4444',
                                            padding: '0.5rem 1rem',
                                            fontSize: '0.875rem'
                                        }}
                                    >
                                        🗑️ Delete
                                    </button>
                                </div>

                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
                                    gap: '1rem',
                                    padding: '1rem',
                                    background: '#020617',
                                    borderRadius: '0.5rem',
                                    marginBottom: '1rem'
                                }}>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Mood</div>
                                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#10b981' }}>{l.mood}/10</div>
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Energy</div>
                                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#f59e0b' }}>{l.energyLevel}/10</div>
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Stress</div>
                                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#ef4444' }}>{l.stressLevel}/10</div>
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Anxiety</div>
                                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#8b5cf6' }}>{l.anxietyLevel}/10</div>
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Motivation</div>
                                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#ec4899' }}>{l.motivationLevel}/10</div>
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Confidence</div>
                                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#3b82f6' }}>{l.confidenceScore}/10</div>
                                    </div>
                                </div>

                                {l.journalEntry && (
                                    <div style={{ marginBottom: '0.75rem' }}>
                                        <div style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>Journal:</div>
                                        <p style={{ color: '#94a3b8', fontSize: '0.875rem', margin: 0 }}>{l.journalEntry}</p>
                                    </div>
                                )}

                                {l.gratitude && (
                                    <div>
                                        <div style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>Gratitude:</div>
                                        <p style={{ color: '#10b981', fontSize: '0.875rem', margin: 0 }}>🙏 {l.gratitude}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MentalPage;
