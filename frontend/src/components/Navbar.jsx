import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';

const Navbar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [user, setUser] = useState(null);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (error) {
                console.error('Error parsing user:', error);
            }
        }
    }, [location]);

    const handleLogout = () => {
        localStorage.removeItem('user');
        setUser(null);
        navigate('/login');
        setIsMobileMenuOpen(false);
    };

    // Don't show navbar on login/register pages
    if (location.pathname === '/login' || location.pathname === '/register') {
        return null;
    }

    const navLinks = [
        { to: '/', label: '🏠 Home', exact: true },
        { to: '/dashboard', label: '📊 Dashboard' },
        { to: '/challenges', label: '🎯 Challenges' },
        { to: '/achievements', label: '🏆 Achievements' },

        { to: '/study', label: '📚 Study' },
        { to: '/mental', label: '🧠 Mental' },
        { to: '/habits', label: '✓ Habits' },
        { to: '/profile', label: '👤 Profile' },
    ];

    return (
        <nav className={`main-navbar ${isScrolled ? 'scrolled' : ''}`}>
            <div className="navbar-container">
                {/* Logo */}
                <NavLink to={user ? '/dashboard' : '/'} className="navbar-logo">
                    <span className="logo-icon">⚔️</span>
                    <span className="gradient-text">SOLO LEVELING</span>
                </NavLink>

                {/* Desktop Navigation */}
                <div className="desktop-nav">
                    {user ? (
                        <>
                            {navLinks.map((link) => (
                                <NavLink
                                    key={link.to}
                                    to={link.to}
                                    className={({ isActive }) =>
                                        isActive ? 'nav-link active' : 'nav-link'
                                    }
                                    end={link.exact}
                                >
                                    {link.label}
                                </NavLink>
                            ))}
                            <button
                                onClick={handleLogout}
                                className="btn btn-outline navbar-btn"
                            >
                                🚪 Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink
                                to="/login"
                                className={({ isActive }) =>
                                    isActive ? 'nav-link active' : 'nav-link'
                                }
                            >
                                Login
                            </NavLink>
                            <NavLink
                                to="/register"
                                className="btn btn-primary navbar-btn"
                            >
                                Register
                            </NavLink>
                        </>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button
                    className="mobile-menu-btn"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    aria-label="Toggle menu"
                >
                    {isMobileMenuOpen ? '✕' : '☰'}
                </button>
            </div>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div className="mobile-menu">
                    {user ? (
                        <>
                            {navLinks.map((link) => (
                                <NavLink
                                    key={link.to}
                                    to={link.to}
                                    className="mobile-nav-link"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    end={link.exact}
                                >
                                    {link.label}
                                </NavLink>
                            ))}
                            <button
                                onClick={handleLogout}
                                className="mobile-nav-link"
                                style={{
                                    width: '100%',
                                    textAlign: 'left',
                                    border: 'none',
                                    cursor: 'pointer'
                                }}
                            >
                                🚪 Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink
                                to="/login"
                                className="mobile-nav-link"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                Login
                            </NavLink>
                            <NavLink
                                to="/register"
                                className="mobile-nav-link"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                Register
                            </NavLink>
                        </>
                    )}
                </div>
            )}
        </nav>
    );
};

export default Navbar;
