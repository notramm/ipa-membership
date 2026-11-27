import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Field, Input } from '../../../components/FormField.jsx';
import { TERMS_AND_CONDITIONS, CURRENT_TERMS_VERSION, CURRENT_PRIVACY_VERSION } from '@ipa/shared';
import { Link } from 'react-router-dom';

export default function Step3Terms({ data, onBack, onNext, onClearError }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setFocus,
    watch
  } = useForm({
    defaultValues: {
      termsVersion: CURRENT_TERMS_VERSION,
      privacyVersion: CURRENT_PRIVACY_VERSION,
      ...data
    },
    mode: 'onChange'
  });

  useEffect(() => {
    const subscription = watch(() => {
      if (onClearError) onClearError();
    });
    return () => subscription.unsubscribe();
  }, [watch, onClearError]);

  useEffect(() => {
    const firstError = Object.keys(errors)[0];
    if (firstError) setFocus(firstError);
  }, [errors, setFocus]);

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <form onSubmit={handleSubmit(onNext)} noValidate>
      <div className="form-body">
        <div className="form-section">
          <h2 className="form-section__title">Terms and Conditions</h2>
          <div className="terms-container" style={{ maxHeight: '280px', overflowY: 'auto', WebkitOverflowScrolling: 'touch', padding: '1rem', background: 'var(--bg-subtle)', border: '1.5px solid var(--border)', borderRadius: 'var(--radius)' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--secondary)', marginBottom: '0.5rem' }}>
              {TERMS_AND_CONDITIONS.title}
            </h3>
            <ol style={{ paddingLeft: '1.25rem', margin: '0.5rem 0' }}>
              {TERMS_AND_CONDITIONS.rules.map(r => (
                <li key={r.number} style={{ marginBottom: '0.5rem', fontSize: '0.86rem', lineHeight: '1.55', color: 'var(--text)' }}>
                  {r.text}
                </li>
              ))}
            </ol>
            <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border)', paddingTop: '0.85rem' }}>
              <strong style={{ fontSize: '0.88rem', color: 'var(--secondary)' }}>ADMISSION FEE &amp; SUBSCRIPTION</strong>
              <p style={{ marginTop: '0.35rem', fontSize: '0.84rem', lineHeight: '1.5', color: 'var(--text)' }}>
                {TERMS_AND_CONDITIONS.admissionFeeClause.intro}
              </p>
              <div style={{ overflowX: 'auto', margin: '0.6rem 0' }}>
                <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: '320px', fontSize: '0.82rem' }}>
                  <thead>
                    <tr style={{ background: 'var(--secondary-tint)' }}>
                      <th style={{ border: '1px solid var(--border)', padding: '6px 8px', textAlign: 'left', fontWeight: 600 }}>Category</th>
                      <th style={{ border: '1px solid var(--border)', padding: '6px 8px', textAlign: 'center', fontWeight: 600 }}>At admission</th>
                      <th style={{ border: '1px solid var(--border)', padding: '6px 8px', textAlign: 'center', fontWeight: 600 }}>Annual</th>
                      <th style={{ border: '1px solid var(--border)', padding: '6px 8px', textAlign: 'center', fontWeight: 600 }}>Foreign</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ border: '1px solid var(--border)', padding: '6px 8px', fontWeight: 600 }}>
                        {TERMS_AND_CONDITIONS.admissionFeeClause.category}
                      </td>
                      <td style={{ border: '1px solid var(--border)', padding: '6px 8px', textAlign: 'center' }}>
                        {TERMS_AND_CONDITIONS.admissionFeeClause.admissionFee}
                      </td>
                      <td style={{ border: '1px solid var(--border)', padding: '6px 8px', textAlign: 'center' }}>
                        {TERMS_AND_CONDITIONS.admissionFeeClause.annualSubscription}
                      </td>
                      <td style={{ border: '1px solid var(--border)', padding: '6px 8px', textAlign: 'center' }}>
                        {TERMS_AND_CONDITIONS.admissionFeeClause.foreignMember}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p style={{ marginTop: '0.45rem', fontSize: '0.82rem', lineHeight: '1.5', color: 'var(--text)' }}>
                {TERMS_AND_CONDITIONS.admissionFeeClause.subclause}
              </p>
              <p style={{ marginTop: '0.4rem', fontStyle: 'italic', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Note: Fee information is for display only. No payment is collected through this online form.
              </p>
            </div>
          </div>

          <div className="field" style={{ marginTop: '0.85rem' }}>
            <label className="field__checkbox-label">
              <input
                type="checkbox"
                {...register('termsAccepted', { required: 'You must accept the Terms and Conditions' })}
              />
              <span>I have read and accept the <Link to="/terms" target="_blank" className="link">Terms and Conditions</Link> <span style={{ color: 'var(--error)', fontWeight: 'bold' }}>*</span></span>
            </label>
            {errors.termsAccepted && (
              <span className="field__error" role="alert">{errors.termsAccepted.message}</span>
            )}
          </div>

          <div className="field">
            <label className="field__checkbox-label">
              <input
                type="checkbox"
                {...register('privacyConsented', { required: 'You must consent to the privacy notice' })}
              />
              <span>I consent to the collection of my personal data as described in the <Link to="/privacy" target="_blank" className="link">Privacy Notice</Link> <span style={{ color: 'var(--error)', fontWeight: 'bold' }}>*</span></span>
            </label>
            {errors.privacyConsented && (
              <span className="field__error" role="alert">{errors.privacyConsented.message}</span>
            )}
          </div>
        </div>

        <div className="form-section">
          <h2 className="form-section__title">Declaration</h2>
          <p style={{ fontSize: '0.86rem', marginBottom: '0.85rem', lineHeight: '1.65', color: 'var(--text)', background: 'var(--bg-subtle)', padding: '0.85rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
            {TERMS_AND_CONDITIONS.declarationText}
          </p>

          <div className="field">
            <label className="field__checkbox-label">
              <input
                type="checkbox"
                {...register('ageConfirmed', { required: 'Please confirm that you are at least 18 years of age' })}
              />
              <span>I confirm I am at least 18 years of age <span style={{ color: 'var(--error)', fontWeight: 'bold' }}>*</span></span>
            </label>
            {errors.ageConfirmed && (
              <span className="field__error" role="alert">{errors.ageConfirmed.message}</span>
            )}
          </div>

          <div className="field">
            <label className="field__checkbox-label">
              <input
                type="checkbox"
                {...register('noCriminalBackgroundDeclared', {
                  required: 'Please confirm the criminal background declaration'
                })}
              />
              <span>I declare that I have no criminal background <span style={{ color: 'var(--error)', fontWeight: 'bold' }}>*</span></span>
            </label>
            {errors.noCriminalBackgroundDeclared && (
              <span className="field__error" role="alert">{errors.noCriminalBackgroundDeclared.message}</span>
            )}
          </div>

          <Field id="declarationName" label="Full Name (as declaration)" required
            error={errors.declarationName?.message}
            hint="Must match the name you entered on Page 1">
            <Input
              id="declarationName"
              error={errors.declarationName}
              placeholder="Your full name"
              {...register('declarationName', { required: 'Please enter your full name as your declaration signature' })}
            />
          </Field>

          <Field id="place" label="Place" required error={errors.place?.message}>
            <Input
              id="place"
              error={errors.place}
              placeholder="City / Town"
              {...register('place', {
                required: 'Please enter your current town or city',
                maxLength: { value: 150, message: 'Must be 150 characters or fewer' }
              })}
            />
          </Field>

          {/* Hidden version fields */}
          <input type="hidden" value={CURRENT_TERMS_VERSION} {...register('termsVersion')} />
          <input type="hidden" value={CURRENT_PRIVACY_VERSION} {...register('privacyVersion')} />
        </div>
      </div>

      <div className="form-nav" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '0.75rem' }}>
        {hasErrors && (
          <div className="alert alert--error" style={{ marginBottom: 0, padding: '0.75rem 1rem', fontSize: '0.86rem' }}>
            Please accept the required declarations and consents before continuing.
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <button type="button" className="btn btn--outline" onClick={onBack}>← Back</button>
          <button type="submit" className="btn btn--primary" disabled={hasErrors}>Review Application →</button>
        </div>
      </div>
    </form>
  );
}

