import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import Loader from '../components/Loader';

const ProfilePage = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        biography: ''
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const storedUser = JSON.parse(localStorage.getItem('user'));
            if (!storedUser || !storedUser.token) {
                navigate('/login');
                return;
            }

            const config = {
                headers: {
                    Authorization: `Bearer ${storedUser.token}`,
                },
            };

            const { data } = await axios.get('/api/auth/profile', config);
            setUser(data);
            setFormData({
                username: data.username,
                email: data.email,
                biography: data.biography || ''
            });
        } catch (error) {
            console.error('Profile fetch error:', error);
            if (error.response && error.response.status === 401) {
                localStorage.removeItem('user');
                navigate('/login');
                toast.error('Session expired');
            } else {
                toast.error('Failed to load profile');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const storedUser = JSON.parse(localStorage.getItem('user'));
            const config = {
                headers: {
                    Authorization: `Bearer ${storedUser.token}`,
                    'Content-Type': 'application/json'
                },
            };

            const response = await axios.put('/api/auth/profile', formData, config);
            toast.success(response.data.message || 'Profile updated successfully!');
            setEditing(false);
            fetchProfile();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Update failed');
        }
    };

    if (loading) {
        return (
            <div className="container" style={{ paddingTop: '5rem' }}>
                <Loader message="Loading Profile..." />
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="container animate-fade-in" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
            <h1 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '2rem' }}>
                👤 HUNTER PROFILE
            </h1>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                {/* Profile Info Card */}
                <div className="card">
                    <h3 style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>
                        📋 Basic Information
                    </h3>

                    {editing ? (
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <label className="form-label">Hunter Name</label>
                                <input
                                    type="text"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    className="form-input"
                                    required
                                />
                            </div>
                            <div>
                                <label className="form-label">Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="form-input"
                                    required
                                />
                            </div>
                            <div>
                                <label className="form-label">Biography</label>
                                <textarea
                                    name="biography"
                                    value={formData.biography}
                                    onChange={handleChange}
                                    className="form-input"
                                    rows="4"
                                    placeholder="Tell us about yourself..."
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                    Save Changes
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setEditing(false)}
                                    className="btn btn-outline"
                                    style={{ flex: 1 }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                                    Hunter Name
                                </p>
                                <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--text-light)' }}>
                                    {user.username}
                                </p>
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                                    Email
                                </p>
                                <p style={{ fontSize: '1.1rem', color: 'var(--text-light)' }}>
                                    {user.email}
                                </p>
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                                    Biography
                                </p>
                                <p style={{ fontSize: '1rem', color: 'var(--text-light)' }}>
                                    {user.biography || 'No biography set'}
                                </p>
                            </div>
                            <button
                                onClick={() => setEditing(true)}
                                className="btn btn-primary"
                                style={{ width: '100%' }}
                            >
                                Edit Profile
                            </button>
                        </div>
                    )}
                </div>

                {/* Stats Card */}
                <div className="card">
                    <h3 style={{ borderBottom: '2px solid var(--secondary)', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>
                        ⚡ Hunter Stats
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '8px' }}>
                            <span>Level</span>
                            <strong style={{ fontSize: '1.3rem', color: 'var(--primary)' }}>{user.level}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '8px' }}>
                            <span>Rank</span>
                            <strong style={{ fontSize: '1.3rem', color: 'var(--secondary)' }}>{user.rank}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: 'rgba(139, 92, 246, 0.1)', borderRadius: '8px' }}>
                            <span>Class</span>
                            <strong style={{ fontSize: '1.1rem', color: '#a855f7' }}>{user.jobClass}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px' }}>
                            <span>Title</span>
                            <strong style={{ fontSize: '1rem', color: '#3b82f6' }}>{user.title}</strong>
                        </div>
                    </div>
                </div>

                {/* Account Info Card */}
                <div className="card">
                    <h3 style={{ borderBottom: '2px solid #8b5cf6', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>
                        🔐 Account Details
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Role</p>
                            <p style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--text-light)', textTransform: 'uppercase' }}>
                                {user.role}
                            </p>
                        </div>
                        <div>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Member Since</p>
                            <p style={{ fontSize: '1rem', color: 'var(--text-light)' }}>
                                {new Date(user.createdAt).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                })}
                            </p>
                        </div>
                        <div>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Last Login</p>
                            <p style={{ fontSize: '1rem', color: 'var(--text-light)' }}>
                                {new Date(user.lastLogin).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                })}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Danger Zone */}
            <div className="card" style={{ marginTop: '2rem', borderColor: '#ef4444' }}>
                <h3 style={{ borderBottom: '2px solid #ef4444', paddingBottom: '0.5rem', marginBottom: '1.5rem', color: '#ef4444' }}>
                    ⚠️ Danger Zone
                </h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <h4 style={{ marginBottom: '0.5rem' }}>Delete Account</h4>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                            Once you delete your account, there is no going back.
                        </p>
                    </div>
                    <button
                        className="btn"
                        style={{
                            background: '#ef4444',
                            border: '1px solid #dc2626',
                            color: 'white'
                        }}
                        onClick={() => toast.warning('Feature not implemented yet')}
                    >
                        Delete Account
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
