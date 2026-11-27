import { useState, useEffect } from 'react';

export default function ImagePreviewModal({ src, title, onClose }) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!src) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(10, 25, 18, 0.75)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.25rem',
        zIndex: 2000,
        animation: 'fadeIn 0.2s ease-in-out'
      }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Image Preview'}
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: 'var(--radius)',
          maxWidth: '720px',
          width: '100%',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
          border: '1px solid var(--border)',
          overflow: 'hidden'
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1rem 1.25rem',
            borderBottom: '1px solid var(--border)',
            background: 'var(--bg-subtle)'
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: '1.05rem',
              color: 'var(--secondary)',
              fontFamily: 'var(--font-display)',
              fontWeight: 700
            }}
          >
            {title || 'Document Preview'}
          </h3>
          <button
            type="button"
            className="alert__close"
            onClick={onClose}
            aria-label="Close preview"
            title="Close preview"
            style={{ fontSize: '1.25rem', padding: '4px' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Image Display Area */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            background: '#f8f9fa',
            overflow: 'auto',
            minHeight: '260px'
          }}
        >
          {imageError ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto 0.75rem', display: 'block', opacity: 0.6 }}>
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              <p style={{ fontWeight: 600, color: 'var(--text)', marginBottom: '0.25rem' }}>Image could not be loaded</p>
              <p style={{ fontSize: '0.84rem' }}>The requested document might be missing or in an unsupported format.</p>
            </div>
          ) : (
            <img
              src={src}
              alt={title || 'Document Preview'}
              onError={() => setImageError(true)}
              style={{
                maxWidth: '100%',
                maxHeight: '65vh',
                objectFit: 'contain',
                borderRadius: '4px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
                background: '#ffffff'
              }}
            />
          )}
        </div>

        {/* Footer Actions */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.85rem 1.25rem',
            borderTop: '1px solid var(--border)',
            background: '#ffffff'
          }}
        >
          {!imageError ? (
            <a
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--outline"
              style={{ fontSize: '0.82rem', padding: '0.4rem 0.85rem' }}
            >
              Open in New Window ↗
            </a>
          ) : (
            <div />
          )}
          <button
            type="button"
            className="btn btn--primary"
            onClick={onClose}
            style={{ fontSize: '0.82rem', padding: '0.4rem 1.1rem' }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
