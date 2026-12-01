import { ORG_CONFIG } from '@ipa/shared';

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header__brand">
        <img
          src="/ipa-logo.png"
          alt="Indian Press Association Logo"
          className="site-header__emblem"
        />
        <div className="site-header__brand-text">
          <div className="site-header__logo">
            {ORG_CONFIG.regdNo ? `Regd. No. ${ORG_CONFIG.regdNo}` : ''}
          </div>
          <div className="site-header__title">{ORG_CONFIG.title}</div>
          <div className="site-header__subtitle">{ORG_CONFIG.subtitle}</div>
        </div>
      </div>
      <div className="site-header__form-title">{ORG_CONFIG.formHeading}</div>
      <div className="site-header__intro">{ORG_CONFIG.introText}</div>
    </header>
  );
}
