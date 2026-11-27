import { ORG_CONFIG } from '@ipa/shared';

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header__emblem" aria-hidden="true">
        <svg
          className="site-header__emblem-svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
      </div>
      <div className="site-header__logo">
        {ORG_CONFIG.regdNo ? `Regd. No. ${ORG_CONFIG.regdNo}` : ''}
      </div>
      <div className="site-header__title">{ORG_CONFIG.title}</div>
      <div className="site-header__subtitle">{ORG_CONFIG.subtitle}</div>
      <div className="site-header__form-title">{ORG_CONFIG.formHeading}</div>
      <div className="site-header__intro">{ORG_CONFIG.introText}</div>
    </header>
  );
}
