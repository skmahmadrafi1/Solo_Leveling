import React from 'react';
import { Link } from 'react-router-dom';
import { FaGithub, FaTwitter, FaDiscord } from 'react-icons/fa';

const Footer = () => {
    return (
        <footer style={{
            background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.5) 0%, rgba(10, 14, 39, 0.95) 100%)',
            backdropFilter: 'blur(10px)',
            padding: '3rem 1rem 2rem',
            marginTop: 'auto',
            borderTop: '1px solid rgba(139, 92, 246, 0.2)',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Glow effect */}
            <div style={{
                position: 'absolute',
                top: '-50%',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '80%',
                height: '100%',
                background: 'radial-gradient(circle, rgba(139, 92, 246, 0.1) 0%, transparent 70%)',
                pointerEvents: 'none'
            }} />

            <div className="container" style={{ position: 'relative', zIndex: 1 }}>
                {/* Main Footer Content */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '3rem',
                    marginBottom: '2rem'
                }}>
                    {/* Brand Section */}
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                            <span style={{ fontSize: '2rem' }}>⚔️</span>
                            <h3 className="gradient-text" style={{
                                fontSize: '1.5rem',
                                fontFamily: 'var(--font-heading)',
                                margin: 0
                            }}>
                                SOLO LEVELING
                            </h3>
                        </div>
                        <p style={{
                            color: 'var(--text-muted)',
                            fontSize: '0.95rem',
                            lineHeight: '1.6',
                            marginBottom: '1.5rem'
                        }}>
                            Discipline. Consistency. Growth.
                        </p>
                        <p style={{
                            color: 'var(--text-dimmed)',
                            fontSize: '0.85rem',
                            lineHeight: '1.6'
                        }}>
                            Level up your life one day at a time. Track your progress, join guilds, and become the ultimate hunter.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 style={{
                            color: 'var(--text-light)',
                            fontSize: '1.1rem',
                            marginBottom: '1rem',
                            fontWeight: '600'
                        }}>
                            Quick Links
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <FooterLink href="/dashboard">Dashboard</FooterLink>
                            <FooterLink href="/leaderboard">Leaderboard</FooterLink>
                            <FooterLink href="/guild">Guilds</FooterLink>
                            <FooterLink href="/achievements">Achievements</FooterLink>
                        </div>
                    </div>

                    {/* Community */}
                    <div>
                        <h4 style={{
                            color: 'var(--text-light)',
                            fontSize: '1.1rem',
                            marginBottom: '1rem',
                            fontWeight: '600'
                        }}>
                            Join the Community
                        </h4>
                        <div style={{
                            display: 'flex',
                            gap: '1.5rem',
                            marginBottom: '1.5rem'
                        }}>
                            <SocialIcon href="https://github.com">
                                <FaGithub />
                            </SocialIcon>
                            <SocialIcon href="https://twitter.com">
                                <FaTwitter />
                            </SocialIcon>
                            <SocialIcon href="https://discord.com">
                                <FaDiscord />
                            </SocialIcon>
                        </div>
                        <p style={{
                            color: 'var(--text-muted)',
                            fontSize: '0.9rem',
                            lineHeight: '1.6'
                        }}>
                            Connect with hunters worldwide and share your journey
                        </p>
                    </div>
                </div>

                {/* Divider */}
                <div style={{
                    height: '1px',
                    background: 'linear-gradient(90deg, transparent, rgba(139, 92, 246, 0.3), transparent)',
                    margin: '2rem 0'
                }} />

                {/* Bottom Bar */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem'
                }}>
                    <p style={{
                        fontSize: '0.85rem',
                        color: 'var(--text-muted)',
                        margin: 0
                    }}>
                        © {new Date().getFullYear()} Solo Leveling. All rights reserved.
                    </p>
                    <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                        <FooterLink href="#privacy">Privacy Policy</FooterLink>
                        <FooterLink href="#terms">Terms of Service</FooterLink>
                        <FooterLink href="#contact">Contact</FooterLink>
                    </div>
                </div>
            </div>
        </footer>
    );
};

const FooterLink = ({ href, children }) => {
    const [isHovered, setIsHovered] = React.useState(false);

    return (
        <a
            href={href}
            style={{
                color: 'var(--text-muted)',
                textDecoration: 'none',
                transition: 'all 0.3s ease',
                fontSize: '0.95rem',
                display: 'inline-block',
                transform: isHovered ? 'translateX(4px)' : 'translateX(0)'
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {children}
        </a>
    );
};

const SocialIcon = ({ children, href }) => {
    const [isHovered, setIsHovered] = React.useState(false);

    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            style={{
                fontSize: '1.5rem',
                color: 'var(--text-light)',
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '45px',
                height: '45px',
                borderRadius: '50%',
                background: isHovered
                    ? 'rgba(139, 92, 246, 0.2)'
                    : 'rgba(255, 255, 255, 0.05)',
                border: '1px solid',
                borderColor: isHovered
                    ? 'rgba(139, 92, 246, 0.5)'
                    : 'rgba(255, 255, 255, 0.1)',
                transform: isHovered ? 'translateY(-4px) scale(1.1)' : 'translateY(0) scale(1)',
                boxShadow: isHovered ? '0 8px 20px rgba(139, 92, 246, 0.3)' : 'none'
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {children}
        </a>
    );
};

export default Footer;
