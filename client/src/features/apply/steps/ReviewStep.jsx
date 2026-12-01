import ErrorAlert from '../../../components/ErrorAlert.jsx';
import { formatPhone, formatDate, formatSex, formatAadhar } from '@ipa/shared';
import { useLanguage } from '../../../context/LanguageContext.jsx';

function Row({ label, value }) {
  if (!value && value !== false) return null;
  return (
    <tr>
      <th>{label}</th>
      <td style={{ whiteSpace: 'pre-line' }}>{String(value)}</td>
    </tr>
  );
}

export default function ReviewStep({ data, files, onBack, onSubmit, loading, error, onDismissError }) {
  const { t } = useLanguage();
  const d = data;
  const photoUrl = files.photo ? URL.createObjectURL(files.photo) : null;
  const aadharUrl = files.aadhar ? URL.createObjectURL(files.aadhar) : null;
  const panUrl = files.pan ? URL.createObjectURL(files.pan) : null;
  const sigUrl = files.signature ? URL.createObjectURL(files.signature) : null;

  return (
    <div>
      <div className="form-body">
        <div className="form-section">
          <h2 className="form-section__title">{t('reviewTitle')}</h2>
          <p className="text-muted" style={{ marginBottom: '1rem' }}>
            {t('reviewIntro')}
          </p>
        </div>

        {error && (
          <div style={{ marginBottom: '1.25rem' }}>
            <ErrorAlert error={error} onDismiss={onDismissError} />
          </div>
        )}

        <div className="form-section">
          <h3 className="form-section__title">{t('reviewPersonalTitle')}</h3>
          <table className="review-table">
            <tbody>
              <Row label={t('nameLabel')} value={d.fullName} />
              <Row label={t('dobLabel')} value={formatDate(d.dateOfBirth)} />
              <Row label={t('sexLabel')} value={formatSex(d.sex)} />
              <Row label={t('aadharLabel')} value={formatAadhar(d.aadharNumber)} />
              <Row label={t('panLabel')} value={d.pan ? `****${d.pan.slice(-4)}` : `— (${t('notProvided')})`} />
              <Row label={t('contactLabel')} value={formatPhone(d.contactNo)} />
              <Row label={t('emailLabel')} value={d.email} />
              <Row label={t('addressLabel')} value={d.address} />
              <Row label={t('countryLabel')} value={d.country} />
              <Row label={t('professionLabel')} value={d.profession} />
              {d.nativePlace && <Row label={t('nativePlaceLabel')} value={d.nativePlace} />}
            </tbody>
          </table>

          {(photoUrl || sigUrl || aadharUrl || panUrl) && (
            <div style={{ display: 'flex', flexWrap: 'wrap', marginTop: '1rem', gap: '1.25rem', justifyContent: 'flex-start' }}>
              {photoUrl && (
                <div style={{ textAlign: 'center' }}>
                  <p className="text-muted" style={{ marginBottom: '0.35rem', fontWeight: 500 }}>{t('applicantPhotoTitle')}</p>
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
                  <p className="text-muted" style={{ marginBottom: '0.35rem', fontWeight: 500 }}>{t('applicantSigTitle')}</p>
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
                  <p className="text-muted" style={{ marginBottom: '0.35rem', fontWeight: 500 }}>{t('applicantAadharTitle')}</p>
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
              {panUrl && (
                <div style={{ textAlign: 'center' }}>
                  <p className="text-muted" style={{ marginBottom: '0.35rem', fontWeight: 500 }}>{t('applicantPanTitle')}</p>
                  <img
                    src={panUrl}
                    alt="PAN Card"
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
          <h3 className="form-section__title">{t('reviewBackgroundTitle')}</h3>
          <table className="review-table">
            <tbody>
              {d.officeAddressContact && <Row label={t('officeAddressLabel')} value={d.officeAddressContact} />}
              {d.educationalQualification && <Row label={t('eduQualificationLabel')} value={d.educationalQualification} />}
              {d.sscBoard && <Row label={t('sscBoardLabel')} value={`${d.sscBoard}${d.sscPercent ? ` — ${d.sscPercent}%` : ''}${d.sscYear ? ` (${d.sscYear})` : ''}`} />}
              {d.hscBoard && <Row label={t('hscBoardLabel')} value={`${d.hscBoard}${d.hscPercent ? ` — ${d.hscPercent}%` : ''}${d.hscYear ? ` (${d.hscYear})` : ''}`} />}
              {d.gradUniversity && <Row label={t('gradUniLabel')} value={`${d.gradUniversity}${d.gradDegree ? `, ${d.gradDegree}` : ''}${d.gradYear ? ` (${d.gradYear})` : ''}`} />}
              {d.collegeName && <Row label={t('collegeNameLabel')} value={d.collegeName} />}
              {d.hobbies && <Row label={t('hobbiesLabel')} value={d.hobbies} />}
              {d.extracurricular && <Row label={t('extracurricularLabel')} value={d.extracurricular} />}
              {d.awardsCertificates && <Row label={t('awardsLabel')} value={d.awardsCertificates} />}
              <Row label={t('joinReasonLabel')} value={d.joinReason} />
              {Array.isArray(d.references) && d.references.length > 0 ? (
                <Row
                  label={t('referencesTitle')}
                  value={d.references.filter(r => r?.name || r?.contact).map((r, i) => `${i + 1}. ${r.name} (${r.contact})`).join('\n')}
                />
              ) : d.referencesText ? (
                <Row label={t('referencesTitle')} value={d.referencesText} />
              ) : null}
            </tbody>
          </table>
        </div>

        <div className="form-section">
          <h3 className="form-section__title">{t('reviewDeclarationTitle')}</h3>
          <table className="review-table">
            <tbody>
              <Row label={t('declarationNameLabel')} value={d.declarationName} />
              <Row label={t('placeLabel')} value={d.place} />
              <Row label={t('ageConfirmLabel')} value={t('yes')} />
              <Row label={t('criminalConfirmLabel')} value={t('declared')} />
              <Row label={t('termsLinkText')} value={t('yes')} />
              <Row label={t('privacyLinkText')} value={t('yes')} />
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
          <button className="btn btn--outline" onClick={onBack} disabled={loading}>{t('backBtn')}</button>
          <button className="btn btn--primary" onClick={onSubmit} disabled={loading || Boolean(error)}>
            {loading ? t('submittingBtn') : t('submitBtn')}
          </button>
        </div>
      </div>
    </div>
  );
}
