import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import SiteHeader from '../../components/SiteHeader.jsx';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function AdminLogin() {
  const { t } = useLanguage();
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
      if (err.code === 'ACCOUNT_LOCKED') {
        setError({
          title: 'Account Temporarily Locked',
          message: 'Too many incorrect attempts were detected. For your security, this account is temporarily locked for 15 minutes. Please try again later.'
        });
      } else if (err.code === 'TOO_MANY_REQUESTS') {
        setError({
          title: 'Too Many Attempts',
          message: 'Multiple sign-in attempts were made from this network. Please wait a few moments before trying again.'
        });
      } else if (err.code === 'INVALID_CREDENTIALS') {
        setError({
          title: 'Incorrect Credentials',
          message: 'The email address or password does not match our records. Please check your credentials and try again.'
        });
      } else {
        setError({
          title: 'Unable to Sign In',
          message: err.message || 'We could not sign you in at this time. Please check your connection and try again.'
        });
      }
    } finally {
      setLoading(false);
    }
  }

  function handleInputChange(setter) {
    return (e) => {
      if (error) setError(null);
      setter(e.target.value);
    };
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
            {t('adminLoginTitle')}
          </h2>
          <p className="text-muted" style={{ marginTop: '0.35rem' }}>
            {t('adminLoginSubtitle')}
          </p>
        </div>

        {error && (
          <div style={{ marginBottom: '1.25rem' }}>
            <ErrorAlert error={error} onDismiss={() => setError(null)} />
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label className="field__label" htmlFor="email">{t('adminEmailLabel')}</label>
            <input
              id="email"
              type="email"
              className="field__input"
              value={email}
              onChange={handleInputChange(setEmail)}
              placeholder="admin@example.com"
              required
            />
          </div>

          <div className="field">
            <label className="field__label" htmlFor="password">{t('passwordLabel')}</label>
            <input
              id="password"
              type="password"
              className="field__input"
              value={password}
              onChange={handleInputChange(setPassword)}
              placeholder="••••••••••••"
              required
            />
          </div>

          <div style={{ marginTop: '1.75rem' }}>
            <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
              {loading ? t('loggingInBtn') : t('logInBtn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
