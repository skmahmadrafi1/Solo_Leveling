import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const FocusModeModal = ({ isOpen, onClose, onComplete }) => {
    const [durationMinutes, setDurationMinutes] = useState(25);
    const [secondsLeft, setSecondsLeft] = useState(25 * 60);
    const [isRunning, setIsRunning] = useState(false);
    const [sessionTitle, setSessionTitle] = useState('Deep Work Session');

    useEffect(() => {
        setSecondsLeft(durationMinutes * 60);
    }, [durationMinutes]);

    useEffect(() => {
        let interval = null;
        if (isRunning && secondsLeft > 0) {
            interval = setInterval(() => {
                setSecondsLeft((prev) => prev - 1);
            }, 1000);
        } else if (secondsLeft === 0 && isRunning) {
            setIsRunning(false);
            handleFinishFocus();
        }
        return () => clearInterval(interval);
    }, [isRunning, secondsLeft]);

    if (!isOpen) return null;

    const handleStart = () => {
        setIsRunning(true);
    };

    const handlePause = () => {
        setIsRunning(false);
    };

    const handleReset = () => {
        setIsRunning(false);
        setSecondsLeft(durationMinutes * 60);
    };

    const handleFinishFocus = async () => {
        try {
            const token = JSON.parse(localStorage.getItem('user'))?.token;
            const config = { headers: { Authorization: `Bearer ${token}` } };

            const res = await axios.post('/api/auth/focus-session', {
                durationMinutes,
                title: sessionTitle
            }, config);

            toast.success(res.data.message);
            if (onComplete) onComplete();
            onClose();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Focus session submission failed');
        }
    };

    const formatTimer = (secs) => {
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0, 0, 0, 0.9)', backdropFilter: 'blur(10px)',
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            zIndex: 9999, padding: '1rem'
        }}>
            <div className="card animate-fade-in" style={{
                width: '100%', maxWidth: '500px', border: '1px solid rgba(255, 255, 255, 0.14)',
                background: 'rgba(14, 18, 26, 0.96)',
                boxShadow: '0 28px 70px rgba(0, 0, 0, 0.75)', textAlign: 'center', padding: '2.25rem'
            }}>
                <h2 className="gradient-text" style={{ fontSize: '2rem', marginBottom: '0.5rem', fontFamily: 'var(--font-heading)' }}>
                    🎯 DISTRACTION-FREE FOCUS MODE
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                    Lock into deep work. Complete the session to gain XP & Intelligence stats.
                </p>

                {!isRunning && (
                    <div style={{ marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label className="form-label" style={{ fontSize: '0.9rem' }}>Session Title:</label>
                            <input
                                type="text" className="form-input" value={sessionTitle}
                                onChange={(e) => setSessionTitle(e.target.value)}
                                placeholder="e.g. Coding / Math Study"
                            />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
                            {[25, 50, 90].map((mins) => (
                                <button
                                    key={mins}
                                    type="button"
                                    className={`btn ${durationMinutes === mins ? 'btn-primary' : 'btn-secondary'}`}
                                    onClick={() => { setDurationMinutes(mins); setSecondsLeft(mins * 60); }}
                                >
                                    ⏱️ {mins} Mins
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Big Timer Display */}
                <div style={{
                    fontSize: '4.5rem', fontWeight: 'bold', fontFamily: 'monospace',
                    color: isRunning ? 'var(--primary)' : '#fff', margin: '1.5rem 0',
                    letterSpacing: '2px', textShadow: isRunning ? '0 0 20px rgba(56, 189, 248, 0.45)' : 'none'
                }}>
                    {formatTimer(secondsLeft)}
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1.5rem' }}>
                    {!isRunning ? (
                        <button className="btn btn-primary" onClick={handleStart} style={{ minWidth: '130px' }}>
                            ▶ START FOCUS
                        </button>
                    ) : (
                        <button className="btn btn-secondary" onClick={handlePause} style={{ minWidth: '130px' }}>
                            ⏸ PAUSE
                        </button>
                    )}
                    <button className="btn btn-secondary" onClick={handleReset}>
                        🔄 Reset
                    </button>
                    <button className="btn btn-primary" onClick={handleFinishFocus} style={{ background: '#22c55e' }}>
                        ✓ Complete
                    </button>
                </div>

                <div style={{ marginTop: '2rem' }}>
                    <button className="btn btn-secondary" onClick={onClose} style={{ fontSize: '0.85rem' }}>
                        ✕ Exit Focus Mode
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FocusModeModal;
