import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Bug, HelpCircle, Lightbulb, MessageSquare, ShieldCheck } from 'lucide-react';
import FullstopButton from '../components/scrolltide/FullstopButton';
import RimeSurface from '../components/scrolltide/RimeSurface';
import { pageTransitionVariants } from '../motion/motionConfig';

/**
 * ContactPage — Scrolltide (#s-contact-column) two-column composition:
 * Left: Bold two-word headline over a subtle dotted grid.
 * Right: Color-bloom lit support channels & validated System transmission form.
 */
const ContactPage = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    category: 'general',
    subject: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [ticket, setTicket] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const user = (() => {
        try {
          return JSON.parse(localStorage.getItem('user'));
        } catch {
          return null;
        }
      })();
      const config = user?.token
        ? { headers: { Authorization: `Bearer ${user.token}` } }
        : {};
      const res = await axios.post('/api/contact', form, config);
      setTicket(res.data);
      toast.success(res.data.message || 'Support request submitted.');
      setForm({ name: '', email: '', category: 'general', subject: '', message: '' });
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to submit support request.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{
        maxWidth: '1240px',
        margin: '0 auto',
        padding: '44px 20px 80px'
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '36px',
          alignItems: 'stretch',
          borderRadius: '22px',
          padding: 'clamp(24px, 4vw, 48px)',
          background: 'rgba(10, 13, 19, 0.9)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* LEFT COLUMN: Bold two-word headline over dotted grid */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '32px' }}>
          <div>
            <h1
              style={{
                fontSize: 'clamp(2.8rem, 5vw, 4.2rem)',
                fontWeight: 700,
                lineHeight: 0.98,
                letterSpacing: '-0.03em',
                color: '#f8fafc',
                margin: 0
              }}
            >
              Say
              <br />
              hello.
            </h1>

            {/* Dotted Matrix Signature from Contact Column */}
            <div
              aria-hidden="true"
              style={{
                marginTop: '28px',
                height: '110px',
                backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.32) 1.5px, transparent 1.5px)',
                backgroundSize: '18px 18px'
              }}
            />
          </div>

          <div>
            <div style={{ fontSize: '1.65rem', fontWeight: 700, color: 'rgba(248,250,252,0.52)', lineHeight: 1.2 }}>
              Tell us what
              <br />
              you’re building.
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '24px' }}>
              {[
                { icon: Bug, title: 'Bug Reports', desc: 'Quest, timer, or UI issues' },
                { icon: Lightbulb, title: 'Feature Ideas', desc: 'New dungeons & analytics' },
                { icon: ShieldCheck, title: 'Account Support', desc: 'Auth & profile assistance' },
                { icon: HelpCircle, title: 'General Inquiry', desc: 'Guilds & platform questions' }
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    style={{
                      padding: '12px',
                      borderRadius: '10px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.07)'
                    }}
                  >
                    <Icon size={15} style={{ color: '#38bdf8', marginBottom: '6px' }} />
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#f8fafc' }}>{item.title}</div>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '2px' }}>{item.desc}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Color-bloom lit submission panel */}
        <div style={{ position: 'relative' }}>
          {/* Soft multi-tone color bloom */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: '15%',
              right: '-10%',
              width: '260px',
              height: '260px',
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(56,189,248,0.28) 0%, rgba(245,158,11,0.22) 45%, rgba(168,85,247,0.18) 75%, transparent 100%)',
              filter: 'blur(42px)',
              pointerEvents: 'none'
            }}
          />

          <RimeSurface
            style={{
              position: 'relative',
              zIndex: 2,
              borderRadius: '16px',
              padding: '26px',
              background: 'rgba(15, 19, 27, 0.88)',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
              <MessageSquare size={16} style={{ color: '#f59e0b' }} />
              <span style={{ fontSize: '0.78rem', letterSpacing: '0.1em', fontWeight: 700, color: '#cbd5e1', textTransform: 'uppercase' }}>
                Direct System Transmission
              </span>
            </div>

            {ticket ? (
              <div
                style={{
                  padding: '20px',
                  borderRadius: '12px',
                  background: 'rgba(16, 185, 129, 0.12)',
                  border: '1px solid rgba(16, 185, 129, 0.4)'
                }}
              >
                <div style={{ fontWeight: 700, color: '#6ee7b7', marginBottom: '6px' }}>
                  Transmission Confirmed
                </div>
                <p style={{ fontSize: '0.86rem', color: '#e2e8f0', margin: 0 }}>
                  {ticket.message} Ticket Reference: <code>{ticket.ticketId}</code>
                </p>
                <div style={{ marginTop: '14px' }}>
                  <FullstopButton variant="ghost" size="sm" onClick={() => setTicket(null)}>
                    Send Another Message
                  </FullstopButton>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {errorMsg && (
                  <div
                    role="alert"
                    style={{
                      padding: '9px 12px',
                      borderRadius: '8px',
                      background: 'rgba(239,68,68,0.15)',
                      border: '1px solid rgba(239,68,68,0.4)',
                      color: '#fca5a5',
                      fontSize: '0.8rem'
                    }}
                  >
                    {errorMsg}
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label htmlFor="contact-name" style={{ display: 'block', fontSize: '0.74rem', color: '#94a3b8', marginBottom: '5px' }}>
                      Hunter Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your name"
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: 'rgba(7, 9, 13, 0.8)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        color: '#f8fafc',
                        fontSize: '0.86rem'
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" style={{ display: 'block', fontSize: '0.74rem', color: '#94a3b8', marginBottom: '5px' }}>
                      Reply Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@domain.com"
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: 'rgba(7, 9, 13, 0.8)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        color: '#f8fafc',
                        fontSize: '0.86rem'
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '12px' }}>
                  <div>
                    <label htmlFor="contact-cat" style={{ display: 'block', fontSize: '0.74rem', color: '#94a3b8', marginBottom: '5px' }}>
                      Category
                    </label>
                    <select
                      id="contact-cat"
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: 'rgba(7, 9, 13, 0.9)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        color: '#f8fafc',
                        fontSize: '0.86rem'
                      }}
                    >
                      <option value="general">General</option>
                      <option value="bug">Bug Report</option>
                      <option value="feature">Feature Request</option>
                      <option value="account">Account Support</option>
                      <option value="feedback">Feedback</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="contact-subject" style={{ display: 'block', fontSize: '0.74rem', color: '#94a3b8', marginBottom: '5px' }}>
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      required
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="Brief summary"
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: 'rgba(7, 9, 13, 0.8)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        color: '#f8fafc',
                        fontSize: '0.86rem'
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-msg" style={{ display: 'block', fontSize: '0.74rem', color: '#94a3b8', marginBottom: '5px' }}>
                    Message
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Describe your question, bug, or feature idea..."
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      background: 'rgba(7, 9, 13, 0.8)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      color: '#f8fafc',
                      fontSize: '0.86rem',
                      resize: 'vertical'
                    }}
                  />
                </div>

                <FullstopButton type="submit" variant="light" loading={submitting} style={{ width: '100%', marginTop: '4px' }}>
                  {submitting ? 'Transmitting...' : 'Send Transmission'}
                </FullstopButton>
              </form>
            )}
          </RimeSurface>
        </div>
      </div>
    </motion.div>
  );
};

export default ContactPage;
