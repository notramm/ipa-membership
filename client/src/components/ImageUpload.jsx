import { useState, useRef } from 'react';
import { LIMITS } from '@ipa/shared';

const ACCEPT = 'image/jpeg,image/png';
const MAX_SIZES = { PHOTO: LIMITS.PHOTO_MAX_BYTES, SIGNATURE: LIMITS.SIGNATURE_MAX_BYTES };
const MAX_LABELS = { PHOTO: '2MB', SIGNATURE: '1MB' };

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ImageUpload({ kind, label, required, value, onChange, error }) {
  const [preview, setPreview] = useState(value?.preview || null);
  const [localError, setLocalError] = useState('');
  const inputRef = useRef(null);

  function handleChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setLocalError('');

    // Client-side type check (by MIME type reported by browser)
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

  const displayError = localError || error;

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

        {preview ? (
          <>
            <img src={preview} alt={`${label} preview`} className="upload-box__preview" />
            <p className="upload-box__meta text-muted mt-1">Click to replace</p>
          </>
        ) : (
          <p className="upload-box__label">
            <strong>Click to upload</strong> or drag and drop<br />
            <span>JPEG or PNG, max {MAX_LABELS[kind]}</span>
            {kind === 'PHOTO' && <span style={{ display: 'block' }}>Min 300×300 px</span>}
          </p>
        )}
      </div>

      {displayError && (
        <span className="field__error" role="alert">{displayError}</span>
      )}
    </div>
  );
}
