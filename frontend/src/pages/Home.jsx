import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <div style={{ paddingTop: '0rem' }}>
            {/* Hero Section */}
            <section style={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden',
                padding: '2rem 1rem'
            }}>
                {/* Animated Background Orbs */}
                <div className="orb" style={{
                    position: 'absolute',
                    top: '20%',
                    left: '10%',
                    width: '300px',
                    height: '300px',
                    background: 'radial-gradient(circle, rgba(16, 185, 129, 0.15), transparent)',
                    borderRadius: '50%',
                    filter: 'blur(60px)',
                    animation: 'float 6s ease-in-out infinite'
                }} />
                <div className="orb" style={{
                    position: 'absolute',
                    top: '60%',
                    right: '15%',
                    width: '250px',
                    height: '250px',
                    background: 'radial-gradient(circle, rgba(245, 158, 11, 0.15), transparent)',
                    borderRadius: '50%',
                    filter: 'blur(60px)',
                    animation: 'float 8s ease-in-out infinite reverse'
                }} />
                <div className="orb" style={{
                    position: 'absolute',
                    bottom: '10%',
                    left: '50%',
                    width: '200px',
                    height: '200px',
                    background: 'radial-gradient(circle, rgba(6, 182, 212, 0.12), transparent)',
                    borderRadius: '50%',
                    filter: 'blur(50px)',
                    animation: 'float 7s ease-in-out infinite'
                }} />

                <div className="animate-fade-in" style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{ marginBottom: '2rem', animation: 'pulse 2s ease-in-out infinite' }}>
                        <span style={{ fontSize: 'clamp(4rem, 10vw, 6rem)' }}>⚔️</span>
                    </div>

                    <h1 className="gradient-text" style={{
                        fontSize: 'clamp(3rem, 8vw, 5.5rem)',
                        fontWeight: '900',
                        marginBottom: '1.5rem',
                        fontFamily: 'var(--font-heading)',
                        letterSpacing: '2px',
                        textShadow: '0 0 40px rgba(16, 185, 129, 0.5)'
                    }}>
                        SOLO LEVELING
                    </h1>

                    <p style={{
                        fontSize: 'clamp(1.2rem, 3vw, 1.8rem)',
                        color: 'var(--text-muted)',
                        marginBottom: '3rem',
                        maxWidth: '600px',
                        margin: '0 auto 3rem'
                    }}>
                        The ultimate platform to level up your life.
                        <br />
                        <span style={{ color: 'var(--primary-light)', fontWeight: '600' }}>
                            Train. Evolve. Dominate.
                        </span>
                    </p>

                    <div style={{
                        display: 'flex',
                        gap: '1.5rem',
                        justifyContent: 'center',
                        flexWrap: 'wrap'
                    }}>
                        <Link to="/register" className="btn btn-primary" style={{
                            fontSize: '1.1rem',
                            padding: '1rem 2.5rem',
                            boxShadow: 'var(--glow-primary)'
                        }}>
                            🚀 Begin Your Journey
                        </Link>
                        <Link to="/login" className="btn btn-outline" style={{
                            fontSize: '1.1rem',
                            padding: '1rem 2.5rem'
                        }}>
                            🔑 Login
                        </Link>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="container" style={{ padding: '4rem 2rem' }}>
                <h2 className="gradient-text" style={{
                    textAlign: 'center',
                    fontSize: 'clamp(2rem, 5vw, 3rem)',
                    marginBottom: '3rem',
                    fontFamily: 'var(--font-heading)'
                }}>
                    POWER UP YOUR LIFE
                </h2>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '2rem',
                    marginBottom: '4rem'
                }}>
                    <FeatureCard
                        icon="📚"
                        title="Study & Track"
                        description="Track your study hours and watch your knowledge stats grow stronger each day."
                    />
                    <FeatureCard
                        icon="⚔️"
                        title="Conquer Gates"
                        description="Challenge dungeons, complete quests, and earn rewards as you progress."
                    />
                    <FeatureCard
                        icon="🏆"
                        title="Compete & Rise"
                        description="Climb the leaderboards and prove yourself among the elite hunters."
                    />
                    <FeatureCard
                        icon="👥"
                        title="Join Guilds"
                        description="Team up with other hunters, share achievements, and grow together."
                    />
                </div>
            </section>

            {/* Stats Section */}
            <section className="container" style={{ padding: '4rem 2rem' }}>
                <div className="card" style={{
                    background: 'rgba(15, 20, 25, 0.6)',
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    padding: '3rem',
                    textAlign: 'center'
                }}>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '3rem'
                    }}>
                        <StatItem value="10K+" label="Active Hunters" />
                        <StatItem value="500K+" label="Gates Cleared" />
                        <StatItem value="250+" label="Active Guilds" />
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="container" style={{ padding: '4rem 2rem 6rem', textAlign: 'center' }}>
                <h2 className="gradient-text" style={{
                    fontSize: 'clamp(2rem, 5vw, 3rem)',
                    marginBottom: '1.5rem',
                    fontFamily: 'var(--font-heading)'
                }}>
                    READY TO AWAKEN?
                </h2>
                <p style={{
                    fontSize: '1.2rem',
                    color: 'var(--text-muted)',
                    marginBottom: '2.5rem',
                    maxWidth: '600px',
                    margin: '0 auto 2.5rem'
                }}>
                    Join thousands of hunters leveling up every single day
                </p>
                <Link to="/register" className="btn btn-primary" style={{
                    fontSize: '1.2rem',
                    padding: '1.2rem 3rem',
                    boxShadow: 'var(--glow-primary)'
                }}>
                    ⚡ Start Now - It's Free
                </Link>
            </section>
        </div>
    );
};

const FeatureCard = ({ icon, title, description }) => (
    <div className="card" style={{
        textAlign: 'center',
        transition: 'all 0.4s ease',
        cursor: 'pointer'
    }}
        onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-10px) scale(1.02)';
            e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.4)';
        }}
        onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0) scale(1)';
            e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.15)';
        }}>
        <div style={{
            fontSize: '3.5rem',
            marginBottom: '1.5rem',
            animation: 'float 3s ease-in-out infinite'
        }}>
            {icon}
        </div>
        <h3 style={{
            fontSize: '1.5rem',
            marginBottom: '1rem',
            color: 'var(--primary-light)',
            fontFamily: 'var(--font-heading)'
        }}>
            {title}
        </h3>
        <p style={{
            color: 'var(--text-muted)',
            lineHeight: '1.6'
        }}>
            {description}
        </p>
    </div>
);

const StatItem = ({ value, label }) => (
    <div>
        <div className="gradient-text" style={{
            fontSize: 'clamp(2.5rem, 5vw, 3.5rem)',
            fontWeight: 'bold',
            marginBottom: '0.5rem',
            fontFamily: 'var(--font-heading)'
        }}>
            {value}
        </div>
        <div style={{
            fontSize: '1.1rem',
            color: 'var(--text-muted)',
            fontWeight: '600'
        }}>
            {label}
        </div>
    </div>
);

export default Home;
