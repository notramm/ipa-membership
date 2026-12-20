import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { fetchApplicationDetail } from '../../api/http.js';
import { ORG_CONFIG, formatDate } from '@ipa/shared';
import QrCodeSvg from '../../components/QrCodeSvg.jsx';
import LanguageToggle from '../../components/LanguageToggle.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';

function getTodayAndNextYear() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return {
    from: `${dd}/${mm}/${yyyy}`,
    to: `${dd}/${mm}/${yyyy + 1}`
  };
}

export default function IdCardPrintView() {
  const { t } = useLanguage();
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [photoError, setPhotoError] = useState(false);

  const defaultDates = getTodayAndNextYear();
  const [cardIdNo, setCardIdNo] = useState('');
  const [cardPost, setCardPost] = useState('');
  const [validFrom, setValidFrom] = useState(defaultDates.from);
  const [validTo, setValidTo] = useState(defaultDates.to);
  const [authSigUrl, setAuthSigUrl] = useState('/default-auth-signature.svg');

  useEffect(() => {
    let active = true;
    fetchApplicationDetail(id)
      .then(data => {
        if (!active) return;
        setApp(data);
        setCardIdNo(data.srNo || '');
        setCardPost(data.profession || 'Member');
        if (data.createdAt) {
          const fromStr = formatDate(data.createdAt);
          if (/^\d{2}\/\d{2}\/\d{4}$/.test(fromStr)) {
            const [d, m, y] = fromStr.split('/');
            setValidFrom(fromStr);
            setValidTo(`${d}/${m}/${parseInt(y, 10) + 1}`);
          }
        }
      })
      .catch(err => {
        if (!active) return;
        if (err.status === 401) {
          navigate('/admin/login');
        } else {
          setError(err.message || 'Failed to load application.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [id, navigate]);

  function handleSigUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAuthSigUrl(URL.createObjectURL(file));
  }

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', fontFamily: 'var(--font-display)' }}>
        Loading Press ID Card preview…
      </div>
    );
  }

  if (error || !app) {
    return (
      <div style={{ maxWidth: '640px', margin: '2rem auto', padding: '1rem', textAlign: 'center' }}>
        <div className="alert alert--error" style={{ marginBottom: '1rem' }}>
          {error || 'Application not found.'}
        </div>
        <Link to="/admin/applications" className="btn btn--outline">
          ← Back to Applications
        </Link>
      </div>
    );
  }

  const photoSrc = `/api/v1/admin/applications/${id}/files/PHOTO`;
  const siteUrl = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <div style={{ maxWidth: '920px', margin: '0 auto', padding: '1.25rem 0.75rem', color: '#16201b' }}>
      {/* Screen-only toolbar */}
      <div
        className="no-print font-outfit"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: '1.25rem',
          padding: '0.85rem 1rem',
          background: '#ffffff',
          borderRadius: 'var(--radius)',
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <Link to={`/admin/applications/${id}`} className="btn btn--outline" style={{ fontSize: '0.82rem' }}>
          {t('backToApp')}
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <LanguageToggle variant="light" />
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => window.print()}
            style={{ fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            {t('printSaveIdBtn')}
          </button>
        </div>
      </div>

      {/* Screen-only Card Fields Editor */}
      <div
        className="no-print font-outfit"
        style={{
          background: '#ffffff',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          padding: '1rem 1.25rem',
          marginBottom: '1.5rem',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--secondary)', marginBottom: '0.75rem' }}>
          {t('idEditorTitle')}
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '0.85rem'
          }}
        >
          <div>
            <label htmlFor="id-card-no" className="field__label" style={{ display: 'block', marginBottom: '0.25rem' }}>
              {t('idNoLabel')}
            </label>
            <input
              id="id-card-no"
              type="text"
              className="field__input"
              value={cardIdNo}
              onChange={e => setCardIdNo(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="id-card-post" className="field__label" style={{ display: 'block', marginBottom: '0.25rem' }}>
              {t('idPostLabel')}
            </label>
            <input
              id="id-card-post"
              type="text"
              className="field__input"
              value={cardPost}
              onChange={e => setCardPost(e.target.value)}
              placeholder="e.g. Maharashtra Vice President"
            />
          </div>
          <div>
            <label htmlFor="id-card-from" className="field__label" style={{ display: 'block', marginBottom: '0.25rem' }}>
              {t('idValidFromLabel')}
            </label>
            <input
              id="id-card-from"
              type="text"
              className="field__input"
              value={validFrom}
              onChange={e => setValidFrom(e.target.value)}
              placeholder="DD/MM/YYYY"
            />
          </div>
          <div>
            <label htmlFor="id-card-to" className="field__label" style={{ display: 'block', marginBottom: '0.25rem' }}>
              {t('idValidToLabel')}
            </label>
            <input
              id="id-card-to"
              type="text"
              className="field__input"
              value={validTo}
              onChange={e => setValidTo(e.target.value)}
              placeholder="DD/MM/YYYY"
            />
          </div>
          <div>
            <label htmlFor="id-card-sig" className="field__label" style={{ display: 'block', marginBottom: '0.25rem' }}>
              {t('idAuthSigLabel')}
            </label>
            <input
              id="id-card-sig"
              type="file"
              accept="image/png,image/jpeg,image/svg+xml"
              onChange={handleSigUpload}
              style={{ fontSize: '0.78rem', width: '100%' }}
            />
            {authSigUrl !== '/default-auth-signature.svg' && (
              <button
                type="button"
                className="link"
                onClick={() => setAuthSigUrl('/default-auth-signature.svg')}
                style={{ fontSize: '0.74rem', marginTop: '0.25rem' }}
              >
                {t('idResetSigBtn')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Print CSS */}
      <style dangerouslySetInnerHTML={{ __html: `
        .ipa-id-sheet {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 1.5rem;
          align-items: stretch;
        }
        .ipa-id-card {
          width: 318px;
          max-width: 100%;
          min-height: 498px;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          box-shadow: 0 6px 22px rgba(17, 24, 39, 0.12);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          overflow: hidden;
          color: #111827;
          position: relative;
          box-sizing: border-box;
        }
        .ipa-id-top-bar {
          height: 14px;
          background: #d92323;
          width: 100%;
          flex-shrink: 0;
        }
        .ipa-id-press-footer {
          margin: 2px 10px 0;
          border-top: 1.5px solid #1f2937;
          padding: 3px 0 6px;
          text-align: center;
          font-family: 'Arial Black', 'Trebuchet MS', Impact, sans-serif;
          font-weight: 900;
          font-size: 29px;
          line-height: 1;
          letter-spacing: 0.24em;
          padding-left: 0.24em;
          color: #d92323;
          background: transparent;
          flex-shrink: 0;
        }
        @media print {
          @page {
            size: A4 portrait;
            margin: 12mm;
          }
          body {
            background: #ffffff !important;
          }
          .no-print {
            display: none !important;
          }
          .ipa-id-sheet {
            gap: 10mm !important;
            justify-content: center !important;
            flex-wrap: nowrap !important;
          }
          .ipa-id-card {
            width: 68mm !important;
            min-height: 106mm !important;
            box-shadow: none !important;
            border: 1px dashed #64748b !important;
            page-break-inside: avoid !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .ipa-id-top-bar,
          .ipa-id-press-footer {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      ` }} />

      {/* Two-sided Press ID Cards (Front & Back) */}
      <div className="ipa-id-sheet" data-testid="press-id-cards">
        {/* ================= FRONT CARD ================= */}
        <section className="ipa-id-card" aria-label="Press ID Card Front">
          <div>
            <div className="ipa-id-top-bar" />

            {/* Header: Official Logo + Red Title */}
            <div style={{ padding: '8px 10px 4px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
              <img
                src="/ipa-logo.png"
                alt="Indian Press Association Logo"
                style={{ width: '54px', height: '54px', objectFit: 'contain', flexShrink: 0 }}
              />
              <div
                style={{
                  color: '#d92323',
                  fontFamily: "'Arial Black', 'Trebuchet MS', sans-serif",
                  fontWeight: 900,
                  fontSize: '19px',
                  lineHeight: 1.05,
                  letterSpacing: '0.01em',
                  textTransform: 'uppercase',
                  textAlign: 'center'
                }}
              >
                INDIAN PRESS
                <br />
                ASSOCIATION
                <div
                  style={{
                    fontSize: '9.5px',
                    fontWeight: 800,
                    letterSpacing: '0.04em',
                    marginTop: '2px',
                    color: '#1e3a8a'
                  }}
                >
                  (MIRA BHAYANDAR)
                </div>
              </div>
            </div>

            {/* Registration Claims from ORG_CONFIG */}
            <div
              style={{
                textAlign: 'center',
                color: '#1e3a8a',
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: '9.5px',
                fontWeight: 700,
                lineHeight: 1.25,
                padding: '0 10px 4px'
              }}
            >
              <div>{ORG_CONFIG.subtitle}</div>
              <div>vide Registration No. {ORG_CONFIG.regdNo}</div>
            </div>

            <div style={{ borderTop: '1.5px solid #1f2937', margin: '2px 10px 8px' }} />

            {/* Photo Box + Overlapping Circular Seal */}
            <div style={{ position: 'relative', width: '98px', height: '116px', margin: '0 auto 8px' }}>
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '10px',
                  border: '1.8px solid #1f2937',
                  overflow: 'hidden',
                  background: '#f3f4f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {!photoError ? (
                  <img
                    src={photoSrc}
                    alt={app.fullName}
                    onError={() => setPhotoError(true)}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <span style={{ fontSize: '10px', color: '#6b7280' }}>Photo</span>
                )}
              </div>
              <div
                style={{
                  position: 'absolute',
                  bottom: '-6px',
                  right: '-14px',
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: '#ffffff',
                  padding: '1.5px',
                  boxShadow: '0 1px 4px rgba(0, 0, 0, 0.25)'
                }}
              >
                <img
                  src="/ipa-logo.png"
                  alt=""
                  aria-hidden="true"
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              </div>
            </div>

            {/* Member Info */}
            <div
              style={{
                padding: '2px 14px',
                fontFamily: "Georgia, 'Times New Roman', serif",
                color: '#111827'
              }}
            >
              <div
                style={{
                  textAlign: 'center',
                  fontWeight: 700,
                  fontSize: '12.5px',
                  marginBottom: '6px'
                }}
              >
                Id No. : {cardIdNo || app.srNo}
              </div>
              <div style={{ fontWeight: 700, fontSize: '11.5px', lineHeight: 1.48 }}>
                <div>Name : {app.fullName}</div>
                <div>Post : {cardPost || 'Member'}</div>
                {app.bloodGroup && <div>Blood Group : {app.bloodGroup}</div>}
                <div>Validity : {validFrom} To {validTo}</div>
              </div>
            </div>
          </div>

          <div>
            {/* Website QR Code + Authorised Signature */}
            <div
              style={{
                padding: '6px 14px 4px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                gap: '8px'
              }}
            >
              <a
                href={siteUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={`Visit ${siteUrl}`}
                style={{
                  flexShrink: 0,
                  display: 'inline-flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textDecoration: 'none',
                  color: '#1f2937'
                }}
              >
                <div style={{ border: '1px solid #d1d5db', padding: '2px', background: '#ffffff', borderRadius: '2px' }}>
                  <QrCodeSvg value={siteUrl} size={56} />
                </div>
                <span style={{ fontSize: '7.5px', fontWeight: 700, marginTop: '2px', fontFamily: 'Arial, Helvetica, sans-serif' }}>
                  Scan to visit site
                </span>
              </a>
              <div style={{ textAlign: 'center', minWidth: '94px' }}>
                <div
                  style={{
                    height: '32px',
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'center',
                    marginBottom: '2px'
                  }}
                >
                  {authSigUrl && (
                    <img
                      src={authSigUrl}
                      alt="Authorised Signature"
                      style={{ maxHeight: '30px', maxWidth: '94px', objectFit: 'contain' }}
                    />
                  )}
                </div>
                <div
                  style={{
                    borderTop: authSigUrl ? 'none' : '1px solid #374151',
                    paddingTop: '2px',
                    fontSize: '8.5px',
                    fontWeight: 600,
                    fontFamily: 'Arial, Helvetica, sans-serif',
                    color: '#1f2937'
                  }}
                >
                  Authorised Signature
                </div>
              </div>
            </div>

            {/* Red PRESS Footer (No blue background) */}
            <div className="ipa-id-press-footer">PRESS</div>
          </div>
        </section>

        {/* ================= BACK CARD ================= */}
        <section className="ipa-id-card" aria-label="Press ID Card Back">
          <div>
            <div className="ipa-id-top-bar" />

            <div
              style={{
                textAlign: 'center',
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontWeight: 700,
                fontSize: '11px',
                padding: '7px 10px 4px',
                color: '#111827'
              }}
            >
              {ORG_CONFIG.idCard.responsibilitiesHeading}
            </div>

            <div style={{ borderTop: '1px solid #1f2937', margin: '0 10px 5px' }} />

            <ul
              style={{
                margin: 0,
                padding: '0 12px 2px 22px',
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: '9px',
                lineHeight: 1.32,
                color: '#111827'
              }}
            >
              {ORG_CONFIG.idCard.responsibilities.map((item, idx) => (
                <li key={idx} style={{ marginBottom: '2.5px' }}>
                  {item}
                </li>
              ))}
            </ul>

            <div style={{ borderTop: '1px solid #1f2937', margin: '5px 10px' }} />

            <div
              style={{
                padding: '0 12px',
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: '8.8px',
                fontWeight: 700,
                lineHeight: 1.3,
                color: '#111827'
              }}
            >
              {ORG_CONFIG.idCard.returnNotice}
            </div>

            <div style={{ borderTop: '1px solid #1f2937', margin: '5px 10px' }} />

            <div
              style={{
                padding: '0 12px',
                fontFamily: 'Arial, Helvetica, sans-serif',
                fontSize: '8.4px',
                lineHeight: 1.34,
                color: '#111827'
              }}
            >
              <div style={{ marginBottom: '2px' }}>
                <strong>Head Office :</strong> {ORG_CONFIG.contact.headOffice}.
              </div>
              <div style={{ marginBottom: '3px' }}>
                <strong>Branch Office :</strong> {ORG_CONFIG.contact.branchOffice}
              </div>
              <div style={{ fontWeight: 700 }}>
                Tel. : {ORG_CONFIG.contact.tel} &nbsp; Fax : {ORG_CONFIG.contact.officePhone}
              </div>
              <div style={{ fontWeight: 700 }}>
                Mob: {ORG_CONFIG.contact.mobile}
              </div>
              <div style={{ fontWeight: 700 }}>
                Email : {ORG_CONFIG.contact.email}
              </div>
            </div>
          </div>

          <div>
            <div style={{ borderTop: '1px solid #1f2937', margin: '4px 10px' }} />

            {/* Website & YouTube row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                padding: '2px 10px 4px',
                fontFamily: 'Arial, Helvetica, sans-serif',
                fontSize: '9.2px',
                fontWeight: 700,
                color: '#111827'
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4b5563" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
                <span>: {ORG_CONFIG.contact.website}</span>
              </span>

              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                <svg width="14" height="10" viewBox="0 0 24 17" fill="#dc2626" aria-hidden="true">
                  <rect width="24" height="17" rx="4" />
                  <polygon points="10,4.5 16,8.5 10,12.5" fill="#ffffff" />
                </svg>
                <span>: {ORG_CONFIG.contact.youtubeChannel}</span>
              </span>
            </div>

            {/* Red PRESS Footer (No blue background) */}
            <div className="ipa-id-press-footer">PRESS</div>
          </div>
        </section>
      </div>
    </div>
  );
}
