import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ORG_CONFIG } from '@ipa/shared';
import { useLanguage } from '../context/LanguageContext.jsx';
import LanguageToggle from './LanguageToggle.jsx';

export default function SiteHeader({ showMenu = false }) {
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutsideClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  function handleAboutClick() {
    setMenuOpen(false);
    const el = document.getElementById('about-us');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <header className="site-header" ref={menuRef}>
      <div className="site-header__top-bar">
        {showMenu ? (
          <button
            type="button"
            className="site-header__menu-btn"
            aria-label={t('menuAria')}
            aria-expanded={menuOpen}
            aria-controls="site-nav-dropdown"
            data-testid="hamburger-menu-btn"
            onClick={() => setMenuOpen(prev => !prev)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        ) : (
          <span />
        )}
        <LanguageToggle variant="dark" />
      </div>

      {showMenu && menuOpen && (
        <nav
          id="site-nav-dropdown"
          className="site-header__dropdown"
          aria-label="Site navigation"
          data-testid="hamburger-menu-dropdown"
        >
          <button
            type="button"
            className="site-header__dropdown-item"
            onClick={handleAboutClick}
          >
            {t('menuAboutUs')}
          </button>
          <Link
            to="/apply"
            className="site-header__dropdown-item"
            onClick={() => setMenuOpen(false)}
          >
            {t('menuRegistration')}
          </Link>
        </nav>
      )}
      <div className="site-header__brand">
        <img
          src="/ipa-logo.png"
          alt="Indian Press Association Logo"
          className="site-header__emblem"
        />
        <div className="site-header__brand-text">
          <div className="site-header__logo">
            {ORG_CONFIG.regdNo ? `${t('regdNoPrefix')} ${ORG_CONFIG.regdNo}` : ''}
          </div>
          <div className="site-header__title">{t('orgTitle')}</div>
          <div className="site-header__subtitle">{t('orgSubtitle')}</div>
        </div>
      </div>
      <div className="site-header__form-title">{t('formHeading')}</div>
      <div className="site-header__intro">{t('introText')}</div>
    </header>
  );
}
