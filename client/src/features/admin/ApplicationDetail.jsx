import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import SiteHeader from '../../components/SiteHeader.jsx';
import {
  fetchApplicationDetail,
  revealApplicationPan,
  deleteApplication,
  getCsrfToken
} from '../../api/http.js';

export default function ApplicationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [revealedPan, setRevealedPan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [revealing, setRevealing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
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
      <div className="page" style={{ maxWidth: '880px' }}>
        <SiteHeader />
        <div className="form-body" style={{ padding: '2rem 1.5rem' }}>
          <div className="skeleton" style={{ height: '70px', marginBottom: '1.5rem' }} />
          <div className="skeleton" style={{ height: '220px', marginBottom: '1.5rem' }} />
          <div className="skeleton" style={{ height: '180px' }} />
        </div>
      </div>
    );
  }

  if (error || !app) {
    return (
      <div className="page">
        <SiteHeader />
        <div className="form-body">
          <div className="alert alert--error">{error || 'Application not found'}</div>
          <Link to="/admin/applications" className="btn btn--outline">← Back to List</Link>
        </div>
      </div>
    );
  }

  const d = app;
  const photoSrc = `/api/v1/admin/applications/${id}/files/PHOTO`;
  const signatureSrc = `/api/v1/admin/applications/${id}/files/SIGNATURE`;

  return (
    <div className="page" style={{ maxWidth: '880px' }}>
      <SiteHeader />
      <div className="form-body">
        {/* Top actions toolbar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <Link to="/admin/applications" className="btn btn--outline" style={{ fontSize: '0.82rem', padding: '0.4rem 0.85rem' }}>
            ← Back to Applications
          </Link>
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <Link
              to={`/admin/applications/${id}/print`}
              className="btn btn--outline"
              style={{ fontSize: '0.82rem', padding: '0.4rem 0.85rem' }}
            >
              Printable A4 View
            </Link>
            <button
              className="btn btn--danger"
              style={{ fontSize: '0.82rem', padding: '0.4rem 0.85rem' }}
              onClick={() => setShowDeleteModal(true)}
            >
              Delete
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
                Confirm Application Deletion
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
                  Cancel
                </button>
                <button
                  className="btn btn--danger"
                  onClick={handleDeleteConfirm}
                  disabled={deleting}
                >
                  {deleting ? 'Deleting…' : 'Yes, Delete Permanently'}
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
            <div>
              <span className="text-muted" style={{ fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Application Registration ID
              </span>
              <h2 style={{ color: 'var(--secondary)', margin: '0.15rem 0', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                {d.srNo}
              </h2>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className="text-muted" style={{ fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Submission Timestamp
              </span>
              <p style={{ margin: 0, fontWeight: 600, fontFamily: 'var(--font-mono)', fontSize: '0.88rem' }}>
                {new Date(d.createdAt).toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>

        {/* Section 1: Personal Details */}
        <div className="form-section">
          <h3 className="form-section__title">1. Personal Details (Paper Page 1)</h3>
          <table className="review-table">
            <tbody>
              <tr><th>Full Name</th><td>{d.fullName}</td></tr>
              <tr><th>Date of Birth</th><td style={{ fontFamily: 'var(--font-mono)' }}>{d.dateOfBirth}</td></tr>
              <tr><th>Sex</th><td>{d.sex}</td></tr>
              <tr>
                <th>PAN No.</th>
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
                        {revealing ? 'Revealing…' : 'Reveal PAN'}
                      </button>
                    </span>
                  ) : (
                    <span className="text-muted">— (Not provided)</span>
                  )}
                </td>
              </tr>
              <tr><th>Contact No.</th><td style={{ fontFamily: 'var(--font-mono)' }}>{d.contactNo}</td></tr>
              <tr><th>Email</th><td>{d.email}</td></tr>
              <tr><th>Address</th><td>{d.address}</td></tr>
              <tr><th>Country</th><td>{d.country}</td></tr>
              <tr><th>Profession</th><td>{d.profession}</td></tr>
              {d.nativePlace && <tr><th>Native Place</th><td>{d.nativePlace}</td></tr>}
            </tbody>
          </table>

          {/* Photos and Signatures */}
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', marginTop: '1.25rem' }}>
            <div style={{ textAlign: 'center' }}>
              <p className="field__label" style={{ marginBottom: '0.35rem' }}>Applicant Photograph</p>
              <img
                src={photoSrc}
                alt="Applicant"
                style={{
                  width: '150px',
                  height: '150px',
                  objectFit: 'cover',
                  border: '1.5px solid var(--primary-border)',
                  borderRadius: 'var(--radius)',
                  boxShadow: 'var(--shadow-sm)'
                }}
              />
            </div>
            <div style={{ textAlign: 'center' }}>
              <p className="field__label" style={{ marginBottom: '0.35rem' }}>Applicant Signature</p>
              <img
                src={signatureSrc}
                alt="Signature"
                style={{
                  width: '180px',
                  height: '80px',
                  objectFit: 'contain',
                  border: '1.5px solid var(--primary-border)',
                  borderRadius: 'var(--radius)',
                  background: '#ffffff',
                  boxShadow: 'var(--shadow-sm)',
                  padding: '0.25rem'
                }}
              />
            </div>
          </div>
        </div>

        {/* Section 2: Background */}
        <div className="form-section">
          <h3 className="form-section__title">2. Background & Education (Paper Page 2)</h3>
          <table className="review-table">
            <tbody>
              {d.officeAddressContact && <tr><th>Office Address & Contact</th><td>{d.officeAddressContact}</td></tr>}
              {d.educationalQualification && <tr><th>Educational Qualification</th><td>{d.educationalQualification}</td></tr>}
              {d.sscBoard && (
                <tr>
                  <th>10th Board</th>
                  <td>{d.sscBoard} {d.sscPercent ? `(${d.sscPercent}%)` : ''} {d.sscYear ? `Year: ${d.sscYear}` : ''}</td>
                </tr>
              )}
              {d.hscBoard && (
                <tr>
                  <th>12th Board</th>
                  <td>{d.hscBoard} {d.hscPercent ? `(${d.hscPercent}%)` : ''} {d.hscYear ? `Year: ${d.hscYear}` : ''}</td>
                </tr>
              )}
              {d.gradUniversity && (
                <tr>
                  <th>Graduation</th>
                  <td>{d.gradUniversity} {d.gradDegree ? `, Degree: ${d.gradDegree}` : ''} {d.gradPercent ? `(${d.gradPercent}%)` : ''} {d.gradYear ? `Year: ${d.gradYear}` : ''}</td>
                </tr>
              )}
              {d.collegeName && <tr><th>College Name</th><td>{d.collegeName}</td></tr>}
              {d.hobbies && <tr><th>Hobbies</th><td>{d.hobbies}</td></tr>}
              {d.extracurricular && <tr><th>Extracurricular</th><td>{d.extracurricular}</td></tr>}
              {d.awardsCertificates && <tr><th>Awards & Certificates</th><td>{d.awardsCertificates}</td></tr>}
              <tr><th>Reason for Joining NGO</th><td>{d.joinReason}</td></tr>
              {d.referencesText && <tr><th>References</th><td>{d.referencesText}</td></tr>}
            </tbody>
          </table>
        </div>

        {/* Section 3: Declaration */}
        <div className="form-section">
          <h3 className="form-section__title">3. Declaration & Consents (Paper Page 3)</h3>
          <table className="review-table">
            <tbody>
              <tr><th>Declaration Name</th><td style={{ fontWeight: 600 }}>{d.declarationName}</td></tr>
              <tr><th>Place</th><td>{d.place}</td></tr>
              <tr><th>Declared On</th><td style={{ fontFamily: 'var(--font-mono)' }}>{d.declaredOn}</td></tr>
              <tr><th>Age Confirmed (&ge; 18)</th><td>Confirmed Yes</td></tr>
              <tr><th>No Criminal Background</th><td>Declared Yes</td></tr>
              <tr><th>Terms Accepted</th><td>Yes (Version: {d.termsVersion})</td></tr>
              <tr><th>Privacy Consented</th><td>Yes (Version: {d.privacyVersion})</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
