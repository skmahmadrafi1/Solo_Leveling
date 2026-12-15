import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const OnboardingModal = ({ isOpen, onClose, onComplete }) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        primaryGoal: 'Discipline',
        biggestWeakness: 'Procrastination',
        mainQuestTitle: 'Master Full-Stack & Build Iron Discipline',
        mainQuestDescription: 'Transform real-life goals into RPG progression.'
    });
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleNext = () => {
        if (step < 3) setStep(step + 1);
        else handleSubmit();
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const token = JSON.parse(localStorage.getItem('user'))?.token;
            const config = { headers: { Authorization: `Bearer ${token}` } };
            await axios.post('/api/auth/onboarding', formData, config);
            toast.success('⚡ SYSTEM INITIALIZED! Welcome, Hunter.');
            onComplete();
            onClose();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Onboarding initialization failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 9999,
            padding: '1rem'
        }}>
            <div className="card animate-fade-in" style={{
                width: '100%',
                maxWidth: '550px',
                background: 'rgba(14, 18, 26, 0.96)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                boxShadow: '0 28px 70px rgba(0, 0, 0, 0.72)',
                padding: '2.25rem'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🌌</div>
                    <h2 className="gradient-text" style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)' }}>
                        SYSTEM INITIALIZATION
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                        Step {step} of 3 — Calibrating Hunter Parameters
                    </p>
                </div>

                {step === 1 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <label className="form-label" style={{ fontSize: '1.1rem' }}>1. What is your primary objective in real life?</label>
                        {['Discipline', 'Study & Coding', 'Physique & Strength', 'Mental Clarity'].map((option) => (
                            <button
                                key={option}
                                type="button"
                                className={`btn ${formData.primaryGoal === option ? 'btn-primary' : 'btn-secondary'}`}
                                style={{ textAlign: 'left', padding: '1rem' }}
                                onClick={() => setFormData({ ...formData, primaryGoal: option })}
                            >
                                🎯 {option}
                            </button>
                        ))}
                    </div>
                )}

                {step === 2 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <label className="form-label" style={{ fontSize: '1.1rem' }}>2. What is your biggest obstacle?</label>
                        {['Procrastination', 'Inconsistency', 'Distractions & Phone Addiction', 'Lack of Energy'].map((option) => (
                            <button
                                key={option}
                                type="button"
                                className={`btn ${formData.biggestWeakness === option ? 'btn-primary' : 'btn-secondary'}`}
                                style={{ textAlign: 'left', padding: '1rem' }}
                                onClick={() => setFormData({ ...formData, biggestWeakness: option })}
                            >
                                ⚠️ {option}
                            </button>
                        ))}
                    </div>
                )}

                {step === 3 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                        <label className="form-label" style={{ fontSize: '1.1rem' }}>3. Name your Main Quest objective:</label>
                        <input
                            type="text"
                            className="form-input"
                            value={formData.mainQuestTitle}
                            onChange={(e) => setFormData({ ...formData, mainQuestTitle: e.target.value })}
                            placeholder="e.g. Crack Placements / Build Physique"
                            required
                        />
                        <textarea
                            className="form-input"
                            rows="3"
                            value={formData.mainQuestDescription}
                            onChange={(e) => setFormData({ ...formData, mainQuestDescription: e.target.value })}
                            placeholder="Briefly describe what success looks like..."
                        />
                    </div>
                )}

                <div style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
                    {step > 1 && (
                        <button className="btn btn-secondary" onClick={() => setStep(step - 1)}>
                            ← Back
                        </button>
                    )}
                    <button
                        className="btn btn-primary"
                        style={{ marginLeft: 'auto', minWidth: '130px' }}
                        onClick={handleNext}
                        disabled={loading}
                    >
                        {loading ? 'Initializing...' : step === 3 ? '⚡ AWAKEN' : 'Next →'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default OnboardingModal;
