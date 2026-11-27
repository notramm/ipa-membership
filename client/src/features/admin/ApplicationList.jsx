import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SiteHeader from '../../components/SiteHeader.jsx';
import ImagePreviewModal from '../../components/ImagePreviewModal.jsx';
import { fetchApplications } from '../../api/http.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function ApplicationList() {
  const navigate = useNavigate();
  const { logout, admin } = useAuth();
  const [applications, setApplications] = useState([]);
  const [searchName, setSearchName] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [previewModal, setPreviewModal] = useState(null);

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
        await logout();
        navigate('/admin/login', { replace: true });
      } else {
        setError(err.message || 'Failed to load applications.');
      }
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page, logout, navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleLogout() {
    await logout();
    navigate('/admin/login', { replace: true });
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
    <div className="page" style={{ maxWidth: '880px' }}>
      <SiteHeader />
      <div className="form-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h2 className="form-section__title" style={{ margin: 0, border: 'none', padding: 0 }}>
              Submitted Applications ({totalCount})
            </h2>
            <p className="text-muted" style={{ fontSize: '0.8rem', marginTop: '0.15rem' }}>
              Archive records & verification registry {admin?.email ? `• Logged in as ${admin.email}` : ''}
            </p>
          </div>
          <button
            className="btn btn--outline"
            style={{ fontSize: '0.8rem', padding: '0.35rem 0.8rem' }}
            onClick={handleLogout}
          >
            Log Out
          </button>
        </div>

        {error && <div className="alert alert--error">{error}</div>}

        <div className="field" style={{ marginBottom: '1.25rem', position: 'relative' }}>
          <input
            type="search"
            className="field__input"
            placeholder="Search by applicant name…"
            value={searchName}
            onChange={e => setSearchName(e.target.value)}
            aria-label="Search by applicant name"
            style={{ paddingLeft: '2.4rem' }}
          />
          <div
            style={{
              position: 'absolute',
              left: '0.8rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
              pointerEvents: 'none',
              display: 'flex'
            }}
            aria-hidden="true"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '0.5rem 0 1.5rem' }}>
            <div className="skeleton skeleton-table-row" />
            <div className="skeleton skeleton-table-row" />
            <div className="skeleton skeleton-table-row" />
          </div>
        ) : applications.length === 0 ? (
          <div className="alert alert--info text-center" style={{ padding: '2.5rem 1rem' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                background: 'var(--primary-tint)',
                color: 'var(--secondary)',
                marginBottom: '0.5rem'
              }}
              aria-hidden="true"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
            </div>
            <p style={{ fontWeight: 600, color: 'var(--secondary)', margin: '0.25rem 0' }}>
              {debouncedSearch ? 'No applications match your search.' : 'No applications submitted yet.'}
            </p>
            {debouncedSearch && (
              <p className="text-muted" style={{ fontSize: '0.8rem' }}>
                Try adjusting the spelling or clear the search query.
              </p>
            )}
          </div>
        ) : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table className="review-table" style={{ fontSize: '0.88rem' }}>
                <thead>
                  <tr>
                    <th style={{ width: '48px', textAlign: 'center' }}>Photo</th>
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
                      <td style={{ textAlign: 'center', verticalAlign: 'middle', padding: '0.4rem 0.5rem' }}>
                        <button
                          type="button"
                          onClick={() => setPreviewModal({
                            src: `/api/v1/admin/applications/${app.id}/files/PHOTO`,
                            title: `${app.fullName} — Photo Preview`
                          })}
                          title={`Preview photograph of ${app.fullName}`}
                          aria-label={`Preview photograph of ${app.fullName}`}
                          style={{
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: '50%'
                          }}
                        >
                          <img
                            src={`/api/v1/admin/applications/${app.id}/files/PHOTO`}
                            alt={app.fullName}
                            onError={e => {
                              e.currentTarget.style.display = 'none';
                              if (e.currentTarget.nextSibling) {
                                e.currentTarget.nextSibling.style.display = 'inline-flex';
                              }
                            }}
                            style={{
                              width: '36px',
                              height: '36px',
                              borderRadius: '50%',
                              objectFit: 'cover',
                              border: '1.5px solid var(--primary-border)',
                              boxShadow: 'var(--shadow-sm)'
                            }}
                          />
                          <span
                            style={{
                              display: 'none',
                              width: '36px',
                              height: '36px',
                              borderRadius: '50%',
                              background: 'var(--bg-subtle)',
                              border: '1px solid var(--border)',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'var(--text-muted)'
                            }}
                          >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                              <circle cx="12" cy="7" r="4" />
                            </svg>
                          </span>
                        </button>
                      </td>
                      <td style={{ fontWeight: 600, fontFamily: 'var(--font-mono)', color: 'var(--secondary)' }}>
                        {app.srNo}
                      </td>
                      <td style={{ fontWeight: 500 }}>{app.fullName}</td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>{app.contactNo}</td>
                      <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{formatDate(app.createdAt)}</td>
                      <td style={{ textAlign: 'center' }}>
                        <Link
                          to={`/admin/applications/${app.id}`}
                          className="btn btn--primary"
                          style={{ padding: '0.3rem 0.75rem', fontSize: '0.78rem' }}
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.25rem' }}>
                <button
                  className="btn btn--outline"
                  disabled={page <= 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  style={{ fontSize: '0.82rem', padding: '0.35rem 0.85rem' }}
                >
                  ← Previous
                </button>
                <span className="text-muted" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
                  Page {page} of {totalPages}
                </span>
                <button
                  className="btn btn--outline"
                  disabled={page >= totalPages}
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  style={{ fontSize: '0.82rem', padding: '0.35rem 0.85rem' }}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {previewModal && (
        <ImagePreviewModal
          src={previewModal.src}
          title={previewModal.title}
          onClose={() => setPreviewModal(null)}
        />
      )}
    </div>
  );
}
