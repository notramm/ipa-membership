import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SiteHeader from '../../components/SiteHeader.jsx';
import { loginAdmin } from '../../api/http.js';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await loginAdmin(email, password);
      // Store csrfToken in sessionStorage for subsequent write actions
      if (data.csrfToken) {
        sessionStorage.setItem('adminCsrfToken', data.csrfToken);
      }
      navigate('/admin/applications');
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <SiteHeader />
      <div className="form-body" style={{ maxWidth: '420px', margin: '2rem auto 0' }}>
        <div className="form-section">
          <h2 className="form-section__title">Admin Login</h2>

          {error && <div className="alert alert--error" role="alert">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label className="field__label" htmlFor="email">Email</label>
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

            <div style={{ marginTop: '1.5rem' }}>
              <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
                {loading ? <><span className="spinner" /> Logging in…</> : 'Log In'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
