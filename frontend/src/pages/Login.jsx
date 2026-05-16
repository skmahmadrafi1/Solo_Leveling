import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';

const Login = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);

    const { email, password } = formData;

    const onChange = (e) => {
        setFormData((prevState) => ({
            ...prevState,
            [e.target.name]: e.target.value
        }));
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const config = {
                headers: {
                    'Content-Type': 'application/json'
                }
            };
            const body = JSON.stringify({ email, password });

            const response = await axios.post('/api/auth/login', body, config);

            if (response.data) {
                localStorage.setItem('user', JSON.stringify(response.data));
                toast.success('🎉 Welcome back, Hunter!');
                navigate('/dashboard', { replace: true });
            }
        } catch (error) {
            console.error('Login Error:', error);
            const errorMessage = error.response?.data?.message || 'Login failed';
            toast.error(errorMessage);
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
                maxWidth: '450px',
                boxShadow: '0 25px 50px -12px rgba(139, 92, 246, 0.25)'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚔️</div>
                    <h2 className="gradient-text" style={{
                        fontSize: '2.5rem',
                        marginBottom: '0.5rem',
                        fontFamily: 'var(--font-heading)'
                    }}>
                        WELCOME BACK
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                        Continue your journey, Hunter
                    </p>
                </div>

                <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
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
                            placeholder="••••••••"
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
                        {loading ? 'Logging in...' : '🚪 Enter the System'}
                    </button>
                </form>

                <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                    <p style={{ color: 'var(--text-muted)' }}>
                        New to the system? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>Awaken as a Hunter</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
