import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight, LogOut, Menu, User, X } from 'lucide-react';
import FlameAzureCanvas from '../components/scrolltide/FlameAzureCanvas';
import GlassTabs from '../components/scrolltide/GlassTabs';
import FullstopButton from '../components/scrolltide/FullstopButton';
import RPGEventOverlay from '../components/cinematic/RPGEventOverlay';
import Footer from '../components/Footer';
import {
  ACCOUNT_ROUTES,
  AUTH_CATEGORIES,
  PUBLIC_NAV_ITEMS,
  resolveActiveCategory,
  resolveBreadcrumbs
} from '../navigation/routeRegistry';

const AppShell = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('user'));
      setUser(stored || null);
    } catch {
      setUser(null);
    }
    setAccountOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onOutside = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  const isAuth = Boolean(user?.token);
  const activeCat = resolveActiveCategory(location.pathname);
  const breadcrumbs = isAuth ? resolveBreadcrumbs(location.pathname) : [];

  const activePublicId =
    PUBLIC_NAV_ITEMS.find((p) => p.path === location.pathname)?.id || 'home';

  // Adapt Flame Azure background intensity per route
  const shaderIntensity =
    location.pathname === '/'
      ? 0.92
      : location.pathname === '/dashboard'
      ? 0.45
      : location.pathname === '/mental'
      ? 0.35
      : 0.62;

  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', flexDirection: 'column', color: '#f8fafc' }}>
      <FlameAzureCanvas intensity={shaderIntensity} />
      <RPGEventOverlay />

      {/* Top Glass Header */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          background: 'rgba(8, 11, 17, 0.82)',
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
        }}
      >
        <div
          style={{
            maxWidth: '1440px',
            margin: '0 auto',
            padding: '10px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px'
          }}
        >
          {/* Brand */}
          <Link
            to={isAuth ? '/dashboard' : '/'}
            className="brand-logo-link"
          >
            <img
              src="/solo-navbar-logo.png"
              alt="Solo Leveling"
              className="brand-logo-img"
            />
            <span>SOLO LEVELING</span>
          </Link>

          {/* Desktop Primary GlassTabs Navigation */}
          <div className="desktop-nav" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, minWidth: 0 }}>
            {isAuth ? (
              <GlassTabs
                items={AUTH_CATEGORIES}
                activeId={activeCat?.id || ''}
                onChange={(item) => navigate(item.path)}
                ariaLabel="Primary workspace categories"
              />
            ) : (
              <GlassTabs
                items={PUBLIC_NAV_ITEMS}
                activeId={activePublicId}
                onChange={(item) => navigate(item.path)}
                ariaLabel="Public navigation"
              />
            )}
          </div>

          {/* Right Controls */}
          <div className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            {isAuth ? (
              <div ref={accountRef} style={{ position: 'relative' }}>
                <button
                  type="button"
                  aria-expanded={accountOpen}
                  aria-label="Hunter account menu"
                  onClick={() => setAccountOpen((o) => !o)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '6px 12px',
                    borderRadius: '999px',
                    background: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.14)',
                    color: '#f8fafc',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <span
                    style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '50%',
                      background: '#f59e0b',
                      color: '#090b0f',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.72rem',
                      fontWeight: 800
                    }}
                  >
                    {(user?.username || 'H').charAt(0).toUpperCase()}
                  </span>
                  <span>{user?.username || 'Hunter'}</span>
                </button>

                {accountOpen && (
                  <div
                    role="menu"
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 8px)',
                      right: 0,
                      width: '210px',
                      padding: '8px',
                      borderRadius: '14px',
                      background: 'rgba(13, 17, 24, 0.96)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      boxShadow: '0 22px 50px rgba(0, 0, 0, 0.68)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px',
                      zIndex: 200
                    }}
                  >
                    {ACCOUNT_ROUTES.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        style={{
                          padding: '8px 12px',
                          borderRadius: '8px',
                          textDecoration: 'none',
                          color: location.pathname === item.path ? '#fbbf24' : '#e2e8f0',
                          background: location.pathname === item.path ? 'rgba(245, 158, 11, 0.12)' : 'transparent',
                          fontSize: '0.82rem',
                          fontWeight: 500
                        }}
                      >
                        {item.label}
                      </Link>
                    ))}
                    <div style={{ height: '1px', background: 'rgba(255,255,255,0.08)', margin: '4px 0' }} />
                    <button
                      type="button"
                      onClick={handleLogout}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: 'none',
                        background: 'transparent',
                        color: '#f87171',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <LogOut size={14} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  style={{
                    color: '#cbd5e1',
                    textDecoration: 'none',
                    fontSize: '0.84rem',
                    fontWeight: 500,
                    padding: '6px 10px'
                  }}
                >
                  Login
                </Link>
                <FullstopButton variant="light" size="sm" onClick={() => navigate('/register')}>
                  Get started
                </FullstopButton>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Secondary Sub-Tabs Strip when inside an authenticated category */}
        {isAuth && activeCat && activeCat.children.length > 1 && (
          <div
            className="desktop-nav"
            style={{
              borderTop: '1px solid rgba(255,255,255,0.05)',
              padding: '6px 20px',
              display: 'flex',
              justifyContent: 'center',
              background: 'rgba(10, 13, 19, 0.5)'
            }}
          >
            <GlassTabs
              size="sm"
              items={activeCat.children.map((c) => ({ id: c.path, label: c.label, path: c.path }))}
              activeId={
                activeCat.children.find(
                  (c) => location.pathname === c.path || location.pathname.startsWith(c.path + '/')
                )?.path || activeCat.path
              }
              onChange={(sub) => navigate(sub.path)}
              ariaLabel={`${activeCat.label} sub-navigation`}
            />
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="mobile-menu" style={{ maxHeight: '78vh', overflowY: 'auto' }}>
            {isAuth ? (
              <>
                {AUTH_CATEGORIES.map((cat) => (
                  <div key={cat.id} style={{ marginBottom: '12px' }}>
                    <div style={{ fontSize: '0.68rem', letterSpacing: '0.12em', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '6px' }}>
                      {cat.label}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {cat.children.map((sub) => (
                        <Link
                          key={sub.path}
                          to={sub.path}
                          className="mobile-nav-link"
                          style={{
                            margin: 0,
                            padding: '8px 12px',
                            fontSize: '0.84rem',
                            background: location.pathname === sub.path ? 'rgba(245,158,11,0.18)' : 'rgba(255,255,255,0.04)'
                          }}
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {ACCOUNT_ROUTES.map((a) => (
                    <Link key={a.path} to={a.path} className="mobile-nav-link" style={{ margin: 0, padding: '8px 12px', fontSize: '0.82rem' }}>
                      {a.label}
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={handleLogout}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '8px',
                      background: 'rgba(239,68,68,0.15)',
                      border: '1px solid rgba(239,68,68,0.3)',
                      color: '#fca5a5',
                      fontSize: '0.82rem'
                    }}
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {PUBLIC_NAV_ITEMS.map((item) => (
                  <Link key={item.path} to={item.path} className="mobile-nav-link" style={{ margin: 0 }}>
                    {item.label}
                  </Link>
                ))}
                <Link to="/login" className="mobile-nav-link" style={{ margin: 0 }}>
                  Login
                </Link>
                <Link to="/register" className="mobile-nav-link" style={{ margin: 0, background: 'rgba(245,158,11,0.18)' }}>
                  Get Started
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Breadcrumbs for nested authenticated pages */}
      {breadcrumbs.length > 0 && location.pathname !== '/dashboard' && (
        <nav
          aria-label="Breadcrumb"
          style={{
            position: 'relative',
            zIndex: 2,
            maxWidth: '1400px',
            width: '100%',
            margin: '0 auto',
            padding: '14px 20px 0',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.76rem',
            color: '#94a3b8'
          }}
        >
          {breadcrumbs.map((b, i) => (
            <React.Fragment key={`${b.path}-${i}`}>
              {i > 0 && <ChevronRight size={12} style={{ color: '#475569' }} />}
              {i === breadcrumbs.length - 1 ? (
                <span style={{ color: '#e2e8f0', fontWeight: 600 }}>{b.label}</span>
              ) : (
                <Link to={b.path} style={{ color: '#94a3b8', textDecoration: 'none' }}>
                  {b.label}
                </Link>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}

      {/* Main Content */}
      <main style={{ position: 'relative', zIndex: 2, flex: 1 }}>{children}</main>

      <div style={{ position: 'relative', zIndex: 2 }}>
        <Footer />
      </div>
    </div>
  );
};

export default AppShell;
