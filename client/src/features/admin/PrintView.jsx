import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchApplicationDetail } from '../../api/http.js';
import { ORG_CONFIG } from '@ipa/shared';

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
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading print preview…</div>;
  }

  if (!app) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Application not found.</div>;
  }

  const d = app;
  const photoSrc = `/api/v1/admin/applications/${id}/files/PHOTO`;
  const signatureSrc = `/api/v1/admin/applications/${id}/files/SIGNATURE`;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '1.5rem', background: '#fff', color: '#000', fontFamily: 'serif' }}>
      {/* Screen-only top action bar */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', borderBottom: '1px solid #ccc', paddingBottom: '0.75rem' }}>
        <Link to={`/admin/applications/${id}`} className="btn btn--outline" style={{ fontSize: '0.8rem' }}>
          ← Back to Application
        </Link>
        <button className="btn btn--primary" onClick={() => window.print()} style={{ fontSize: '0.8rem' }}>
          🖨️ Print / Save to PDF
        </button>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          .no-print { display: none !important; }
          body { background: #fff !important; }
          @page { size: A4; margin: 1.5cm; }
        }
        .print-section { margin-bottom: 1.25rem; border: 1px solid #333; padding: 0.75rem; }
        .print-section-title { font-weight: bold; text-transform: uppercase; font-size: 0.9rem; border-bottom: 1px solid #333; padding-bottom: 0.25rem; margin-bottom: 0.5rem; }
        .print-grid { display: grid; grid-template-columns: 140px 1fr; gap: 0.35rem 0.5rem; font-size: 0.82rem; }
        .print-label { font-weight: bold; }
      ` }} />

      {/* Header */}
      <div style={{ textAlign: 'center', borderBottom: '2px solid #000', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
        <div style={{ fontSize: '0.8rem', textAlign: 'right' }}>Regd. No. {ORG_CONFIG.regdNo}</div>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 'bold', margin: '0.2rem 0', textTransform: 'uppercase' }}>
          {ORG_CONFIG.title}
        </h1>
        <div style={{ fontSize: '0.85rem' }}>{ORG_CONFIG.subtitle}</div>
        <div style={{ fontSize: '0.75rem', marginTop: '0.2rem' }}>{ORG_CONFIG.contact.headOffice}</div>
        <div style={{ fontSize: '0.75rem' }}>
          Off: {ORG_CONFIG.contact.officePhone} | Mob: {ORG_CONFIG.contact.mobile} | Email: {ORG_CONFIG.contact.email}
        </div>
        <div style={{ fontSize: '1rem', fontWeight: 'bold', marginTop: '0.5rem', textTransform: 'uppercase' }}>
          MEMBERSHIP REGISTRATION FORM
        </div>
      </div>

      {/* S.R. Number row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.9rem', fontWeight: 'bold' }}>
        <div>S.R. No.: <span style={{ textDecoration: 'underline' }}>{d.srNo}</span></div>
        <div>Date: <span>{d.declaredOn}</span></div>
      </div>

      {/* Page 1: Personal Details */}
      <div className="print-section">
        <div className="print-section-title">Page 1 — Personal Details</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
          <div className="print-grid" style={{ flex: 1 }}>
            <div className="print-label">Full Name:</div><div>{d.fullName}</div>
            <div className="print-label">Date of Birth:</div><div>{d.dateOfBirth}</div>
            <div className="print-label">Sex:</div><div>{d.sex}</div>
            <div className="print-label">PAN No.:</div><div>{d.panMasked || '—'}</div>
            <div className="print-label">Contact No.:</div><div>{d.contactNo}</div>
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
              style={{ width: '110px', height: '130px', objectFit: 'cover', border: '1px solid #000' }}
            />
            <div style={{ fontSize: '0.7rem', marginTop: '0.2rem' }}>Photograph</div>
          </div>
        </div>
      </div>

      {/* Page 2: Background & Education */}
      <div className="print-section">
        <div className="print-section-title">Page 2 — Background &amp; Education</div>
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
          {d.referencesText && <><div className="print-label">References:</div><div>{d.referencesText}</div></>}
        </div>
      </div>

      {/* Page 3: Declaration & Signatures */}
      <div className="print-section">
        <div className="print-section-title">Page 3 — Declaration &amp; Signatures</div>
        <p style={{ fontSize: '0.78rem', fontStyle: 'italic', marginBottom: '0.75rem', lineHeight: '1.4' }}>
          I, {d.declarationName}, declare that all the information furnished in this form is true to the best of my knowledge and belief.
          I have read the terms, conditions and rules, and will abide by them and work in the interest of the organization.
        </p>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '1.5rem', fontSize: '0.82rem' }}>
          <div>
            <div>Date: {d.declaredOn}</div>
            <div>Place: {d.place}</div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <img
              src={signatureSrc}
              alt="Applicant Signature"
              style={{ width: '130px', height: '50px', objectFit: 'contain' }}
            />
            <div style={{ borderTop: '1px solid #000', width: '150px', paddingTop: '0.2rem', marginTop: '0.2rem' }}>
              Signature of Applicant
            </div>
          </div>
        </div>

        {/* Blank Chairman & Secretary signature lines per UI.md */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3rem', paddingTop: '1rem', borderTop: '1px dashed #666', fontSize: '0.85rem' }}>
          <div style={{ textAlign: 'center', width: '200px' }}>
            <div style={{ borderTop: '1px solid #000', paddingTop: '0.3rem' }}>
              Signature of Chairman
            </div>
          </div>
          <div style={{ textAlign: 'center', width: '200px' }}>
            <div style={{ borderTop: '1px solid #000', paddingTop: '0.3rem' }}>
              Signature of Secretary
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
