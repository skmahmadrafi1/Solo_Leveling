import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const HabitPage = () => {
    const [habits, setHabits] = useState([]);
    const [newHabit, setNewHabit] = useState({ name: '', type: 'Good', difficulty: 'Medium', isRelapseTracker: false });

    useEffect(() => {
        fetchHabits();
    }, []);

    const fetchHabits = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.get('/api/habits', config);
            setHabits(data);
        } catch (error) {
            console.error(error);
        }
    };

    const createHabit = async (e) => {
        e.preventDefault();

        if (!newHabit.name.trim()) {
            toast.error('Please enter a habit name');
            return;
        }

        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.post('/api/habits', newHabit, config);
            setNewHabit({ name: '', type: 'Good', difficulty: 'Medium', isRelapseTracker: false });
            fetchHabits();
            toast.success('Habit created');
        } catch (error) {
            toast.error('Failed to create habit');
        }
    };

    const handleAction = async (id, action, type) => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.post(`/api/habits/${id}/action`, { action }, config);

            if (action === 'checkin') toast.success('Check-in Complete! +Streak');
            if (action === 'relapse') toast.warning('Relapse Logged. Streak Reset.');

            fetchHabits();
        } catch (error) {
            toast.error('Action failed');
        }
    };

    const handleDelete = async (habitId, habitName) => {
        if (!window.confirm(`Are you sure you want to delete "${habitName}"?`)) {
            return;
        }

        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };

            await axios.delete(`/api/habits/${habitId}`, config);

            toast.success('Habit deleted');

            // Update UI immediately
            setHabits(habits.filter(h => h._id !== habitId));
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete habit');
        }
    };

    return (
        <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
            <h1 className="gradient-text">✓ Habit & Discipline</h1>

            {/* Create Habit Form */}
            <div className="card" style={{ marginTop: '2rem', marginBottom: '2rem' }}>
                <h3>⚙️ New Protocol</h3>
                <form onSubmit={createHabit} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'end', marginTop: '1rem' }}>
                    <div style={{ flex: 1, minWidth: '200px' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Habit Name *</label>
                        <input
                            type="text"
                            value={newHabit.name}
                            onChange={(e) => setNewHabit({ ...newHabit, name: e.target.value })}
                            placeholder="e.g., Morning Workout"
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
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Type</label>
                        <select
                            value={newHabit.type}
                            onChange={(e) => setNewHabit({ ...newHabit, type: e.target.value })}
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                background: '#0f172a',
                                color: 'white',
                                border: '1px solid #334155',
                                borderRadius: '0.5rem',
                                fontSize: '1rem'
                            }}
                        >
                            <option value="Good">Good Habit (Build)</option>
                            <option value="Bad">Bad Habit (Quit)</option>
                        </select>
                    </div>
                    {newHabit.type === 'Bad' && (
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Relapse Tracker?</label>
                            <select
                                value={newHabit.isRelapseTracker}
                                onChange={(e) => setNewHabit({ ...newHabit, isRelapseTracker: e.target.value === 'true' })}
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    background: '#0f172a',
                                    color: 'white',
                                    border: '1px solid #334155',
                                    borderRadius: '0.5rem',
                                    fontSize: '1rem'
                                }}
                            >
                                <option value="false">No</option>
                                <option value="true">Yes (Tracks days clean)</option>
                            </select>
                        </div>
                    )}
                    <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }}>
                        ➕ Initialize
                    </button>
                </form>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>

                {/* Good Habits */}
                <div className="card">
                    <h3 style={{ color: 'var(--secondary)', marginBottom: '1.5rem' }}>💪 Discipline Builders</h3>
                    {habits.filter(h => h.type === 'Good').length === 0 ? (
                        <p style={{ color: '#64748b', textAlign: 'center', padding: '2rem 0' }}>No active protocols.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {habits.filter(h => h.type === 'Good').map(habit => (
                                <div
                                    key={habit._id}
                                    style={{
                                        padding: '1rem',
                                        background: '#0f172a',
                                        borderRadius: '0.75rem',
                                        border: '1px solid #1e293b'
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 'bold', fontSize: '1.05rem', marginBottom: '0.25rem' }}>{habit.name}</div>
                                            <div style={{ fontSize: '0.875rem', color: '#64748b' }}>
                                                Streak: <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{habit.currentStreak} 🔥</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button
                                            className="btn btn-primary"
                                            onClick={() => handleAction(habit._id, 'checkin')}
                                            style={{ flex: 1, fontSize: '0.875rem' }}
                                        >
                                            ✓ Done
                                        </button>
                                        <button
                                            onClick={() => handleDelete(habit._id, habit.name)}
                                            className="btn"
                                            style={{
                                                background: 'transparent',
                                                border: '1px solid #ef4444',
                                                color: '#ef4444',
                                                padding: '0.5rem 1rem',
                                                fontSize: '0.875rem'
                                            }}
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Bad Habits */}
                <div className="card">
                    <h3 style={{ color: '#ef4444', marginBottom: '1.5rem' }}>🚫 Addiction Control</h3>
                    {habits.filter(h => h.type === 'Bad').length === 0 ? (
                        <p style={{ color: '#64748b', textAlign: 'center', padding: '2rem 0' }}>System clear.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {habits.filter(h => h.type === 'Bad').map(habit => (
                                <div
                                    key={habit._id}
                                    style={{
                                        padding: '1rem',
                                        background: '#0f172a',
                                        borderRadius: '0.75rem',
                                        border: '1px solid #1e293b'
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 'bold', fontSize: '1.05rem', marginBottom: '0.25rem' }}>{habit.name}</div>
                                            {habit.isRelapseTracker && (
                                                <div style={{ fontSize: '0.875rem', color: '#64748b' }}>
                                                    Clean: <span style={{ color: '#10b981', fontWeight: 'bold' }}>
                                                        {Math.floor((new Date() - new Date(habit.cleanDate)) / (1000 * 60 * 60 * 24))} Days
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button
                                            className="btn"
                                            style={{ background: '#ef4444', color: 'white', flex: 1, fontSize: '0.875rem' }}
                                            onClick={() => handleAction(habit._id, 'relapse')}
                                        >
                                            I Relapsed
                                        </button>
                                        <button
                                            onClick={() => handleDelete(habit._id, habit.name)}
                                            className="btn"
                                            style={{
                                                background: 'transparent',
                                                border: '1px solid #ef4444',
                                                color: '#ef4444',
                                                padding: '0.5rem 1rem',
                                                fontSize: '0.875rem'
                                            }}
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default HabitPage;
