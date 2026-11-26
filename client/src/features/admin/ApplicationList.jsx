import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SiteHeader from '../../components/SiteHeader.jsx';
import { fetchApplications, logoutAdmin, getMe } from '../../api/http.js';

export default function ApplicationList() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [searchName, setSearchName] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Check authentication
  useEffect(() => {
    getMe().catch(() => {
      navigate('/admin/login');
    });
  }, [navigate]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchName);
      setPage(1); // reset to page 1 on new search
    }, 300);
    return () => clearTimeout(timer);
  }, [searchName]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchApplications({ name: debouncedSearch, page, limit: 15 });
      setApplications(data.applications);
      setTotalPages(data.totalPages);
      setTotalCount(data.total);
    } catch (err) {
      if (err.status === 401) {
        navigate('/admin/login');
      } else {
        setError(err.message || 'Failed to load applications.');
      }
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page, navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleLogout() {
    try {
      await logoutAdmin();
      sessionStorage.removeItem('adminCsrfToken');
      navigate('/admin/login');
    } catch {
      navigate('/admin/login');
    }
  }

  function formatDate(isoString) {
    if (!isoString) return '—';
    const date = new Date(isoString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  return (
    <div className="page" style={{ maxWidth: '850px' }}>
      <SiteHeader />
      <div className="form-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 className="form-section__title" style={{ margin: 0, border: 'none' }}>
            Submitted Applications ({totalCount})
          </h2>
          <button className="btn btn--outline" style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem' }} onClick={handleLogout}>
            Log Out
          </button>
        </div>

        {error && <div className="alert alert--error">{error}</div>}

        <div className="field" style={{ marginBottom: '1rem' }}>
          <input
            type="search"
            className="field__input"
            placeholder="Search by applicant name…"
            value={searchName}
            onChange={e => setSearchName(e.target.value)}
            aria-label="Search by applicant name"
          />
        </div>

        {loading ? (
          <div className="text-center" style={{ padding: '2rem' }}>
            <span className="spinner" style={{ borderColor: 'var(--navy)', borderTopColor: 'transparent' }} />
            <p className="text-muted mt-1">Loading applications…</p>
          </div>
        ) : applications.length === 0 ? (
          <div className="alert alert--info text-center" style={{ padding: '2rem' }}>
            {debouncedSearch ? 'No applications match your search.' : 'No applications submitted yet.'}
          </div>
        ) : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table className="review-table" style={{ fontSize: '0.85rem' }}>
                <thead>
                  <tr>
                    <th>S.R. No.</th>
                    <th>Name</th>
                    <th>Contact No.</th>
                    <th>Date</th>
                    <th style={{ textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map(app => (
                    <tr key={app.id}>
                      <td style={{ fontWeight: 600, color: 'var(--navy)' }}>{app.srNo}</td>
                      <td>{app.fullName}</td>
                      <td>{app.contactNo}</td>
                      <td>{formatDate(app.createdAt)}</td>
                      <td style={{ textAlign: 'center' }}>
                        <Link to={`/admin/applications/${app.id}`} className="btn btn--primary" style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}>
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                <button
                  className="btn btn--outline"
                  disabled={page <= 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}
                >
                  ← Previous
                </button>
                <span className="text-muted">
                  Page {page} of {totalPages}
                </span>
                <button
                  className="btn btn--outline"
                  disabled={page >= totalPages}
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
