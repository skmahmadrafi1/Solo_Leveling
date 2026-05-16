import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const CreateChallengePage = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        challengeName: '',
        description: '',
        duration: 21,
        startDate: new Date().toISOString().split('T')[0],
        category: 'custom',
        strictMode: false,
        graceDays: 0,
        linkedHabits: []
    });
    const [habits, setHabits] = useState([]);
    const [loading, setLoading] = useState(false);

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
            console.error('Failed to fetch habits:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.challengeName.trim()) {
            toast.error('Please enter a challenge name');
            return;
        }

        setLoading(true);

        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const config = { headers: { Authorization: `Bearer ${user.token}` } };

            await axios.post('/api/challenges', formData, config);

            toast.success('Challenge created successfully!');
            navigate('/challenges');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create challenge');
            setLoading(false);
        }
    };

    const toggleHabit = (habitId) => {
        setFormData(prev => ({
            ...prev,
            linkedHabits: prev.linkedHabits.includes(habitId)
                ? prev.linkedHabits.filter(id => id !== habitId)
                : [...prev.linkedHabits, habitId]
        }));
    };

    const durationOptions = [
        { value: 7, label: '7 Days', subtitle: 'Beginner' },
        { value: 14, label: '14 Days', subtitle: 'Starter' },
        { value: 21, label: '21 Days', subtitle: 'Habit Formation' },
        { value: 30, label: '30 Days', subtitle: 'Standard' },
        { value: 60, label: '60 Days', subtitle: 'Advanced' },
        { value: 90, label: '90 Days', subtitle: 'Elite Challenge' }
    ];

    return (
        <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem', maxWidth: '800px' }}>
            <div style={{ marginBottom: '2rem' }}>
                <h1 className="gradient-text">Create New Challenge</h1>
                <p style={{ color: '#64748b', marginTop: '0.5rem' }}>
                    Commit to a time-bound discipline challenge
                </p>
            </div>

            <form onSubmit={handleSubmit} className="card">
                {/* Challenge Name */}
                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                        Challenge Name *
                    </label>
                    <input
                        type="text"
                        value={formData.challengeName}
                        onChange={(e) => setFormData({ ...formData, challengeName: e.target.value })}
                        placeholder="e.g., No Phone After 10 PM"
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            background: '#0f172a',
                            border: '1px solid #334155',
                            borderRadius: '0.5rem',
                            color: 'white',
                            fontSize: '1rem'
                        }}
                        required
                    />
                </div>

                {/* Description */}
                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                        Description (Optional)
                    </label>
                    <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Why are you doing this challenge?"
                        rows="3"
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            background: '#0f172a',
                            border: '1px solid #334155',
                            borderRadius: '0.5rem',
                            color: 'white',
                            fontSize: '1rem',
                            resize: 'vertical'
                        }}
                    />
                </div>

                {/* Category */}
                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                        Category
                    </label>
                    <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            background: '#0f172a',
                            border: '1px solid #334155',
                            borderRadius: '0.5rem',
                            color: 'white',
                            fontSize: '1rem'
                        }}
                    >
                        <option value="fitness">💪 Fitness</option>
                        <option value="study">📚 Study</option>
                        <option value="mental">🧠 Mental</option>
                        <option value="sleep">😴 Sleep</option>
                        <option value="custom">🎯 Custom</option>
                    </select>
                </div>

                {/* Duration Selection */}
                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: '500' }}>
                        Duration *
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.75rem' }}>
                        {durationOptions.map((option) => (
                            <div
                                key={option.value}
                                onClick={() => setFormData({ ...formData, duration: option.value })}
                                style={{
                                    padding: '1rem',
                                    background: formData.duration === option.value ? 'linear-gradient(135deg, var(--primary), var(--secondary))' : '#0f172a',
                                    border: `2px solid ${formData.duration === option.value ? 'var(--primary)' : '#334155'}`,
                                    borderRadius: '0.5rem',
                                    textAlign: 'center',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{option.label}</div>
                                <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>
                                    {option.subtitle}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Start Date */}
                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                        Start Date
                    </label>
                    <input
                        type="date"
                        value={formData.startDate}
                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                        min={new Date().toISOString().split('T')[0]}
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            background: '#0f172a',
                            border: '1px solid #334155',
                            borderRadius: '0.5rem',
                            color: 'white',
                            fontSize: '1rem'
                        }}
                    />
                </div>

                {/* Strict Mode */}
                <div style={{ marginBottom: '1.5rem', padding: '1rem', background: '#0f172a', borderRadius: '0.5rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                        <input
                            type="checkbox"
                            checked={formData.strictMode}
                            onChange={(e) => setFormData({ ...formData, strictMode: e.target.checked })}
                            style={{ marginRight: '0.75rem', width: '20px', height: '20px', cursor: 'pointer' }}
                        />
                        <div>
                            <div style={{ fontWeight: '500' }}>Strict Mode</div>
                            <div style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>
                                Missing a day will reset your streak to zero
                            </div>
                        </div>
                    </label>
                </div>

                {/* Grace Days */}
                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                        Grace Days (0-3)
                    </label>
                    <input
                        type="number"
                        value={formData.graceDays}
                        onChange={(e) => setFormData({ ...formData, graceDays: Math.min(3, Math.max(0, parseInt(e.target.value) || 0)) })}
                        min="0"
                        max="3"
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            background: '#0f172a',
                            border: '1px solid #334155',
                            borderRadius: '0.5rem',
                            color: 'white',
                            fontSize: '1rem'
                        }}
                    />
                    <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.5rem' }}>
                        Number of days you can miss before the challenge fails
                    </p>
                </div>

                {/* Link Habits */}
                {habits.length > 0 && (
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: '500' }}>
                            Link Habits (Optional)
                        </label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {habits.map((habit) => (
                                <label
                                    key={habit._id}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        padding: '0.75rem',
                                        background: formData.linkedHabits.includes(habit._id) ? '#1e40af20' : '#0f172a',
                                        border: `1px solid ${formData.linkedHabits.includes(habit._id) ? 'var(--primary)' : '#334155'}`,
                                        borderRadius: '0.5rem',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <input
                                        type="checkbox"
                                        checked={formData.linkedHabits.includes(habit._id)}
                                        onChange={() => toggleHabit(habit._id)}
                                        style={{ marginRight: '0.75rem', width: '18px', height: '18px', cursor: 'pointer' }}
                                    />
                                    <div>
                                        <div>{habit.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                            {habit.type} • {habit.difficulty}
                                        </div>
                                    </div>
                                </label>
                            ))}
                        </div>
                        <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.5rem' }}>
                            Completing these habits will auto-check-in this challenge
                        </p>
                    </div>
                )}

                {/* Submit */}
                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                    <button
                        type="button"
                        onClick={() => navigate('/challenges')}
                        className="btn btn-outline"
                        style={{ flex: 1 }}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                        style={{ flex: 1 }}
                    >
                        {loading ? 'Creating...' : 'Start Challenge'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateChallengePage;
