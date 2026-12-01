import ErrorAlert from '../../../components/ErrorAlert.jsx';
import { formatPhone, formatDate, formatSex, formatAadhar } from '@ipa/shared';

function Row({ label, value }) {
  if (!value && value !== false) return null;
  return (
    <tr>
      <th>{label}</th>
      <td>{String(value)}</td>
    </tr>
  );
}

export default function ReviewStep({ data, files, onBack, onSubmit, loading, error, onDismissError }) {
  const d = data;
  const photoUrl = files.photo ? URL.createObjectURL(files.photo) : null;
  const aadharUrl = files.aadhar ? URL.createObjectURL(files.aadhar) : null;
  const sigUrl = files.signature ? URL.createObjectURL(files.signature) : null;

  return (
    <div>
      <div className="form-body">
        <div className="form-section">
          <h2 className="form-section__title">Review Your Application</h2>
          <p className="text-muted" style={{ marginBottom: '1rem' }}>
            Please verify all details carefully before final submission. Use the Back button to make corrections.
          </p>
        </div>

        {error && (
          <div style={{ marginBottom: '1.25rem' }}>
            <ErrorAlert error={error} onDismiss={onDismissError} />
          </div>
        )}

        <div className="form-section">
          <h3 className="form-section__title">Personal Details</h3>
          <table className="review-table">
            <tbody>
              <Row label="Name" value={d.fullName} />
              <Row label="Date of Birth" value={formatDate(d.dateOfBirth)} />
              <Row label="Sex" value={formatSex(d.sex)} />
              <Row label="Aadhar No." value={formatAadhar(d.aadharNumber)} />
              <Row label="PAN No." value={d.pan ? `****${d.pan.slice(-4)}` : '— (not provided)'} />
              <Row label="Contact No." value={formatPhone(d.contactNo)} />
              <Row label="Email" value={d.email} />
              <Row label="Address" value={d.address} />
              <Row label="Country" value={d.country} />
              <Row label="Profession" value={d.profession} />
              {d.nativePlace && <Row label="Native Place" value={d.nativePlace} />}
            </tbody>
          </table>

          {(photoUrl || sigUrl || aadharUrl) && (
            <div style={{ display: 'flex', flexWrap: 'wrap', marginTop: '1rem', gap: '1.25rem', justifyContent: 'flex-start' }}>
              {photoUrl && (
                <div style={{ textAlign: 'center' }}>
                  <p className="text-muted" style={{ marginBottom: '0.35rem', fontWeight: 500 }}>Applicant Photograph</p>
                  <img
                    src={photoUrl}
                    alt="Photograph"
                    style={{
                      maxWidth: '120px',
                      maxHeight: '120px',
                      border: '1.5px solid var(--primary-border)',
                      borderRadius: 'var(--radius)',
                      boxShadow: 'var(--shadow-sm)'
                    }}
                  />
                </div>
              )}
              {sigUrl && (
                <div style={{ textAlign: 'center' }}>
                  <p className="text-muted" style={{ marginBottom: '0.35rem', fontWeight: 500 }}>Applicant Signature</p>
                  <img
                    src={sigUrl}
                    alt="Signature"
                    style={{
                      maxWidth: '150px',
                      maxHeight: '60px',
                      border: '1.5px solid var(--primary-border)',
                      borderRadius: 'var(--radius)',
                      boxShadow: 'var(--shadow-sm)',
                      background: '#fff',
                      padding: '0.2rem',
                      objectFit: 'contain'
                    }}
                  />
                </div>
              )}
              {aadharUrl && (
                <div style={{ textAlign: 'center' }}>
                  <p className="text-muted" style={{ marginBottom: '0.35rem', fontWeight: 500 }}>Applicant Aadhar Card</p>
                  <img
                    src={aadharUrl}
                    alt="Aadhar Card"
                    style={{
                      maxWidth: '160px',
                      maxHeight: '100px',
                      border: '1.5px solid var(--primary-border)',
                      borderRadius: 'var(--radius)',
                      boxShadow: 'var(--shadow-sm)',
                      background: '#fff',
                      padding: '0.2rem',
                      objectFit: 'contain'
                    }}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        <div className="form-section">
          <h3 className="form-section__title">Background &amp; Office</h3>
          <table className="review-table">
            <tbody>
              {d.officeAddressContact && <Row label="Office Address" value={d.officeAddressContact} />}
              {d.educationalQualification && <Row label="Education" value={d.educationalQualification} />}
              {d.sscBoard && <Row label="10th Board" value={`${d.sscBoard}${d.sscPercent ? ` — ${d.sscPercent}%` : ''}${d.sscYear ? ` (${d.sscYear})` : ''}`} />}
              {d.hscBoard && <Row label="12th Board" value={`${d.hscBoard}${d.hscPercent ? ` — ${d.hscPercent}%` : ''}${d.hscYear ? ` (${d.hscYear})` : ''}`} />}
              {d.gradUniversity && <Row label="Graduation" value={`${d.gradUniversity}${d.gradDegree ? `, ${d.gradDegree}` : ''}${d.gradYear ? ` (${d.gradYear})` : ''}`} />}
              {d.collegeName && <Row label="College" value={d.collegeName} />}
              {d.hobbies && <Row label="Hobbies" value={d.hobbies} />}
              {d.extracurricular && <Row label="Extracurricular" value={d.extracurricular} />}
              {d.awardsCertificates && <Row label="Awards" value={d.awardsCertificates} />}
              <Row label="Reason for joining" value={d.joinReason} />
              {Array.isArray(d.references) && d.references.length > 0 ? (
                <Row
                  label="References"
                  value={d.references.filter(r => r?.name || r?.contact).map((r, i) => `${i + 1}. ${r.name} (${r.contact})`).join('\n')}
                />
              ) : d.referencesText ? (
                <Row label="References" value={d.referencesText} />
              ) : null}
            </tbody>
          </table>
        </div>

        <div className="form-section">
          <h3 className="form-section__title">Declaration &amp; Consents</h3>
          <table className="review-table">
            <tbody>
              <Row label="Declaration Name" value={d.declarationName} />
              <Row label="Place" value={d.place} />
              <Row label="Age confirmed" value="Yes" />
              <Row label="No criminal background" value="Declared" />
              <Row label="Terms accepted" value="Yes" />
              <Row label="Privacy consent" value="Yes" />
            </tbody>
          </table>
        </div>
      </div>

      <div className="form-nav" style={{ flexDirection: 'column', gap: '0.85rem', alignItems: 'stretch' }}>
        {error && (
          <div style={{ width: '100%' }}>
            <ErrorAlert error={error} onDismiss={onDismissError} />
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <button className="btn btn--outline" onClick={onBack} disabled={loading}>← Back</button>
          <button className="btn btn--primary" onClick={onSubmit} disabled={loading || Boolean(error)}>
            {loading ? 'Submitting Application…' : 'Submit Application'}
          </button>
        </div>
      </div>
    </div>
  );
}
