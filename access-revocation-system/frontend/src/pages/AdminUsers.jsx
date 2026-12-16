import { useEffect, useMemo, useState } from 'react';
import api from '../api/client';

const PAGE_SIZE = 8;

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [savingUserId, setSavingUserId] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data);
    } catch {
      setError('Unable to load the identity directory. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { fetchUsers(); }, []);

  const grant = async (id) => {
    setSavingUserId(id);
    setError('');
    try {
      await api.put(`/admin/users/${id}/grant`, { reason: 'Approved by admin' });
      await fetchUsers();
    } catch {
      setError('Unable to update access. Please try again.');
    } finally {
      setSavingUserId('');
    }
  };

  const revoke = async (id) => {
    const reason = prompt('Reason for revocation:');
    if (reason === null) return;
    setSavingUserId(id);
    setError('');
    try {
      await api.put(`/admin/users/${id}/revoke`, { reason });
      await fetchUsers();
    } catch {
      setError('Unable to update access. Please try again.');
    } finally {
      setSavingUserId('');
    }
  };

  const activeUsers = users.filter(user => user.accessStatus === 'ACTIVE').length;
  const pendingUsers = users.filter(user => user.accessStatus === 'NOT_GRANTED').length;
  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter(user => {
      const matchesStatus = statusFilter === 'ALL' || user.accessStatus === statusFilter;
      const matchesSearch = !query || [user.name, user._id]
        .some(value => String(value || '').toLowerCase().includes(query));
      return matchesStatus && matchesSearch;
    });
  }, [users, search, statusFilter]);
  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const visibleUsers = filteredUsers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const firstResult = filteredUsers.length ? (page - 1) * PAGE_SIZE + 1 : 0;
  const lastResult = Math.min(page * PAGE_SIZE, filteredUsers.length);
  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  return (
    <main className="page-shell">
      <header className="page-heading">
        <div>
          <p className="eyebrow"><span className="eyebrow-dot" /> Administration / identities</p>
          <h1>Identity control</h1>
          <p className="page-description">Review account access and manage authorization in one place.</p>
        </div>
        <div className="live-indicator"><span className="live-dot" /> ACCESS CONTROL</div>
      </header>

      <section className="metric-grid" aria-label="Identity counts">
        <article className="glass glass-card metric-card">
          <div className="metric-top"><span className="metric-label">Directory identities</span><span className="metric-symbol">◎</span></div>
          <p className="metric-value">{users.length}</p>
          <span className="metric-foot">Accounts in the current directory</span>
        </article>
        <article className="glass glass-card metric-card">
          <div className="metric-top"><span className="metric-label">Active access</span><span className="metric-symbol">◈</span></div>
          <p className="metric-value status-active">{activeUsers}</p>
          <span className="metric-foot">Identities with granted access</span>
        </article>
        <article className="glass glass-card metric-card">
          <div className="metric-top"><span className="metric-label">Awaiting approval</span><span className="metric-symbol">◷</span></div>
          <p className="metric-value status-not-granted">{pendingUsers}</p>
          <span className="metric-foot">Identities not yet granted access</span>
        </article>
      </section>

      <section className="glass glass-card">
        <div className="section-title">
          <div>
            <h2>Access directory</h2>
            <span className="section-kicker">IDENTITY &amp; POLICY STATUS</span>
          </div>
          <div className="section-title-actions">
            <button type="button" className="button button-quiet refresh-button" disabled={loading} onClick={fetchUsers}>
              {loading ? 'Refreshing…' : 'Refresh'}
            </button>
            <span className="role-chip">{users.length} accounts</span>
          </div>
        </div>
        <div className="directory-toolbar">
          <label className="search-field">
            <span className="visually-hidden">Search by name or user ID</span>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.7" />
              <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            <input
              aria-label="Search by name or user ID"
              placeholder="Search name or user ID"
              value={search}
              onChange={event => { setSearch(event.target.value); setPage(1); }}
            />
          </label>
          <label className="filter-select">
            <span className="visually-hidden">Filter by access status</span>
            <select
              aria-label="Filter by access status"
              value={statusFilter}
              onChange={event => { setStatusFilter(event.target.value); setPage(1); }}
            >
              <option value="ALL">All access states</option>
              <option value="ACTIVE">Active</option>
              <option value="NOT_GRANTED">Awaiting approval</option>
              <option value="REVOKED">Revoked</option>
            </select>
          </label>
        </div>
        {error && <div className="inline-error" role="alert">{error}</div>}
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Identity</th><th>Role</th><th>Access state</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {visibleUsers.map(user => (
                <tr key={user._id}>
                  <td>
                    <div className="table-primary">{user.name}</div>
                    <div className="table-secondary identity-id">ID <span>{user._id}</span></div>
                  </td>
                  <td><span className="role-chip">{user.role}</span></td>
                  <td><span className={`status-chip status-${user.accessStatus?.toLowerCase().replace('_', '-')}`}>{user.accessStatus?.replace('_', ' ')}</span></td>
                  <td>
                    {user.role === 'USER' && (
                      <div className="table-actions">
                        {user.accessStatus !== 'ACTIVE' && (
                          <button className="button button-grant" disabled={savingUserId === user._id} onClick={() => grant(user._id)}>
                            {savingUserId === user._id ? 'Updating…' : 'Grant access'}
                          </button>
                        )}
                        {user.accessStatus === 'ACTIVE' && (
                          <button className="button button-revoke" disabled={savingUserId === user._id} onClick={() => revoke(user._id)}>
                            {savingUserId === user._id ? 'Updating…' : 'Revoke'}
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {!loading && !error && visibleUsers.length === 0 && (
                <tr><td className="empty-state" colSpan="4">
                  {users.length === 0 ? 'No identities found in the directory.' : 'No identities match your search.'}
                </td></tr>
              )}
              {loading && <tr><td className="empty-state" colSpan="4">Loading identity directory…</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <span className="pagination-summary">
            {loading ? 'Loading records…' : `Showing ${firstResult}–${lastResult} of ${filteredUsers.length} identities`}
          </span>
          <div className="pagination-actions" aria-label="Directory pages">
            <button className="button button-quiet" disabled={page <= 1 || loading} onClick={() => setPage(current => current - 1)}>Previous</button>
            <span className="pagination-page">Page {page} of {pageCount}</span>
            <button className="button button-quiet" disabled={page >= pageCount || loading} onClick={() => setPage(current => current + 1)}>Next</button>
          </div>
        </div>
      </section>
    </main>
  );
}
