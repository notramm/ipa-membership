import { Link } from 'react-router-dom';
import SiteHeader from '../../components/SiteHeader.jsx';
import { ORG_CONFIG } from '@ipa/shared';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { ABOUT_CONTENT } from '../../i18n/about.js';

export default function AboutUsPage() {
  const { lang, t } = useLanguage();
  const content = ABOUT_CONTENT[lang] || ABOUT_CONTENT.en;

  return (
    <div className="page">
      <SiteHeader showMenu />

      <section id="about-us" className="landing-section" style={{ paddingBottom: '1.75rem' }} aria-labelledby="about-heading">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
          <Link to="/" className="btn btn--outline" style={{ fontSize: '0.82rem' }}>
            {t('backToHome')}
          </Link>
        </div>

        <h1 id="about-heading" className="form-section__title" style={{ fontSize: '1.25rem' }}>
          {t('aboutUsHeading')} — {content.pageTitleSuffix}
        </h1>

        <div className="about-us-card" data-testid="about-us-page-content">
          <div className="about-us-tagline">
            {content.tagline}
          </div>

          <p style={{ fontWeight: 600, marginBottom: '0.55rem' }}>
            {content.welcome}
          </p>
          {content.introParagraphs.map((para, idx) => (
            <p key={idx} style={{ marginBottom: idx < content.introParagraphs.length - 1 ? '0.55rem' : undefined }}>
              {para}
            </p>
          ))}

          <div className="about-us-block">
            <h2>{content.missionTitle}</h2>
            <p>{content.missionIntro}</p>
            <p>{content.missionSubIntro}</p>
            <ul>
              {content.missionItems.map(([title, desc]) => (
                <li key={title}><strong>{title}</strong> {desc}</li>
              ))}
            </ul>
          </div>

          <div className="about-us-block">
            <h2>{content.whyJoinTitle}</h2>
            {content.whyJoinParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
            <ol>
              {content.whyJoinItems.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ol>
            <p style={{ fontWeight: 600 }}>{content.whyJoinClosing}</p>
          </div>

          <div className="about-us-block">
            <h2>{content.visionTitle}</h2>
            {content.visionParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
            <p style={{ fontWeight: 600 }}>{content.visionClosing}</p>
          </div>

          <div className="about-us-block">
            <h2>{content.joinTitle}</h2>
            {content.joinParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
            <p style={{ fontWeight: 700, color: 'var(--secondary)' }}>
              {content.joinMotto}
            </p>
            <p>{content.joinClosing}</p>
          </div>

          <div className="about-us-banner">
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: 700, letterSpacing: '0.03em' }}>
              INDIAN PRESS ASSOCIATION
            </div>
            <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#dfd59b', letterSpacing: '0.08em', marginTop: '0.15rem' }}>
              MIRA BHAYANDAR
            </div>
            <div style={{ fontSize: '0.85rem', marginTop: '0.45rem', color: '#f3f1e8' }}>
              {content.bannerPillars}
            </div>
            <div style={{ fontSize: '0.84rem', marginTop: '0.35rem', fontWeight: 600 }}>
              {content.bannerCta}
            </div>
          </div>

          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'grid', gap: '0.3rem', marginTop: '1rem' }}>
            <div><strong>{t('aboutHeadOffice')}:</strong> {ORG_CONFIG.contact.headOffice}</div>
            <div><strong>{t('aboutBranchOffice')}:</strong> {ORG_CONFIG.contact.branchOffice}</div>
            <div><strong>{t('aboutContact')}:</strong> {ORG_CONFIG.contact.mobile} | {ORG_CONFIG.contact.email}</div>
          </div>

          <div style={{ marginTop: '1.1rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/apply" className="btn btn--primary" style={{ fontSize: '0.88rem' }}>
              {t('landingApplyCta')}
            </Link>
            <Link to="/" className="btn btn--outline" style={{ fontSize: '0.88rem' }}>
              {t('backToHome')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
