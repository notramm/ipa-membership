import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchApplicationDetail } from '../../api/http.js';
import { ORG_CONFIG, formatPhone, formatDate, formatSex, formatAadhar } from '@ipa/shared';

export default function PrintView() {
  const { id } = useParams();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplicationDetail(id)
      .then(setApp)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center', fontFamily: 'var(--font-display)' }}>Loading print preview…</div>;
  }

  if (!app) {
    return <div style={{ padding: '2rem', textAlign: 'center', fontFamily: 'var(--font-display)' }}>Application not found.</div>;
  }

  const d = app;
  const photoSrc = `/api/v1/admin/applications/${id}/files/PHOTO`;
  const signatureSrc = `/api/v1/admin/applications/${id}/files/SIGNATURE`;
  const aadharSrc = `/api/v1/admin/applications/${id}/files/AADHAR`;
  const panSrc = `/api/v1/admin/applications/${id}/files/PAN`;
  const hasPanFile = Boolean(d.files?.some(f => f.kind === 'PAN'));

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto', padding: '1.5rem', background: '#fff', color: '#16201b', fontFamily: 'var(--font-body)' }}>
      {/* Screen-only top action bar */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', borderBottom: '1px solid #dcd6c5', paddingBottom: '0.85rem' }}>
        <Link to={`/admin/applications/${id}`} className="btn btn--outline" style={{ fontSize: '0.82rem' }}>
          ← Back to Application
        </Link>
        <button
          className="btn btn--primary"
          onClick={() => window.print()}
          style={{ fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="6 9 6 2 18 2 18 9" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect x="6" y="14" width="12" height="8" />
          </svg>
          Print / Save to PDF
        </button>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          .no-print { display: none !important; }
          body { background: #fff !important; }
          @page { size: A4; margin: 1.2cm; }
        }
        .print-section { margin-bottom: 1.25rem; border: 1px solid #222; padding: 0.85rem; border-radius: 4px; }
        .print-section-title { font-weight: 700; text-transform: uppercase; font-size: 0.88rem; border-bottom: 1px solid #333; padding-bottom: 0.3rem; margin-bottom: 0.6rem; letter-spacing: -0.01em; }
        .print-grid { display: grid; grid-template-columns: 150px 1fr; gap: 0.35rem 0.6rem; font-size: 0.84rem; }
        .print-label { font-weight: 600; color: #222; }
      ` }} />

      {/* Header */}
      <div style={{ textAlign: 'center', borderBottom: '2px solid #162d5c', paddingBottom: '0.65rem', marginBottom: '1.25rem' }}>
        <div style={{ fontSize: '0.8rem', textAlign: 'right', fontFamily: 'var(--font-mono)' }}>Regd. No. {ORG_CONFIG.regdNo}</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginTop: '0.15rem' }}>
          <img
            src="/ipa-logo.png"
            alt="Indian Press Association Logo"
            style={{ width: '68px', height: '68px', objectFit: 'contain', flexShrink: 0 }}
          />
          <div>
            <h1 style={{ fontSize: '1.45rem', fontWeight: 700, margin: '0.2rem 0', textTransform: 'uppercase', letterSpacing: '-0.02em', color: '#162d5c' }}>
              {ORG_CONFIG.title}
            </h1>
            <div style={{ fontSize: '0.88rem', fontStyle: 'italic', color: '#444' }}>{ORG_CONFIG.subtitle}</div>
            <div style={{ fontSize: '0.76rem', marginTop: '0.25rem' }}>{ORG_CONFIG.contact.headOffice}</div>
            <div style={{ fontSize: '0.76rem' }}>
              Off: {ORG_CONFIG.contact.officePhone} | Mob: {ORG_CONFIG.contact.mobile} | Email: {ORG_CONFIG.contact.email}
            </div>
          </div>
        </div>
        <div style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.04em', borderTop: '1px solid #bbb', paddingTop: '0.5rem' }}>
          MEMBERSHIP REGISTRATION FORM
        </div>
      </div>

      {/* S.R. Number row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.85rem', fontSize: '0.92rem', fontWeight: 700 }}>
        <div>S.R. No.: <span style={{ textDecoration: 'underline', fontFamily: 'var(--font-mono)' }}>{d.srNo}</span></div>
        <div>Date: <span style={{ fontFamily: 'var(--font-mono)' }}>{formatDate(d.declaredOn)}</span></div>
      </div>

      {/* Section 1: Personal Details */}
      <div className="print-section">
        <div className="print-section-title">Personal Details</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
          <div className="print-grid" style={{ flex: 1 }}>
            <div className="print-label">Full Name:</div><div>{d.fullName}</div>
            <div className="print-label">Date of Birth:</div><div style={{ fontFamily: 'var(--font-mono)' }}>{formatDate(d.dateOfBirth)}</div>
            <div className="print-label">Sex:</div><div>{formatSex(d.sex)}</div>
            <div className="print-label">Aadhar No.:</div><div style={{ fontFamily: 'var(--font-mono)' }}>{d.aadharNumber ? formatAadhar(d.aadharNumber) : '—'}</div>
            <div className="print-label">PAN No.:</div><div style={{ fontFamily: 'var(--font-mono)' }}>{d.panMasked || '—'}</div>
            <div className="print-label">Contact No.:</div><div style={{ fontFamily: 'var(--font-mono)' }}>{formatPhone(d.contactNo)}</div>
            <div className="print-label">Email:</div><div>{d.email}</div>
            <div className="print-label">Address:</div><div>{d.address}</div>
            <div className="print-label">Country:</div><div>{d.country}</div>
            <div className="print-label">Profession:</div><div>{d.profession}</div>
            {d.nativePlace && <><div className="print-label">Native Place:</div><div>{d.nativePlace}</div></>}
          </div>

          <div style={{ textAlign: 'center', width: '130px', flexShrink: 0 }}>
            <img
              src={photoSrc}
              alt="Photo"
              onError={e => {
                e.currentTarget.style.display = 'none';
                if (e.currentTarget.nextSibling) {
                  e.currentTarget.nextSibling.style.display = 'flex';
                }
              }}
              style={{ width: '110px', height: '130px', objectFit: 'cover', border: '1px solid #000', borderRadius: '2px' }}
            />
            <div
              style={{
                display: 'none',
                width: '110px',
                height: '130px',
                border: '1px dashed #666',
                borderRadius: '2px',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.75rem',
                color: '#666',
                margin: '0 auto',
                padding: '0.5rem',
                textAlign: 'center'
              }}
            >
              Affix Photo
            </div>
            <div style={{ fontSize: '0.72rem', marginTop: '0.25rem', color: '#555' }}>Photograph</div>
          </div>
        </div>
      </div>

      {/* Section 2: Background & Education */}
      <div className="print-section">
        <div className="print-section-title">Background &amp; Education</div>
        <div className="print-grid">
          {d.officeAddressContact && <><div className="print-label">Office Address:</div><div>{d.officeAddressContact}</div></>}
          {d.educationalQualification && <><div className="print-label">Qualification:</div><div>{d.educationalQualification}</div></>}
          {d.sscBoard && <><div className="print-label">10th Board:</div><div>{d.sscBoard} {d.sscPercent ? `(${d.sscPercent}%)` : ''} {d.sscYear ? `[${d.sscYear}]` : ''}</div></>}
          {d.hscBoard && <><div className="print-label">12th Board:</div><div>{d.hscBoard} {d.hscPercent ? `(${d.hscPercent}%)` : ''} {d.hscYear ? `[${d.hscYear}]` : ''}</div></>}
          {d.gradUniversity && <><div className="print-label">Graduation:</div><div>{d.gradUniversity} {d.gradDegree ? `, ${d.gradDegree}` : ''} {d.gradPercent ? `(${d.gradPercent}%)` : ''} {d.gradYear ? `[${d.gradYear}]` : ''}</div></>}
          {d.collegeName && <><div className="print-label">College:</div><div>{d.collegeName}</div></>}
          {d.hobbies && <><div className="print-label">Hobbies:</div><div>{d.hobbies}</div></>}
          {d.extracurricular && <><div className="print-label">Extracurricular:</div><div>{d.extracurricular}</div></>}
          {d.awardsCertificates && <><div className="print-label">Awards:</div><div>{d.awardsCertificates}</div></>}
          <div className="print-label">Reason to Join:</div><div>{d.joinReason}</div>
          {d.referencesText && <><div className="print-label">References:</div><div style={{ whiteSpace: 'pre-line' }}>{d.referencesText}</div></>}
        </div>
      </div>

      {/* Section 3: Declaration & Signatures */}
      <div className="print-section">
        <div className="print-section-title">Declaration &amp; Signatures</div>
        <p style={{ fontSize: '0.8rem', fontStyle: 'italic', marginBottom: '0.85rem', lineHeight: '1.45', color: '#333' }}>
          I, {d.declarationName}, declare that all the information furnished in this form is true to the best of my knowledge and belief. I have read the terms and condition and rules. And I will abide by them and work in the interest of the organization. My membership can be cancelled by the chairman without assigning any reason if my activities or conduct are deemed unfit for the organization or for any other reason. By signing this document I agree to be part of this organization and work for it and ready to obey and follow orders task assigned by the core group under leadership of chairman &amp; founder.
        </p>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '1.5rem', fontSize: '0.84rem', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <div>Date: <span style={{ fontFamily: 'var(--font-mono)' }}>{formatDate(d.declaredOn)}</span></div>
            <div>Place: {d.place}</div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <img
              src={aadharSrc}
              alt="Applicant Aadhar Card"
              onError={e => {
                e.currentTarget.style.display = 'none';
              }}
              style={{ width: '130px', height: '70px', objectFit: 'contain' }}
            />
            <div style={{ fontSize: '0.75rem', color: '#555', marginTop: '0.2rem' }}>
              Aadhar Card
            </div>
          </div>

          {hasPanFile && (
            <div style={{ textAlign: 'center' }}>
              <img
                src={panSrc}
                alt="Applicant PAN Card"
                onError={e => {
                  e.currentTarget.style.display = 'none';
                }}
                style={{ width: '130px', height: '70px', objectFit: 'contain' }}
              />
              <div style={{ fontSize: '0.75rem', color: '#555', marginTop: '0.2rem' }}>
                PAN Card
              </div>
            </div>
          )}

          <div style={{ textAlign: 'center' }}>
            <img
              src={signatureSrc}
              alt="Applicant Signature"
              onError={e => {
                e.currentTarget.style.display = 'none';
              }}
              style={{ width: '130px', height: '50px', objectFit: 'contain' }}
            />
            <div style={{ borderTop: '1px solid #000', width: '150px', paddingTop: '0.25rem', marginTop: '0.25rem', fontSize: '0.8rem' }}>
              Signature of Applicant
            </div>
          </div>
        </div>

        {/* Blank Chairman & Secretary signature lines */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3.5rem', paddingTop: '1.25rem', borderTop: '1px dashed #666', fontSize: '0.88rem' }}>
          <div style={{ textAlign: 'center', width: '200px' }}>
            <div style={{ borderTop: '1px solid #000', paddingTop: '0.35rem' }}>
              Signature of Chairman
            </div>
          </div>
          <div style={{ textAlign: 'center', width: '200px' }}>
            <div style={{ borderTop: '1px solid #000', paddingTop: '0.35rem' }}>
              Signature of Secretary
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
