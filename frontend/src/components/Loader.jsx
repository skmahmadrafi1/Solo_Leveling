import React from 'react';

const Loader = ({ message = 'Loading...' }) => {
    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '60vh',
            gap: '1.5rem'
        }}>
            {/* Animated Spinner */}
            <div style={{
                position: 'relative',
                width: '80px',
                height: '80px'
            }}>
                {/* Outer Ring */}
                <div style={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    border: '4px solid rgba(16, 185, 129, 0.2)',
                    borderTop: '4px solid var(--primary)',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                }} />

                {/* Inner Ring */}
                <div style={{
                    position: 'absolute',
                    width: '60px',
                    height: '60px',
                    top: '10px',
                    left: '10px',
                    border: '3px solid rgba(245, 158, 11, 0.2)',
                    borderBottom: '3px solid var(--secondary)',
                    borderRadius: '50%',
                    animation: 'spin 1.5s linear infinite reverse'
                }} />

                {/* Center Icon */}
                <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    fontSize: '2rem',
                    animation: 'pulse 2s ease-in-out infinite'
                }}>
                    ⚔️
                </div>
            </div>

            {/* Loading Text */}
            <div style={{
                textAlign: 'center'
            }}>
                <p style={{
                    fontSize: '1.2rem',
                    fontWeight: '600',
                    color: 'var(--text-light)',
                    marginBottom: '0.5rem',
                    animation: 'pulse 2s ease-in-out infinite'
                }}>
                    {message}
                </p>
                <p style={{
                    fontSize: '0.9rem',
                    color: 'var(--text-muted)'
                }}>
                    Preparing the system...
                </p>
            </div>
        </div>
    );
};

export default Loader;
