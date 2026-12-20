import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminHeader from '../../components/AdminHeader.jsx';
import ImagePreviewModal from '../../components/ImagePreviewModal.jsx';
import { fetchApplications } from '../../api/http.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { formatPhone, formatDate } from '@ipa/shared';

export default function ApplicationList() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { logout } = useAuth();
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
      setDebouncedSearch(searchName.trim());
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
        setError(err.message || 'Failed to load applications. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page, logout, navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleClearSearch() {
    setSearchName('');
    setDebouncedSearch('');
    setPage(1);
  }

  return (
    <>
      <AdminHeader />
      <div className="page page--admin" style={{ maxWidth: '1200px' }}>
        <div className="form-body" style={{ padding: '1.5rem' }}>
          {/* Top Title & Search Count */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h2 className="form-section__title" style={{ margin: 0, border: 'none', padding: 0 }}>
                {debouncedSearch ? t('searchResultsTitle') : t('submittedAppsTitle')}
              </h2>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span>
                  {debouncedSearch
                    ? `${t('foundMatchingPrefix')} ${totalCount} ${t('foundMatchingSuffix')} "${debouncedSearch}"`
                    : `${t('totalAppsPrefix')} ${totalCount} ${t('totalAppsSuffix')}`}
                </span>
                {debouncedSearch && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="btn btn--outline"
                    style={{ fontSize: '0.74rem', padding: '0.15rem 0.5rem', height: 'auto' }}
                  >
                    {t('clearFilter')}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Error Alert with Retry */}
          {error && (
            <div className="alert alert--error" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div>{error}</div>
              <button
                type="button"
                onClick={loadData}
                className="btn btn--outline"
                style={{ fontSize: '0.78rem', padding: '0.25rem 0.6rem' }}
              >
                {t('retry')}
              </button>
            </div>
          )}

          {/* Search Box */}
          <div className="field" style={{ marginBottom: '1.25rem', position: 'relative' }}>
            <input
              type="search"
              className="field__input"
              placeholder={t('searchPlaceholder')}
              value={searchName}
              onChange={e => setSearchName(e.target.value)}
              aria-label={t('searchPlaceholder')}
              style={{ paddingLeft: '2.4rem', paddingRight: searchName ? '2.4rem' : '0.85rem' }}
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
            {searchName && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search input"
                style={{
                  position: 'absolute',
                  right: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  padding: '0.2rem'
                }}
              >
                ✕
              </button>
            )}
          </div>

          {/* Content States: Loading / Empty / Data */}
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
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </div>
              <p style={{ fontWeight: 600, color: 'var(--secondary)', margin: '0.25rem 0' }}>
                {debouncedSearch ? t('noSearchMatch') : t('noAppsYet')}
              </p>
              {debouncedSearch ? (
                <div style={{ marginTop: '0.75rem' }}>
                  <p className="text-muted" style={{ fontSize: '0.82rem', marginBottom: '0.5rem' }}>
                    No applications found matching "{debouncedSearch}".
                  </p>
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="btn btn--outline"
                    style={{ fontSize: '0.8rem', padding: '0.35rem 0.85rem' }}
                  >
                    {t('clearSearch')}
                  </button>
                </div>
              ) : (
                <p className="text-muted" style={{ fontSize: '0.82rem' }}>
                  {t('noAppsHint')}
                </p>
              )}
            </div>
          ) : (
            <>
              {/* Responsive Applications Table (transforms into cards on mobile <=640px) */}
              <div className="admin-table-wrapper" style={{ overflowX: 'auto' }}>
                <table className="review-table admin-table" style={{ fontSize: '0.88rem', width: '100%' }}>
                  <thead>
                    <tr>
                      <th style={{ width: '52px', textAlign: 'center' }}>{t('colPhoto')}</th>
                      <th style={{ whiteSpace: 'nowrap' }}>{t('colSrNo')}</th>
                      <th>{t('colName')}</th>
                      <th style={{ whiteSpace: 'nowrap' }}>{t('colContact')}</th>
                      <th style={{ whiteSpace: 'nowrap' }}>{t('colDate')}</th>
                      <th style={{ textAlign: 'center', whiteSpace: 'nowrap', width: '90px' }}>{t('colAction')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map(app => (
                      <tr key={app.id}>
                        <td data-label="Photo" style={{ textAlign: 'center', verticalAlign: 'middle', padding: '0.4rem 0.5rem' }}>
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
                                width: '38px',
                                height: '38px',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                border: '1.5px solid var(--primary-border)',
                                boxShadow: 'var(--shadow-sm)'
                              }}
                            />
                            <span
                              style={{
                                display: 'none',
                                width: '38px',
                                height: '38px',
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
                        <td data-label="S.R. No." style={{ fontWeight: 600, fontFamily: 'var(--font-mono)', color: 'var(--secondary)', whiteSpace: 'nowrap' }}>
                          {app.srNo}
                        </td>
                        <td data-label="Name" style={{ fontWeight: 500 }}>
                          {app.fullName}
                        </td>
                        <td data-label="Contact No." style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                          {formatPhone(app.contactNo)}
                        </td>
                        <td data-label="Date" style={{ fontSize: '0.82rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                          {formatDate(app.createdAt)}
                        </td>
                        <td data-label="Action" style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                          <Link
                            to={`/admin/applications/${app.id}`}
                            className="btn btn--primary"
                            style={{ padding: '0.35rem 0.85rem', fontSize: '0.78rem', whiteSpace: 'nowrap' }}
                          >
                            {t('viewBtn')}
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Paging State */}
              {totalPages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <button
                    type="button"
                    className="btn btn--outline"
                    disabled={page <= 1}
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    style={{ fontSize: '0.82rem', padding: '0.35rem 0.85rem' }}
                    aria-label="Go to previous page"
                  >
                    {t('prevPage')}
                  </button>
                  <span className="text-muted" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
                    {t('pageLabel')} {page} {t('ofLabel')} {totalPages} ({totalCount})
                  </span>
                  <button
                    type="button"
                    className="btn btn--outline"
                    disabled={page >= totalPages}
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    style={{ fontSize: '0.82rem', padding: '0.35rem 0.85rem' }}
                    aria-label="Go to next page"
                  >
                    {t('nextPage')}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Preview Modal */}
      {previewModal && (
        <ImagePreviewModal
          src={previewModal.src}
          title={previewModal.title}
          onClose={() => setPreviewModal(null)}
        />
      )}
    </>
  );
}
