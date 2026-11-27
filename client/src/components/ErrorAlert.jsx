export default function ErrorAlert({ error, onDismiss, className = '' }) {
  if (!error) return null;

  const title = typeof error === 'object' && error.title ? error.title : 'Submission Error';
  const message = typeof error === 'object' ? error.message : String(error);
  const details = typeof error === 'object' && Array.isArray(error.details) ? error.details : null;

  return (
    <div className={`alert alert--error alert--prominent ${className}`} role="alert" aria-live="assertive">
      <div className="alert__header">
        <svg
          className="alert__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>

        <div className="alert__content">
          {title && <div className="alert__title">{title}</div>}
          {message && <div className="alert__message">{message}</div>}
          {details && details.length > 0 && (
            <ul className="alert__list">
              {details.map((detail, idx) => (
                <li key={idx}>{detail}</li>
              ))}
            </ul>
          )}
        </div>

        {onDismiss && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
            <button
              type="button"
              className="btn btn--outline"
              onClick={onDismiss}
              style={{
                fontSize: '0.8rem',
                padding: '0.35rem 0.65rem',
                borderColor: 'var(--error-border)',
                color: 'var(--error)',
                background: '#fff'
              }}
            >
              Dismiss
            </button>
            <button
              type="button"
              className="alert__close"
              onClick={onDismiss}
              aria-label="Dismiss error"
              title="Dismiss error"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
