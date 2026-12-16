import { useEffect, useMemo, useState } from 'react';
import api from '../api/client';

const PAGE_SIZE = 10;

function getIdentity(value) {
  if (value && typeof value === 'object') {
    return { name: value.name || 'Unknown identity', id: value._id || 'Unavailable' };
  }
  return { name: 'Unknown identity', id: value || 'Unavailable' };
}

export default function AdminHistory() {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/history');
      setLogs(res.data);
    } catch {
      setError('Unable to load the audit trail. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLogs(); }, []);
  const filteredLogs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return logs.filter(log => {
      const identity = getIdentity(log.userId);
      const performer = getIdentity(log.performedBy);
      const matchesAction = actionFilter === 'ALL' || log.action === actionFilter;
      const searchable = [
        identity.name, identity.id, performer.name, performer.id, log.reason, log.action
      ].join(' ').toLowerCase();
      return matchesAction && (!query || searchable.includes(query));
    });
  }, [logs, search, actionFilter]);
  const pageCount = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));
  const visibleLogs = filteredLogs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const firstResult = filteredLogs.length ? (page - 1) * PAGE_SIZE + 1 : 0;
  const lastResult = Math.min(page * PAGE_SIZE, filteredLogs.length);
  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  return (
    <main className="page-shell">
      <header className="page-heading">
        <div>
          <p className="eyebrow"><span className="eyebrow-dot" /> Administration / audit</p>
          <h1>Access history</h1>
          <p className="page-description">Trace authorization changes with a clear, searchable audit trail.</p>
        </div>
        <div className="live-indicator"><span className="live-dot" /> AUDIT TRAIL</div>
      </header>

      <section className="glass glass-card">
        <div className="section-title">
          <div>
            <h2>Authorization events</h2>
            <span className="section-kicker">GRANTS &amp; REVOCATIONS</span>
          </div>
          <span className="role-chip">{filteredLogs.length} events</span>
        </div>
        <div className="directory-toolbar">
          <label className="search-field">
            <span className="visually-hidden">Search audit events</span>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.7" />
              <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            <input
              aria-label="Search audit events"
              placeholder="Search name, user ID, reason"
              value={search}
              onChange={event => { setSearch(event.target.value); setPage(1); }}
            />
          </label>
          <label className="filter-select">
            <span className="visually-hidden">Filter by action</span>
            <select
              aria-label="Filter by action"
              value={actionFilter}
              onChange={event => { setActionFilter(event.target.value); setPage(1); }}
            >
              <option value="ALL">All actions</option>
              <option value="GRANTED">Granted</option>
              <option value="REVOKED">Revoked</option>
            </select>
          </label>
          <button type="button" className="button button-quiet refresh-button" disabled={loading} onClick={fetchLogs}>
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
        {error && <div className="inline-error" role="alert">{error}</div>}

        <div className="table-wrap history-table">
          <table>
            <thead>
              <tr><th>User</th><th>Action</th><th>Reason</th><th>Performed by</th><th>Date</th></tr>
            </thead>
            <tbody>
              {visibleLogs.map(log => {
                const identity = getIdentity(log.userId);
                const performer = getIdentity(log.performedBy);
                return <tr key={log._id}>
                  <td>
                    <div className="table-primary">{identity.name}</div>
                    <div className="table-secondary identity-id">ID <span>{identity.id}</span></div>
                  </td>
                  <td><span className={`status-chip ${log.action === 'GRANTED' ? 'status-active' : 'status-revoked'}`}>{log.action}</span></td>
                  <td>{log.reason || '—'}</td>
                  <td>
                    <div className="table-primary">{performer.name}</div>
                    <div className="table-secondary identity-id">ID <span>{performer.id}</span></div>
                  </td>
                  <td>{new Date(log.createdAt).toLocaleString()}</td>
                </tr>;
              })}
              {!loading && !error && visibleLogs.length === 0 && (
                <tr><td className="empty-state" colSpan="5">No access events match these filters.</td></tr>
              )}
              {loading && <tr><td className="empty-state" colSpan="5">Loading audit events…</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <span className="pagination-summary">
            {loading ? 'Loading records…' : `Showing ${firstResult}–${lastResult} of ${filteredLogs.length} events`}
          </span>
          <div className="pagination-actions" aria-label="Audit log pages">
            <button className="button button-quiet" disabled={page <= 1 || loading} onClick={() => setPage(current => current - 1)}>Previous</button>
            <span className="pagination-page">Page {page} of {pageCount}</span>
            <button className="button button-quiet" disabled={page >= pageCount || loading} onClick={() => setPage(current => current + 1)}>Next</button>
          </div>
        </div>
      </section>
    </main>
  );
}
