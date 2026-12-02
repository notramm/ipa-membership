import { Link } from 'react-router-dom';
import SiteHeader from '../../components/SiteHeader.jsx';
import { ORG_CONFIG } from '@ipa/shared';
import { useLanguage } from '../../context/LanguageContext.jsx';

function PortraitPlaceholderIcon({ size = 40 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ opacity: 0.55 }}
      aria-hidden="true"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

export default function LandingPage() {
  const { t } = useLanguage();

  const members = [
    { key: 'm1', name: t('memberNamePlaceholder1') },
    { key: 'm2', name: t('memberNamePlaceholder2') },
    { key: 'm3', name: t('memberNamePlaceholder3') }
  ];

  return (
    <div className="page">
      <SiteHeader showMenu />

      {/* Top CTA Banner redirecting to /apply */}
      <section className="landing-section">
        <div className="landing-cta-box">
          <h1 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--secondary)', marginBottom: '0.45rem' }}>
            {t('landingHeroTitle')}
          </h1>
          <p className="text-muted" style={{ maxWidth: '560px', margin: '0 auto 1.15rem', lineHeight: 1.55 }}>
            {t('landingHeroDesc')}
          </p>
          <Link
            to="/apply"
            className="btn btn--primary"
            data-testid="landing-apply-btn"
            style={{ fontSize: '0.96rem', padding: '0.7rem 1.65rem' }}
          >
            {t('landingApplyCta')}
          </Link>
        </div>
      </section>

      {/* Middle Section: Leadership / President */}
      <section className="landing-section" aria-labelledby="leadership-heading">
        <h2 id="leadership-heading" className="form-section__title" style={{ justifyContent: 'center' }}>
          {t('leadershipHeading')}
        </h2>

        <div className="landing-president-card" data-testid="president-section">
          <div className="landing-photo-frame landing-photo-frame--president">
            <PortraitPlaceholderIcon size={50} />
            <span style={{ fontSize: '0.72rem', marginTop: '0.35rem', fontWeight: 500 }}>
              {t('presidentPhotoPlaceholder')}
            </span>
          </div>
          <div style={{ fontSize: '1.12rem', fontWeight: 700, color: 'var(--text)', marginTop: '0.85rem' }}>
            {t('presidentNamePlaceholder')}
          </div>
          <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--secondary)', marginTop: '0.15rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {t('designationPresident')}
          </div>
        </div>
      </section>

      {/* Bottom Section: 3 Members Grid in a single horizontal row */}
      <section className="landing-section" aria-labelledby="members-heading">
        <h2 id="members-heading" className="form-section__title" style={{ justifyContent: 'center' }}>
          {t('membersHeading')}
        </h2>

        <div className="landing-members-grid" data-testid="members-grid">
          {members.map(member => (
            <div key={member.key} className="landing-member-card">
              <div className="landing-photo-frame landing-photo-frame--member">
                <PortraitPlaceholderIcon size={32} />
                <span style={{ fontSize: '0.62rem', marginTop: '0.2rem', fontWeight: 500, padding: '0 0.25rem' }}>
                  {t('memberPhotoPlaceholder')}
                </span>
              </div>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text)', marginTop: '0.65rem', lineHeight: 1.25 }}>
                {member.name}
              </div>
              <div style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                {t('designationMember')}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* About Us Section */}
      <section id="about-us" className="landing-section" style={{ marginTop: '0.5rem' }} aria-labelledby="about-heading">
        <h2 id="about-heading" className="form-section__title">
          {t('aboutUsHeading')}
        </h2>
        <div
          style={{
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            padding: '1.1rem 1.25rem',
            fontSize: '0.88rem',
            lineHeight: 1.6,
            color: 'var(--text)'
          }}
        >
          <p style={{ marginBottom: '0.85rem' }}>{t('aboutUsBody')}</p>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'grid', gap: '0.3rem' }}>
            <div><strong>{t('aboutHeadOffice')}:</strong> {ORG_CONFIG.contact.headOffice}</div>
            <div><strong>{t('aboutBranchOffice')}:</strong> {ORG_CONFIG.contact.branchOffice}</div>
            <div><strong>{t('aboutContact')}:</strong> {ORG_CONFIG.contact.mobile} | {ORG_CONFIG.contact.email}</div>
          </div>
          <div style={{ marginTop: '1rem' }}>
            <Link to="/apply" className="btn btn--outline" style={{ fontSize: '0.84rem' }}>
              {t('landingApplyCta')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
