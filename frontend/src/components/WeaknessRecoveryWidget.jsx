import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const WeaknessRecoveryWidget = ({ onQuestComplete }) => {
    const [data, setData] = useState(null);

    const getAuthHeader = () => {
        const token = JSON.parse(localStorage.getItem('user'))?.token;
        return { headers: { Authorization: `Bearer ${token}` } };
    };

    const fetchInsights = async () => {
        try {
            const res = await axios.get('/api/auth/weakness-and-recovery', getAuthHeader());
            setData(res.data);
        } catch (err) {
            console.error('Weakness insights error:', err);
        }
    };

    useEffect(() => {
        fetchInsights();
    }, []);

    const handleClaimRecovery = async () => {
        try {
            const res = await axios.post('/api/auth/recovery-quest', {}, getAuthHeader());
            toast.success(res.data?.message || '⚡ RECOVERY QUEST COMPLETE! Momentum Restored.');
            fetchInsights();
            if (onQuestComplete) onQuestComplete();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to claim recovery quest');
        }
    };

    if (!data || (!data.insights?.length && !data.recoveryQuest)) return null;

    const { insights, recoveryQuest } = data;

    return (
        <div className="card" style={{ border: '1px solid #f59e0b', background: 'rgba(245, 158, 11, 0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h2 style={{ fontSize: '1.2rem', color: '#f59e0b', margin: 0 }}>
                    ⚠️ SYSTEM ANALYSIS & WEAKNESS DETECTION
                </h2>
                <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', background: '#f59e0b', color: '#000', fontWeight: 'bold', borderRadius: '4px' }}>
                    ATTENTION NEEDED
                </span>
            </div>

            {insights.map((item, idx) => (
                <div key={idx} style={{ marginBottom: '0.75rem', fontSize: '0.9rem', color: 'var(--text-light)' }}>
                    <div>⚠️ <strong>{item.warning}</strong></div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>💡 Recommendation: {item.recommendation}</div>
                </div>
            ))}

            {recoveryQuest && (
                <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(0,0,0,0.3)', borderRadius: '6px', border: '1px dashed #f59e0b', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <div style={{ fontWeight: 'bold', color: '#f59e0b', fontSize: '0.95rem' }}>{recoveryQuest.title}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{recoveryQuest.description}</div>
                    </div>
                    <button className="btn btn-primary" onClick={handleClaimRecovery} style={{ background: '#f59e0b', color: '#000', fontWeight: 'bold' }}>
                        ⚡ Complete Recovery
                    </button>
                </div>
            )}
        </div>
    );
};

export default WeaknessRecoveryWidget;
