import { ORG_CONFIG } from '@ipa/shared';
import { useLanguage } from '../context/LanguageContext.jsx';
import LanguageToggle from './LanguageToggle.jsx';

export default function SiteHeader() {
  const { t } = useLanguage();

  return (
    <header className="site-header">
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.35rem' }}>
        <LanguageToggle variant="dark" />
      </div>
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
