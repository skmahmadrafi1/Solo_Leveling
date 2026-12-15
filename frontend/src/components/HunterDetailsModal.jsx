import React from 'react';

const HunterDetailsModal = ({ hunter, onClose }) => {
    if (!hunter) return null;

    const getRankColor = (rank) => {
        const colors = {
            E: '#9ca3af',
            D: '#10b981',
            C: '#3b82f6',
            B: '#a855f7',
            A: '#f59e0b',
            S: '#ef4444'
        };
        return colors[rank] || '#fff';
    };

    const handleOverlayClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <div className="modal-overlay" onClick={handleOverlayClick}>
            <div className="modal-content">
                <button className="modal-close" onClick={onClose}>×</button>

                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <h2 className="gradient-text" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                        {hunter.username}
                    </h2>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                        <span className="badge badge-primary" style={{
                            background: `${getRankColor(hunter.rank)}20`,
                            color: getRankColor(hunter.rank),
                            borderColor: `${getRankColor(hunter.rank)}40`,
                            fontSize: '1rem',
                            padding: '0.5rem 1rem'
                        }}>
                            {hunter.rank}-RANK HUNTER
                        </span>
                        <span style={{ color: 'var(--text-muted)' }}>
                            {hunter.jobClass || 'Unknown Class'}
                        </span>
                    </div>
                </div>

                {/* Level & XP */}
                <div style={{
                    background: 'rgba(56, 189, 248, 0.08)',
                    padding: '1.5rem',
                    borderRadius: '12px',
                    marginBottom: '1.5rem',
                    border: '1px solid rgba(56, 189, 248, 0.22)'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>Level</span>
                        <span style={{ fontSize: '2.5rem', fontWeight: 'bold', fontFamily: 'var(--font-heading)' }}>
                            {hunter.level}
                        </span>
                    </div>
                    {hunter.experience !== undefined && hunter.experienceToNextLevel && (
                        <>
                            <div className="progress-bar" style={{ height: '12px' }}>
                                <div
                                    className="progress-bar-fill"
                                    style={{ width: `${(hunter.experience / hunter.experienceToNextLevel) * 100}%` }}
                                ></div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
                                <span>XP</span>
                                <span>{Math.floor(hunter.experience)} / {Math.floor(hunter.experienceToNextLevel)}</span>
                            </div>
                        </>
                    )}
                </div>

                {/* Stats */}
                {hunter.stats && (
                    <div style={{ marginBottom: '1.5rem' }}>
                        <h3 style={{
                            fontSize: '1.2rem',
                            marginBottom: '1rem',
                            borderBottom: '2px solid var(--primary)',
                            paddingBottom: '0.5rem'
                        }}>
                            Stats
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                            {[
                                { label: 'Strength', value: hunter.stats.strength, icon: '💪' },
                                { label: 'Agility', value: hunter.stats.agility, icon: '⚡' },
                                { label: 'Perception', value: hunter.stats.perception, icon: '👁️' },
                                { label: 'Vitality', value: hunter.stats.vitality, icon: '❤️' },
                                { label: 'Intelligence', value: hunter.stats.intelligence, icon: '🧠' },
                                { label: 'Available Points', value: hunter.stats.availablePoints, icon: '⭐' }
                            ].map((stat, idx) => (
                                <div
                                    key={idx}
                                    style={{
                                        background: 'rgba(255, 255, 255, 0.03)',
                                        padding: '1rem',
                                        borderRadius: '8px',
                                        border: '1px solid rgba(255, 255, 255, 0.05)',
                                        transition: 'all 0.3s ease'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.background = 'rgba(56, 189, 248, 0.1)';
                                        e.currentTarget.style.borderColor = 'rgba(56, 189, 248, 0.35)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.05)';
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                        <span>{stat.icon}</span>
                                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{stat.label}</span>
                                    </div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', fontFamily: 'var(--font-heading)' }}>
                                        {stat.value}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Additional Info */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                    gap: '1rem',
                    padding: '1rem',
                    background: 'rgba(6, 182, 212, 0.05)',
                    borderRadius: '8px',
                    border: '1px solid rgba(6, 182, 212, 0.2)'
                }}>
                    {hunter.title && (
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Title</div>
                            <div style={{ fontWeight: 'bold', color: 'var(--secondary-light)' }}>{hunter.title}</div>
                        </div>
                    )}
                    {hunter.hp && (
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>HP</div>
                            <div style={{ fontWeight: 'bold', color: '#ef4444' }}>
                                {hunter.hp.current || hunter.hp.max}/{hunter.hp.max}
                            </div>
                        </div>
                    )}
                    {hunter.mp && (
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>MP</div>
                            <div style={{ fontWeight: 'bold', color: '#3b82f6' }}>
                                {hunter.mp.current || hunter.mp.max}/{hunter.mp.max}
                            </div>
                        </div>
                    )}
                    {hunter.guild && (
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Guild</div>
                            <div style={{ fontWeight: 'bold', color: 'var(--primary-light)' }}>
                                {hunter.guild.name || 'None'}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default HunterDetailsModal;
