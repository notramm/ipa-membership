import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import AdminHeader from '../../components/AdminHeader.jsx';
import ImagePreviewModal from '../../components/ImagePreviewModal.jsx';
import { formatPhone, formatDate, formatSex, formatAadhar } from '@ipa/shared';
import { useLanguage } from '../../context/LanguageContext.jsx';
import {
  fetchApplicationDetail,
  revealApplicationPan,
  deleteApplication,
  getCsrfToken
} from '../../api/http.js';

export default function ApplicationDetail() {
  const { t } = useLanguage();
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [revealedPan, setRevealedPan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [revealing, setRevealing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [previewModal, setPreviewModal] = useState(null);
  const [photoError, setPhotoError] = useState(false);
  const [sigError, setSigError] = useState(false);
  const [aadharError, setAadharError] = useState(false);
  const [panImgError, setPanImgError] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchApplicationDetail(id);
        setApp(data);
      } catch (err) {
        if (err.status === 401) {
          navigate('/admin/login');
        } else {
          setError(err.message || 'Failed to load application details.');
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, navigate]);

  async function handleRevealPan() {
    setRevealing(true);
    try {
      let csrfToken = sessionStorage.getItem('adminCsrfToken');
      if (!csrfToken) {
        csrfToken = await getCsrfToken();
        sessionStorage.setItem('adminCsrfToken', csrfToken);
      }
      const data = await revealApplicationPan(id, csrfToken);
      setRevealedPan(data.pan || '—');
    } catch (err) {
      alert(`Could not reveal PAN: ${err.message}`);
    } finally {
      setRevealing(false);
    }
  }

  async function handleDeleteConfirm() {
    setDeleting(true);
    try {
      let csrfToken = sessionStorage.getItem('adminCsrfToken');
      if (!csrfToken) {
        csrfToken = await getCsrfToken();
        sessionStorage.setItem('adminCsrfToken', csrfToken);
      }
      await deleteApplication(id, csrfToken);
      navigate('/admin/applications');
    } catch (err) {
      alert(`Delete failed: ${err.message}`);
      setDeleting(false);
      setShowDeleteModal(false);
    }
  }

  if (loading) {
    return (
      <>
        <AdminHeader />
        <div className="page page--admin font-outfit" style={{ maxWidth: '1200px' }}>
          <div className="form-body" style={{ padding: '2rem 1.5rem' }}>
            <div className="skeleton" style={{ height: '70px', marginBottom: '1.5rem' }} />
            <div className="skeleton" style={{ height: '220px', marginBottom: '1.5rem' }} />
            <div className="skeleton" style={{ height: '180px' }} />
          </div>
        </div>
      </>
    );
  }

  if (error || !app) {
    return (
      <>
        <AdminHeader />
        <div className="page page--admin font-outfit" style={{ maxWidth: '1200px' }}>
          <div className="form-body">
            <div className="alert alert--error">{error || 'Application not found'}</div>
            <Link to="/admin/applications" className="btn btn--outline">← Back to List</Link>
          </div>
        </div>
      </>
    );
  }

  const d = app;
  const photoSrc = `/api/v1/admin/applications/${id}/files/PHOTO`;
  const signatureSrc = `/api/v1/admin/applications/${id}/files/SIGNATURE`;
  const aadharSrc = `/api/v1/admin/applications/${id}/files/AADHAR`;
  const panSrc = `/api/v1/admin/applications/${id}/files/PAN`;
  const hasPanFile = Boolean(d.files?.some(f => f.kind === 'PAN'));

  return (
    <>
      <AdminHeader />
      <div className="page page--admin font-outfit" style={{ maxWidth: '1200px' }}>
        <div className="form-body">
        {/* Top actions toolbar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <Link to="/admin/applications" className="btn btn--outline" style={{ fontSize: '0.82rem', padding: '0.4rem 0.85rem' }}>
            {t('backToList')}
          </Link>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Link
              to={`/admin/applications/${id}/id-card`}
              className="btn btn--primary"
              style={{ fontSize: '0.82rem', padding: '0.4rem 0.85rem' }}
            >
              {t('printIdBtn')}
            </Link>
            <Link
              to={`/admin/applications/${id}/print`}
              className="btn btn--outline"
              style={{ fontSize: '0.82rem', padding: '0.4rem 0.85rem' }}
            >
              {t('printA4Btn')}
            </Link>
            <button
              className="btn btn--danger"
              style={{ fontSize: '0.82rem', padding: '0.4rem 0.85rem' }}
              onClick={() => setShowDeleteModal(true)}
            >
              {t('deleteBtn')}
            </button>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(10, 30, 20, 0.65)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
              zIndex: 1000
            }}
          >
            <div
              style={{
                background: '#ffffff',
                borderRadius: 'var(--radius)',
                padding: '1.75rem',
                maxWidth: '460px',
                width: '100%',
                boxShadow: 'var(--shadow-lg)',
                border: '1px solid var(--border)'
              }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-title"
            >
              <h3 id="delete-title" style={{ color: 'var(--error)', marginBottom: '0.75rem', fontFamily: 'var(--font-display)' }}>
                {t('deleteModalTitle')}
              </h3>
              <p style={{ fontSize: '0.9rem', marginBottom: '1.25rem', lineHeight: '1.55', color: 'var(--text)' }}>
                Are you sure you want to permanently delete the application for:
                <br />
                <strong>{d.fullName}</strong> (S.R. No. <strong>{d.srNo}</strong>)?
                <br />
                <span className="text-muted" style={{ display: 'block', marginTop: '0.4rem', fontSize: '0.8rem' }}>
                  This action permanently removes all database records and stored image files from secure S3 storage.
                </span>
              </p>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  className="btn btn--outline"
                  onClick={() => setShowDeleteModal(false)}
                  disabled={deleting}
                >
                  {t('cancelBtn')}
                </button>
                <button
                  className="btn btn--danger"
                  onClick={handleDeleteConfirm}
                  disabled={deleting}
                >
                  {deleting ? t('deleteModalDeleting') : t('deleteModalConfirm')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Header Summary Banner */}
        <div
          style={{
            background: 'var(--bg-subtle)',
            border: '1.5px solid var(--primary-border)',
            borderRadius: 'var(--radius)',
            padding: '1.25rem',
            marginBottom: '1.5rem',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div
                role="button"
                tabIndex={0}
                aria-label="Preview applicant photograph"
                title="Click to preview photograph"
                onClick={() => setPreviewModal({ src: photoSrc, title: `${d.fullName} — Photograph` })}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setPreviewModal({ src: photoSrc, title: `${d.fullName} — Photograph` });
                  }
                }}
                style={{
                  width: '58px',
                  height: '58px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  border: '2px solid var(--primary)',
                  cursor: 'pointer',
                  flexShrink: 0,
                  boxShadow: 'var(--shadow-sm)',
                  background: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {!photoError ? (
                  <img
                    src={photoSrc}
                    alt={d.fullName}
                    onError={() => setPhotoError(true)}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--text-muted)' }}>
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                )}
              </div>
              <div>
                <span className="text-muted" style={{ fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  S.R. No.
                </span>
                <h2 style={{ color: 'var(--secondary)', margin: '0.15rem 0', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                  {d.srNo}
                </h2>
                <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text)' }}>
                  {d.fullName}
                </div>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className="text-muted" style={{ fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                {t('submittedOn')}
              </span>
              <p style={{ margin: 0, fontWeight: 600, fontFamily: 'var(--font-mono)', fontSize: '0.88rem' }}>
                {formatDate(d.createdAt)} at {new Date(d.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        </div>

        {/* Section 1: Personal Details */}
        <div className="form-section">
          <h3 className="form-section__title">1. {t('personalDetailsTitle')}</h3>
          <table className="review-table">
            <tbody>
              <tr><th>{t('nameLabel')}</th><td>{d.fullName || t('notProvided')}</td></tr>
              <tr><th>{t('dobLabel')}</th><td style={{ fontFamily: 'var(--font-mono)' }}>{formatDate(d.dateOfBirth) || t('notProvided')}</td></tr>
              <tr><th>{t('sexLabel')}</th><td>{formatSex(d.sex)}</td></tr>
              <tr><th>{t('aadharLabel')}</th><td style={{ fontFamily: 'var(--font-mono)' }}>{d.aadharNumber ? formatAadhar(d.aadharNumber) : t('notProvided')}</td></tr>
              <tr>
                <th>{t('panLabel')}</th>
                <td>
                  {revealedPan ? (
                    <strong style={{ fontFamily: 'var(--font-mono)', letterSpacing: '0.05em', color: 'var(--secondary)' }}>
                      {revealedPan}
                    </strong>
                  ) : d.hasPan ? (
                    <span>
                      <code style={{ fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', background: 'var(--bg-subtle)', padding: '0.2rem 0.4rem', borderRadius: '4px' }}>
                        {d.panMasked}
                      </code>{' '}
                      <button
                        className="btn btn--outline"
                        style={{ padding: '0.2rem 0.6rem', fontSize: '0.74rem', marginLeft: '0.5rem' }}
                        onClick={handleRevealPan}
                        disabled={revealing}
                      >
                        {revealing ? t('revealingPanBtn') : t('revealPanBtn')}
                      </button>
                    </span>
                  ) : (
                    <span className="text-muted">{t('notProvided')}</span>
                  )}
                </td>
              </tr>
              <tr><th>{t('contactLabel')}</th><td style={{ fontFamily: 'var(--font-mono)' }}>{formatPhone(d.contactNo) || t('notProvided')}</td></tr>
              <tr><th>{t('emailLabel')}</th><td>{d.email || t('notProvided')}</td></tr>
              <tr><th>{t('addressLabel')}</th><td>{d.address || t('notProvided')}</td></tr>
              <tr><th>{t('countryLabel')}</th><td>{d.country || t('notProvided')}</td></tr>
              <tr><th>{t('professionLabel')}</th><td>{d.profession || t('notProvided')}</td></tr>
              <tr><th>{t('nativePlaceLabel')}</th><td>{d.nativePlace || t('notProvided')}</td></tr>
            </tbody>
          </table>

          {/* Photos and Signatures with Interactive Previews */}
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', marginTop: '1.25rem' }}>
            <div style={{ textAlign: 'center' }}>
              <p className="field__label" style={{ marginBottom: '0.45rem' }}>{t('applicantPhotoTitle')}</p>
              <div
                role="button"
                tabIndex={0}
                aria-label="Enlarge applicant photograph"
                title="Click to enlarge photograph"
                onClick={() => setPreviewModal({ src: photoSrc, title: `${d.fullName} — Photograph` })}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setPreviewModal({ src: photoSrc, title: `${d.fullName} — Photograph` });
                  }
                }}
                style={{
                  width: '160px',
                  height: '160px',
                  borderRadius: 'var(--radius)',
                  overflow: 'hidden',
                  border: '1.5px solid var(--primary-border)',
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-sm)',
                  background: '#f8f9fa',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {!photoError ? (
                  <img
                    src={photoSrc}
                    alt="Applicant"
                    onError={() => setPhotoError(true)}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                ) : (
                  <div style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto 0.4rem', display: 'block' }}>
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    Photo Unavailable
                  </div>
                )}
              </div>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => setPreviewModal({ src: photoSrc, title: `${d.fullName} — Photograph` })}
                style={{ marginTop: '0.5rem', fontSize: '0.78rem', padding: '0.25rem 0.75rem' }}
              >
                {t('zoomPhotoBtn')}
              </button>
            </div>

            <div style={{ textAlign: 'center' }}>
              <p className="field__label" style={{ marginBottom: '0.45rem' }}>{t('applicantSigTitle')}</p>
              <div
                role="button"
                tabIndex={0}
                aria-label="Enlarge applicant signature"
                title="Click to enlarge signature"
                onClick={() => setPreviewModal({ src: signatureSrc, title: `${d.fullName} — Signature` })}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setPreviewModal({ src: signatureSrc, title: `${d.fullName} — Signature` });
                  }
                }}
                style={{
                  width: '210px',
                  height: '160px',
                  borderRadius: 'var(--radius)',
                  overflow: 'hidden',
                  border: '1.5px solid var(--primary-border)',
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-sm)',
                  background: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0.5rem'
                }}
              >
                {!sigError ? (
                  <img
                    src={signatureSrc}
                    alt="Signature"
                    onError={() => setSigError(true)}
                    style={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                      objectFit: 'contain'
                    }}
                  />
                ) : (
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                    Signature Unavailable
                  </div>
                )}
              </div>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => setPreviewModal({ src: signatureSrc, title: `${d.fullName} — Signature` })}
                style={{ marginTop: '0.5rem', fontSize: '0.78rem', padding: '0.25rem 0.75rem' }}
              >
                {t('zoomSigBtn')}
              </button>
            </div>

            <div style={{ textAlign: 'center' }}>
              <p className="field__label" style={{ marginBottom: '0.45rem' }}>{t('applicantAadharTitle')}</p>
              <div
                role="button"
                tabIndex={0}
                aria-label="Enlarge applicant aadhar card"
                title="Click to enlarge aadhar card"
                onClick={() => setPreviewModal({ src: aadharSrc, title: `${d.fullName} — Aadhar Card` })}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setPreviewModal({ src: aadharSrc, title: `${d.fullName} — Aadhar Card` });
                  }
                }}
                style={{
                  width: '210px',
                  height: '160px',
                  borderRadius: 'var(--radius)',
                  overflow: 'hidden',
                  border: '1.5px solid var(--primary-border)',
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-sm)',
                  background: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0.5rem'
                }}
              >
                {!aadharError ? (
                  <img
                    src={aadharSrc}
                    alt="Aadhar Card"
                    onError={() => setAadharError(true)}
                    style={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                      objectFit: 'contain'
                    }}
                  />
                ) : (
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                    Aadhar Card Unavailable
                  </div>
                )}
              </div>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => setPreviewModal({ src: aadharSrc, title: `${d.fullName} — Aadhar Card` })}
                style={{ marginTop: '0.5rem', fontSize: '0.78rem', padding: '0.25rem 0.75rem' }}
              >
                {t('zoomAadharBtn')}
              </button>
            </div>

            <div style={{ textAlign: 'center' }}>
              <p className="field__label" style={{ marginBottom: '0.45rem' }}>{t('applicantPanTitle')}</p>
              <div
                role={hasPanFile ? 'button' : undefined}
                tabIndex={hasPanFile ? 0 : undefined}
                aria-label={hasPanFile ? 'Enlarge applicant PAN card' : undefined}
                title={hasPanFile ? 'Click to enlarge PAN card' : undefined}
                onClick={hasPanFile ? () => setPreviewModal({ src: panSrc, title: `${d.fullName} — PAN Card` }) : undefined}
                onKeyDown={hasPanFile ? e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setPreviewModal({ src: panSrc, title: `${d.fullName} — PAN Card` });
                  }
                } : undefined}
                style={{
                  width: '210px',
                  height: '160px',
                  borderRadius: 'var(--radius)',
                  overflow: 'hidden',
                  border: '1.5px solid var(--primary-border)',
                  cursor: hasPanFile ? 'pointer' : 'default',
                  boxShadow: 'var(--shadow-sm)',
                  background: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0.5rem'
                }}
              >
                {hasPanFile && !panImgError ? (
                  <img
                    src={panSrc}
                    alt="PAN Card"
                    onError={() => setPanImgError(true)}
                    style={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                      objectFit: 'contain'
                    }}
                  />
                ) : (
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                    {t('notProvided')}
                  </div>
                )}
              </div>
              {hasPanFile && (
                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={() => setPreviewModal({ src: panSrc, title: `${d.fullName} — PAN Card` })}
                  style={{ marginTop: '0.5rem', fontSize: '0.78rem', padding: '0.25rem 0.75rem' }}
                >
                  {t('zoomPanBtn')}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: Background & Education */}
        <div className="form-section">
          <h3 className="form-section__title">{t('adminSection2Title')}</h3>
          <table className="review-table">
            <tbody>
              <tr><th>{t('officeAddressLabel')}</th><td>{d.officeAddressContact || t('notProvided')}</td></tr>
              <tr><th>{t('eduQualificationLabel')}</th><td>{d.educationalQualification || t('notProvided')}</td></tr>
              <tr><th>{t('adminSscBoard')}</th><td>{d.sscBoard || t('notProvided')}</td></tr>
              <tr><th>{t('adminSscPercent')}</th><td>{d.sscPercent != null && d.sscPercent !== '' ? `${d.sscPercent}%` : t('notProvided')}</td></tr>
              <tr><th>{t('adminSscYear')}</th><td>{d.sscYear || t('notProvided')}</td></tr>
              <tr><th>{t('adminHscBoard')}</th><td>{d.hscBoard || t('notProvided')}</td></tr>
              <tr><th>{t('adminHscPercent')}</th><td>{d.hscPercent != null && d.hscPercent !== '' ? `${d.hscPercent}%` : t('notProvided')}</td></tr>
              <tr><th>{t('adminHscYear')}</th><td>{d.hscYear || t('notProvided')}</td></tr>
              <tr><th>{t('adminGradUni')}</th><td>{d.gradUniversity || t('notProvided')}</td></tr>
              <tr><th>{t('adminGradDegree')}</th><td>{d.gradDegree || t('notProvided')}</td></tr>
              <tr><th>{t('adminGradPercent')}</th><td>{d.gradPercent != null && d.gradPercent !== '' ? `${d.gradPercent}%` : t('notProvided')}</td></tr>
              <tr><th>{t('adminGradYear')}</th><td>{d.gradYear || t('notProvided')}</td></tr>
              <tr><th>{t('collegeNameLabel')}</th><td>{d.collegeName || t('notProvided')}</td></tr>
              <tr><th>{t('hobbiesLabel')}</th><td>{d.hobbies || t('notProvided')}</td></tr>
              <tr><th>{t('extracurricularLabel')}</th><td>{d.extracurricular || t('notProvided')}</td></tr>
              <tr><th>{t('awardsLabel')}</th><td>{d.awardsCertificates || t('notProvided')}</td></tr>
              <tr><th>{t('joinReasonLabel')}</th><td>{d.joinReason || t('notProvided')}</td></tr>
              <tr><th>{t('adminRefLabel')}</th><td style={{ whiteSpace: 'pre-line' }}>{d.referencesText || t('notProvided')}</td></tr>
            </tbody>
          </table>
        </div>

        {/* Section 3: Declaration & Consents */}
        <div className="form-section">
          <h3 className="form-section__title">{t('adminSection3Title')}</h3>
          <table className="review-table">
            <tbody>
              <tr><th>{t('adminDeclName')}</th><td style={{ fontWeight: 600 }}>{d.declarationName || t('notProvided')}</td></tr>
              <tr><th>{t('placeLabel')}</th><td>{d.place || t('notProvided')}</td></tr>
              <tr><th>{t('adminDeclaredOn')}</th><td style={{ fontFamily: 'var(--font-mono)' }}>{formatDate(d.declaredOn) || t('notProvided')}</td></tr>
              <tr><th>{t('adminAgeConfirmed')}</th><td>{d.ageConfirmed ? t('yes') : t('notProvided')}</td></tr>
              <tr><th>{t('adminNoCriminal')}</th><td>{d.noCriminalBackgroundDeclared ? t('yes') : t('notProvided')}</td></tr>
              <tr><th>{t('adminTermsAccepted')}</th><td>{d.termsAccepted ? t('yes') : t('notProvided')}</td></tr>
              <tr><th>{t('adminPrivacyConsented')}</th><td>{d.privacyConsented ? t('yes') : t('notProvided')}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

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
