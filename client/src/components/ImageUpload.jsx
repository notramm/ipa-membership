import { useState, useRef } from 'react';
import { LIMITS } from '@ipa/shared';
import { useLanguage } from '../context/LanguageContext.jsx';

const ACCEPT = 'image/jpeg,image/png';
const MAX_SIZES = {
  PHOTO: LIMITS.PHOTO_MAX_BYTES,
  SIGNATURE: LIMITS.SIGNATURE_MAX_BYTES,
  AADHAR: LIMITS.AADHAR_MAX_BYTES,
  PAN: LIMITS.PAN_MAX_BYTES
};
const MAX_LABELS = { PHOTO: '2MB', SIGNATURE: '1MB', AADHAR: '2MB', PAN: '2MB' };

export default function ImageUpload({ kind, label, required, value, onChange, onClear, error }) {
  const { t } = useLanguage();
  const [preview, setPreview] = useState(value?.preview || null);
  const [localError, setLocalError] = useState('');
  const inputRef = useRef(null);

  function handleChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setLocalError('');

    // Client-side type check
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setLocalError('File must be a JPEG or PNG image.');
      return;
    }

    // Client-side size check
    const maxBytes = MAX_SIZES[kind];
    if (file.size > maxBytes) {
      setLocalError(`File exceeds maximum size of ${MAX_LABELS[kind]}.`);
      return;
    }

    // Create preview URL
    const url = URL.createObjectURL(file);
    setPreview(url);
    onChange(file);
  }

  function handleClear(e) {
    e.stopPropagation();
    setPreview(null);
    setLocalError('');
    if (inputRef.current) inputRef.current.value = '';
    onClear?.();
  }

  const displayError = localError || error;
  const activePreview = value?.preview || preview;

  return (
    <div className="field">
      <span className={`field__label${required ? ' field__label--required' : ''}`}>{label}</span>

      <div
        className={`upload-box${displayError ? ' upload-box--error' : ''}`}
        onClick={() => inputRef.current?.click()}
        onKeyDown={e => e.key === 'Enter' && inputRef.current?.click()}
        tabIndex={0}
        role="button"
        aria-label={`Upload ${label}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="upload-box__input"
          onChange={handleChange}
          aria-hidden="true"
          tabIndex={-1}
        />

        {activePreview ? (
          <>
            <img src={activePreview} alt={`${label} preview`} className="upload-box__preview" />
            <p className="upload-box__meta text-muted mt-1">{t('uploadReplace')}</p>
            {!required && onClear && (
              <button
                type="button"
                className="btn btn--outline"
                onClick={handleClear}
                style={{ marginTop: '0.4rem', padding: '0.2rem 0.6rem', fontSize: '0.74rem' }}
              >
                {t('uploadRemove')}
              </button>
            )}
          </>
        ) : (
          <div>
            <div className="upload-box__icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <p className="upload-box__label">
              <strong>{t('uploadClick')}</strong> {t('uploadOrDrag')}<br />
              <span>{t('uploadFormatPrefix')} {MAX_LABELS[kind]}</span>
              {kind === 'PHOTO' && <span style={{ display: 'block', fontSize: '0.78rem' }}>{t('uploadMinPhoto')}</span>}
            </p>
          </div>
        )}
      </div>

      {displayError && (
        <span className="field__error" role="alert">{displayError}</span>
      )}
    </div>
  );
}
