import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';

const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);

    const { username, email, password, confirmPassword } = formData;

    const onChange = (e) => {
        setFormData((prevState) => ({
            ...prevState,
            [e.target.name]: e.target.value
        }));
    };

    const onSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (password !== confirmPassword) {
            toast.error('❌ Passwords do not match');
            return;
        }

        if (password.length < 6) {
            toast.error('❌ Password must be at least 6 characters');
            return;
        }

        setLoading(true);

        try {
            // Updated to ensure no caching/strange behavior
            const config = {
                headers: {
                    'Content-Type': 'application/json'
                }
            };

            const body = JSON.stringify({ username, email, password });

            const response = await axios.post('/api/auth/register', body, config);

            if (response.data) {
                // Save token to local storage
                localStorage.setItem('user', JSON.stringify(response.data));

                toast.success('🎉 Hunter awakened successfully!');

                // Navigate to dashboard immediately
                navigate('/dashboard', { replace: true });
            }
        } catch (error) {
            console.error('Registration Error:', error);
            const errorMessage = error.response?.data?.message || 'Registration failed due to server error';
            toast.error(`❌ ${errorMessage}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            padding: '2rem 1rem'
        }}>
            <div className="card animate-fade-in" style={{
                width: '100%',
                maxWidth: '500px',
                boxShadow: '0 25px 50px -12px rgba(139, 92, 246, 0.25)'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✨</div>
                    <h2 className="gradient-text" style={{
                        fontSize: '2.5rem',
                        marginBottom: '0.5rem',
                        fontFamily: 'var(--font-heading)'
                    }}>
                        AWAKEN
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                        Begin your journey as a Hunter
                    </p>
                </div>

                <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div>
                        <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Hunter Name</label>
                        <input
                            type="text"
                            name="username"
                            value={username}
                            onChange={onChange}
                            placeholder="Enter your hunter name"
                            required
                            className="form-input"
                        />
                    </div>

                    <div>
                        <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Email Address</label>
                        <input
                            type="email"
                            name="email"
                            value={email}
                            onChange={onChange}
                            placeholder="hunter@example.com"
                            required
                            className="form-input"
                        />
                    </div>

                    <div>
                        <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Password</label>
                        <input
                            type="password"
                            name="password"
                            value={password}
                            onChange={onChange}
                            placeholder="Min. 6 characters"
                            required
                            minLength="6"
                            className="form-input"
                        />
                    </div>

                    <div>
                        <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Confirm Password</label>
                        <input
                            type="password"
                            name="confirmPassword"
                            value={confirmPassword}
                            onChange={onChange}
                            placeholder="Re-enter password"
                            required
                            className="form-input"
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ marginTop: '1rem', width: '100%' }}
                        disabled={loading}
                    >
                        {loading ? 'Awakening...' : '⚡ Awaken as Hunter'}
                    </button>
                </form>

                <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                    <p style={{ color: 'var(--text-muted)' }}>
                        Already a hunter? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>Login here</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
