function Row({ label, value }) {
  if (!value && value !== false) return null;
  return (
    <tr>
      <th>{label}</th>
      <td>{String(value)}</td>
    </tr>
  );
}

export default function ReviewStep({ data, files, onBack, onSubmit, loading, error }) {
  const d = data;
  const photoUrl = files.photo ? URL.createObjectURL(files.photo) : null;
  const sigUrl = files.signature ? URL.createObjectURL(files.signature) : null;

  return (
    <div>
      <div className="form-body">
        <div className="form-section">
          <h2 className="form-section__title">Review Your Application</h2>
          <p className="text-muted">Please review before submitting. Use Back to correct any detail.</p>
        </div>

        {error && <div className="alert alert--error">{error}</div>}

        <div className="form-section">
          <h3 className="form-section__title">Personal</h3>
          <table className="review-table">
            <tbody>
              <Row label="Name" value={d.fullName} />
              <Row label="Date of Birth" value={d.dateOfBirth} />
              <Row label="Sex" value={d.sex} />
              <Row label="PAN No." value={d.pan ? `****${d.pan.slice(-4)}` : '— (not provided)'} />
              <Row label="Contact No." value={d.contactNo} />
              <Row label="Email" value={d.email} />
              <Row label="Address" value={d.address} />
              <Row label="Country" value={d.country} />
              <Row label="Profession" value={d.profession} />
              {d.nativePlace && <Row label="Native Place" value={d.nativePlace} />}
            </tbody>
          </table>

          {(photoUrl || sigUrl) && (
            <div className="field-row" style={{ marginTop: '0.5rem', gap: '1rem' }}>
              {photoUrl && (
                <div style={{ textAlign: 'center' }}>
                  <p className="text-muted" style={{ marginBottom: '0.25rem' }}>Photograph</p>
                  <img src={photoUrl} alt="Photograph" style={{ maxWidth: '120px', border: '1px solid #ccc', borderRadius: '4px' }} />
                </div>
              )}
              {sigUrl && (
                <div style={{ textAlign: 'center' }}>
                  <p className="text-muted" style={{ marginBottom: '0.25rem' }}>Signature</p>
                  <img src={sigUrl} alt="Signature" style={{ maxWidth: '120px', border: '1px solid #ccc', borderRadius: '4px' }} />
                </div>
              )}
            </div>
          )}
        </div>

        <div className="form-section">
          <h3 className="form-section__title">Background</h3>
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
              {d.referencesText && <Row label="References" value={d.referencesText} />}
            </tbody>
          </table>
        </div>

        <div className="form-section">
          <h3 className="form-section__title">Declaration</h3>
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

      <div className="form-nav">
        <button className="btn btn--outline" onClick={onBack} disabled={loading}>← Back</button>
        <button className="btn btn--primary" onClick={onSubmit} disabled={loading}>
          {loading ? <><span className="spinner" /> Submitting…</> : 'Submit Application'}
        </button>
      </div>
    </div>
  );
}
