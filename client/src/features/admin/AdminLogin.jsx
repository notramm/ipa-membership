import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import SiteHeader from '../../components/SiteHeader.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login, isAuthenticated, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // If already authenticated and not loading, redirect to applications dashboard
  if (!isLoading && isAuthenticated) {
    return <Navigate to="/admin/applications" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/admin/applications', { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page" style={{ maxWidth: '460px' }}>
      <SiteHeader />
      <div className="form-body" style={{ padding: '2rem 1.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: 'var(--secondary-tint)',
              color: 'var(--secondary)',
              border: '1px solid var(--primary-border)',
              marginBottom: '0.75rem'
            }}
            aria-hidden="true"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <h2 className="form-section__title" style={{ justifyContent: 'center', border: 'none', margin: 0, padding: 0 }}>
            Admin Login
          </h2>
          <p className="text-muted" style={{ marginTop: '0.35rem' }}>
            Authorised personnel portal access
          </p>
        </div>

        {error && <div className="alert alert--error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label className="field__label" htmlFor="email">Admin Email</label>
            <input
              id="email"
              type="email"
              className="field__input"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="admin@example.com"
              required
            />
          </div>

          <div className="field">
            <label className="field__label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="field__input"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••••••"
              required
            />
          </div>

          <div style={{ marginTop: '1.75rem' }}>
            <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
              {loading ? 'Authenticating…' : 'Log In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
