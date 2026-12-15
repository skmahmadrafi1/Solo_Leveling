import React, { useEffect, useState } from 'react';
import axios from 'axios';

const DisciplineScoreWidget = () => {
    const [scoreData, setScoreData] = useState(null);

    useEffect(() => {
        const fetchScore = async () => {
            try {
                const token = JSON.parse(localStorage.getItem('user'))?.token;
                const config = { headers: { Authorization: `Bearer ${token}` } };
                const res = await axios.get('/api/auth/discipline-score', config);
                setScoreData(res.data);
            } catch (err) {
                console.error('Score fetch error:', err);
            }
        };
        fetchScore();
    }, []);

    if (!scoreData) return null;

    const { todayScore, weekScore, monthScore, explanation } = scoreData;

    const getScoreColor = (val) => {
        if (val >= 80) return '#22c55e';
        if (val >= 60) return '#3b82f6';
        if (val >= 40) return '#f59e0b';
        return '#ef4444';
    };

    return (
        <div className="card" style={{ border: `1px solid ${getScoreColor(todayScore)}`, boxShadow: `0 0 15px ${getScoreColor(todayScore)}33` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.4rem', color: getScoreColor(todayScore), margin: 0 }}>
                    ⚡ DISCIPLINE SCORE
                </h2>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Real-Life Metric</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', textAlign: 'center', margin: '1rem 0' }}>
                <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '6px' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>TODAY</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: getScoreColor(todayScore) }}>{todayScore}/100</div>
                </div>
                <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '6px' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>THIS WEEK</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: getScoreColor(weekScore) }}>{weekScore}/100</div>
                </div>
                <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '6px' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>THIS MONTH</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: getScoreColor(monthScore) }}>{monthScore}/100</div>
                </div>
            </div>

            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0, fontStyle: 'italic' }}>
                {explanation}
            </p>
        </div>
    );
};

export default DisciplineScoreWidget;
