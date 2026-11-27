import { useState, useEffect, useRef } from 'react';

export default function ImagePreviewModal({ src, title, onClose }) {
  const [imageError, setImageError] = useState(false);
  const [zoom, setZoom] = useState(1);
  const containerRef = useRef(null);
  const touchDistRef = useRef(null);

  // Keyboard navigation for zoom and escape
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        setZoom(z => Math.min(4.0, Number((z + 0.25).toFixed(2))));
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        setZoom(z => Math.max(0.5, Number((z - 0.25).toFixed(2))));
      } else if (e.key === '0') {
        e.preventDefault();
        setZoom(1);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Touch pinch-to-zoom handling
  function handleTouchStart(e) {
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      touchDistRef.current = dist;
    }
  }

  function handleTouchMove(e) {
    if (e.touches.length === 2 && touchDistRef.current) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const delta = (dist - touchDistRef.current) * 0.005;
      setZoom(z => Math.min(4.0, Math.max(0.5, Number((z + delta).toFixed(2)))));
      touchDistRef.current = dist;
    }
  }

  function handleTouchEnd() {
    touchDistRef.current = null;
  }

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
          maxWidth: '780px',
          width: '100%',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
          border: '1px solid var(--border)',
          overflow: 'hidden'
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.85rem 1.25rem',
            borderBottom: '1px solid var(--border)',
            background: 'var(--bg-subtle)'
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: '1rem',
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
            title="Close preview (Esc)"
            style={{ fontSize: '1.25rem', padding: '4px' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Zoom Controls Bar — cleanly placed above image, never covering it */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.5rem 1rem',
            background: '#f1ede2',
            borderBottom: '1px solid var(--border)'
          }}
          aria-label="Zoom controls"
        >
          <button
            type="button"
            className="btn btn--outline"
            onClick={() => setZoom(z => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
            disabled={zoom <= 0.5}
            title="Zoom Out (-)"
            aria-label="Zoom Out"
            style={{ padding: '0.25rem 0.65rem', fontSize: '0.82rem', minWidth: '32px' }}
          >
            −
          </button>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.84rem',
              fontWeight: 600,
              minWidth: '55px',
              textAlign: 'center',
              color: 'var(--text)'
            }}
          >
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            className="btn btn--outline"
            onClick={() => setZoom(z => Math.min(4.0, Number((z + 0.25).toFixed(2))))}
            disabled={zoom >= 4.0}
            title="Zoom In (+)"
            aria-label="Zoom In"
            style={{ padding: '0.25rem 0.65rem', fontSize: '0.82rem', minWidth: '32px' }}
          >
            +
          </button>
          <button
            type="button"
            className="btn btn--outline"
            onClick={() => setZoom(1)}
            disabled={zoom === 1}
            title="Reset Zoom (0)"
            aria-label="Reset Zoom"
            style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem' }}
          >
            Reset
          </button>
          <span
            className="text-muted"
            style={{ fontSize: '0.75rem', marginLeft: '0.5rem', display: 'inline-block' }}
          >
            Keyboard: + / − / 0 | Pinch to zoom
          </span>
        </div>

        {/* Image Display Area — scrollable and non-obscured */}
        <div
          ref={containerRef}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            background: '#faf8f2',
            overflow: 'auto',
            minHeight: '280px',
            touchAction: 'pan-x pan-y'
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
            <div
              style={{
                display: 'inline-block',
                transition: 'transform 0.1s ease-out',
                transform: `scale(${zoom})`,
                transformOrigin: 'center center'
              }}
            >
              <img
                src={src}
                alt={title || 'Document Preview'}
                onError={() => setImageError(true)}
                style={{
                  maxWidth: '100%',
                  maxHeight: '58vh',
                  objectFit: 'contain',
                  borderRadius: '4px',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
                  background: '#ffffff',
                  display: 'block'
                }}
              />
            </div>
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
