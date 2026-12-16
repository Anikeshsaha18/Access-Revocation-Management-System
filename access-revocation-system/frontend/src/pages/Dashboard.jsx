import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

function getStatusClass(status = '') {
  return `status-${status.toLowerCase().replace('_', '-')}`;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    if (user?.accessStatus === 'ACTIVE') {
      api.get('/user/resource').then(res => setData(res.data)).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const accessStatus = user?.accessStatus || 'UNKNOWN';
  const statusClass = getStatusClass(accessStatus);
  const time = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(currentTime);

  return (
    <main className="page-shell">
      <header className="page-heading">
        <div>
          <p className="eyebrow"><span className="eyebrow-dot" /> Identity &amp; access</p>
          <h1>Good to see you, {user?.name?.split(' ')[0] || 'there'}.</h1>
          <p className="page-description">Your access posture and protected resources, in one place.</p>
        </div>
        <div className="live-indicator"><span className="live-dot" /> LIVE <span aria-hidden="true">·</span> {time}</div>
      </header>

      <section className="metric-grid" aria-label="Account overview">
        <article className="glass glass-card metric-card">
          <div className="metric-top">
            <span className="metric-label">Access status</span>
            <span className="metric-symbol" aria-hidden="true">◈</span>
          </div>
          <p className={`metric-value ${statusClass}`}>{accessStatus.replace('_', ' ')}</p>
          <span className="metric-foot">Current authorization state</span>
        </article>
        <article className="glass glass-card metric-card">
          <div className="metric-top">
            <span className="metric-label">Identity role</span>
            <span className="metric-symbol" aria-hidden="true">⌘</span>
          </div>
          <p className="metric-value">{user?.role || '—'}</p>
          <span className="metric-foot">Assigned account permissions</span>
        </article>
        <article className="glass glass-card metric-card">
          <div className="metric-top">
            <span className="metric-label">Session time</span>
            <span className="metric-symbol" aria-hidden="true">◷</span>
          </div>
          <p className="metric-value">{time}</p>
          <span className="metric-foot">Local system time · live</span>
        </article>
      </section>

      <section className="dashboard-grid">
        <article className="glass glass-card">
          <div className="section-title">
            <h2>Identity profile</h2>
            <span className="section-kicker">ACCOUNT DETAILS</span>
          </div>
          <div className="identity-list">
            <div className="identity-row">
              <span className="identity-label">Full name</span>
              <span className="identity-value">{user?.name || '—'}</span>
            </div>
            <div className="identity-row">
              <span className="identity-label">Email address</span>
              <span className="identity-value">{user?.email || '—'}</span>
            </div>
            <div className="identity-row">
              <span className="identity-label">Account role</span>
              <span className="role-chip">{user?.role || 'UNKNOWN'}</span>
            </div>
            <div className="identity-row">
              <span className="identity-label">Access state</span>
              <span className={`status-chip ${statusClass}`}><span className="live-dot" />{accessStatus.replace('_', ' ')}</span>
            </div>
          </div>
          {accessStatus === 'REVOKED' && (
            <div className="access-alert">Your access has been revoked. Contact an administrator if you believe this is an error.</div>
          )}
          {accessStatus === 'NOT_GRANTED' && (
            <div className="access-alert warning">Your access is awaiting approval. An administrator must grant access before protected resources are available.</div>
          )}
        </article>

        <article className="glass glass-card system-card">
          <div className="section-title">
            <h2>Access gateway</h2>
            <span className="section-kicker">POLICY ENGINE</span>
          </div>
          <div>
            <div className="system-visual" aria-hidden="true">
              <div className="system-core">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M12 3 19 6v5c0 4.7-2.9 8-7 10-4.1-2-7-5.3-7-10V6l7-3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                  <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
            <p className="system-caption">
              <strong>{accessStatus === 'ACTIVE' ? 'Policy checks passed' : 'Access restricted'}</strong>
              {accessStatus === 'ACTIVE'
                ? 'Your account currently meets the access policy for protected resources.'
                : 'Protected resources remain unavailable until access is approved.'}
            </p>
          </div>
        </article>
      </section>

      {data && (
        <section className="glass glass-card resource-card">
          <span className="resource-label"><span className="live-dot" /> Protected resource · authorized</span>
          <p className="resource-copy">{data.data}</p>
        </section>
      )}
    </main>
  );
}