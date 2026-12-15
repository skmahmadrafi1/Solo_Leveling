import React, { useEffect, useState } from 'react';
import axios from 'axios';

const CharacterTimelineWidget = () => {
    const [timeline, setTimeline] = useState([]);

    useEffect(() => {
        const fetchTimeline = async () => {
            try {
                const token = JSON.parse(localStorage.getItem('user'))?.token;
                const config = { headers: { Authorization: `Bearer ${token}` } };
                const res = await axios.get('/api/auth/timeline-history', config);
                setTimeline(res.data.events || []);
            } catch (err) {
                console.error('Timeline fetch error:', err);
            }
        };
        fetchTimeline();
    }, []);

    if (timeline.length === 0) return null;

    return (
        <div className="card">
            <h2 style={{ fontSize: '1.4rem', color: 'var(--primary)', marginBottom: '1.5rem' }}>
                📜 HUNTER CHRONOLOGICAL TIMELINE
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', borderLeft: '2px solid var(--primary)', paddingLeft: '1.5rem', marginLeft: '0.5rem' }}>
                {timeline.map((event, idx) => (
                    <div key={idx} style={{ position: 'relative' }}>
                        <div style={{
                            position: 'absolute', left: '-1.95rem', top: '0.2rem',
                            width: '12px', height: '12px', borderRadius: '50%',
                            background: 'var(--primary)', boxShadow: '0 0 10px var(--primary)'
                        }} />
                        <div style={{ fontWeight: 'bold', fontSize: '1rem' }}>{event.title}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CharacterTimelineWidget;
