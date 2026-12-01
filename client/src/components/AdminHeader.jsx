import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import LanguageToggle from './LanguageToggle.jsx';

export default function AdminHeader() {
  const { admin, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/admin/login', { replace: true });
  }

  return (
    <header className="admin-header">
      <div className="admin-header__container">
        <Link to="/admin/applications" className="admin-header__brand" title="IPA Admin Portal">
          <img
            src="/ipa-logo.png"
            alt="Indian Press Association Logo"
            className="admin-header__logo"
          />
          <span className="admin-header__title">{t('orgTitle')}</span>
          <span className="admin-header__badge">{t('adminPortalBadge')}</span>
        </Link>
        <div className="admin-header__actions">
          <LanguageToggle variant="light" />
          {admin?.email && (
            <span className="admin-header__email" title={`Logged in as ${admin.email}`}>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{ flexShrink: 0 }}
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span className="admin-header__email-text">{admin.email}</span>
            </span>
          )}
          <button
            type="button"
            className="btn btn--outline admin-header__logout-btn"
            onClick={handleLogout}
            aria-label={t('logOut')}
          >
            {t('logOut')}
          </button>
        </div>
      </div>
    </header>
  );
}
