import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const StudyPage = () => {
    const [stats, setStats] = useState(null);
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        title: '',
        subject: 'DSA',
        topic: '',
        durationMinutes: 60,
        notes: ''
    });

    // Timer state (optional feature)
    const [timerActive, setTimerActive] = useState(false);
    const [elapsedTime, setElapsedTime] = useState(0);

    useEffect(() => {
        fetchStats();
        fetchSessions();
    }, []);

    useEffect(() => {
        let interval;
        if (timerActive) {
            interval = setInterval(() => {
                setElapsedTime((prev) => prev + 1);
            }, 1000);
        } else {
            clearInterval(interval);
        }
        return () => clearInterval(interval);
    }, [timerActive]);

    const fetchStats = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.get('/api/study/stats', config);
            setStats(data);
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        }
    };

    const fetchSessions = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.get('/api/study/sessions', config);
            setSessions(data);
            setLoading(false);
        } catch (error) {
            console.error('Failed to fetch sessions:', error);
            toast.error('Failed to load sessions');
            setLoading(false);
        }
    };

    const toggleTimer = () => {
        if (!timerActive) {
            setTimerActive(true);
        } else {
            setTimerActive(false);
            const minutes = Math.floor(elapsedTime / 60);
            if (minutes > 0) {
                setFormData({ ...formData, durationMinutes: minutes });
                toast.info(`Timer stopped. ${minutes} minutes recorded. Fill in details and save.`);
            } else {
                toast.info("Session too short to record.");
            }
            setElapsedTime(0);
        }
    };

    const formatTime = (seconds) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h}:${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (!formData.title.trim()) {
            toast.error('Please enter a session title');
            return;
        }
        if (!formData.subject) {
            toast.error('Please select a subject');
            return;
        }
        if (!formData.durationMinutes || formData.durationMinutes <= 0) {
            toast.error('Duration must be greater than 0');
            return;
        }

        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };

            const { data } = await axios.post('/api/study/sessions', formData, config);

            toast.success('Study session logged! XP Gained.');

            // Reset form
            setFormData({
                title: '',
                subject: 'DSA',
                topic: '',
                durationMinutes: 60,
                notes: ''
            });

            // Refresh data
            fetchStats();
            fetchSessions();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to log session');
        }
    };

    const handleDelete = async (sessionId) => {
        if (!window.confirm('Are you sure you want to delete this session?')) {
            return;
        }

        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };

            await axios.delete(`/api/study/sessions/${sessionId}`, config);

            toast.success('Session deleted');

            // Update UI immediately (filter out deleted session)
            setSessions(sessions.filter(session => session._id !== sessionId));

            // Refresh stats
            fetchStats();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete session');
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

    return (
        <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
            <h1 className="gradient-text">📚 Study Leveling</h1>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginTop: '2rem' }}>

                {/* Timer Section */}
                <div className="card" style={{ textAlign: 'center' }}>
                    <h3>⏱️ Focus Timer</h3>
                    <div style={{ fontSize: '3.5rem', fontWeight: 'bold', margin: '2rem 0', fontFamily: 'monospace', color: timerActive ? 'var(--primary)' : 'inherit' }}>
                        {formatTime(elapsedTime)}
                    </div>
                    <button
                        className={`btn ${timerActive ? 'btn-outline' : 'btn-primary'}`}
                        onClick={toggleTimer}
                        style={{ width: '200px' }}
                    >
                        {timerActive ? '⏸ STOP' : '▶ START FOCUS'}
                    </button>
                    {timerActive && <p style={{ marginTop: '1rem', color: '#10b981' }}>Focus Mode Active...</p>}
                </div>

                {/* Manual Log Form */}
                <div className="card">
                    <h3>✏️ Log Session</h3>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                                Session Title *
                            </label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                placeholder="e.g., Algorithms Practice"
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    background: '#0f172a',
                                    color: 'white',
                                    border: '1px solid #334155',
                                    borderRadius: '0.5rem',
                                    fontSize: '1rem'
                                }}
                                required
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                                Subject *
                            </label>
                            <select
                                value={formData.subject}
                                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    background: '#0f172a',
                                    color: 'white',
                                    border: '1px solid #334155',
                                    borderRadius: '0.5rem',
                                    fontSize: '1rem'
                                }}
                                required
                            >
                                <option>DSA</option>
                                <option>MERN</option>
                                <option>Aptitude</option>
                                <option>System Design</option>
                                <option>Other</option>
                            </select>
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                                Topic (Optional)
                            </label>
                            <input
                                type="text"
                                value={formData.topic}
                                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                                placeholder="e.g., Recursion, React Hooks"
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    background: '#0f172a',
                                    color: 'white',
                                    border: '1px solid #334155',
                                    borderRadius: '0.5rem',
                                    fontSize: '1rem'
                                }}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                                Duration (Minutes) *
                            </label>
                            <input
                                type="number"
                                value={formData.durationMinutes}
                                onChange={(e) => setFormData({ ...formData, durationMinutes: parseInt(e.target.value) || 0 })}
                                min="1"
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    background: '#0f172a',
                                    color: 'white',
                                    border: '1px solid #334155',
                                    borderRadius: '0.5rem',
                                    fontSize: '1rem'
                                }}
                                required
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                                Notes (Optional)
                            </label>
                            <textarea
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                placeholder="What did you learn?"
                                rows="3"
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    background: '#0f172a',
                                    color: 'white',
                                    border: '1px solid #334155',
                                    borderRadius: '0.5rem',
                                    fontSize: '1rem',
                                    resize: 'vertical'
                                }}
                            />
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ fontSize: '1rem', padding: '0.75rem' }}>
                            💾 Log Session
                        </button>
                    </form>
                </div>

                {/* Stats Section */}
                <div className="card">
                    <h3>📊 Stats</h3>
                    {stats && (
                        <div>
                            <div style={{
                                fontSize: '2.5rem',
                                fontWeight: 'bold',
                                textAlign: 'center',
                                margin: '1.5rem 0',
                                color: 'var(--primary)'
                            }}>
                                {(stats.totalMinutes / 60).toFixed(1)}h
                            </div>
                            <p style={{ textAlign: 'center', color: '#64748b', marginTop: '-1rem' }}>Total Study Time</p>

                            <div style={{ marginTop: '1.5rem' }}>
                                <h4 style={{ marginBottom: '1rem' }}>Subject Distribution</h4>
                                {Object.entries(stats.subjectDistribution).length > 0 ? (
                                    Object.entries(stats.subjectDistribution).map(([subj, mins]) => (
                                        <div key={subj} style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            padding: '0.75rem',
                                            background: '#0f172a',
                                            borderRadius: '0.5rem',
                                            marginBottom: '0.5rem'
                                        }}>
                                            <span style={{ fontWeight: '500' }}>{subj}</span>
                                            <span style={{ color: 'var(--secondary)' }}>{(mins / 60).toFixed(1)}h</span>
                                        </div>
                                    ))
                                ) : (
                                    <p style={{ color: '#64748b', textAlign: 'center' }}>No data yet</p>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Session List */}
            <div className="card" style={{ marginTop: '2rem' }}>
                <h3 style={{ marginBottom: '1.5rem' }}>📝 Study Sessions</h3>

                {loading ? (
                    <p style={{ textAlign: 'center', color: '#64748b' }}>Loading sessions...</p>
                ) : sessions.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
                        <p style={{ fontSize: '1.1rem' }}>No study sessions logged yet</p>
                        <p>Start by logging your first session above!</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {sessions.map((session) => (
                            <div
                                key={session._id}
                                style={{
                                    padding: '1.25rem',
                                    background: '#0f172a',
                                    borderRadius: '0.75rem',
                                    border: '1px solid #1e293b',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'start',
                                    gap: '1rem'
                                }}
                            >
                                <div style={{ flex: 1 }}>
                                    <h4 style={{ margin: 0, marginBottom: '0.5rem', fontSize: '1.1rem' }}>
                                        {session.title}
                                    </h4>
                                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.875rem', color: '#94a3b8' }}>
                                        <span>📚 {session.subject}</span>
                                        {session.topic && <span>• {session.topic}</span>}
                                        <span>• ⏱️ {session.durationMinutes} min</span>
                                        <span>• 📅 {formatDate(session.createdAt)}</span>
                                    </div>
                                    {session.notes && (
                                        <p style={{ margin: '0.75rem 0 0 0', color: '#64748b', fontSize: '0.875rem' }}>
                                            {session.notes}
                                        </p>
                                    )}
                                </div>
                                <button
                                    onClick={() => handleDelete(session._id)}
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
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudyPage;
