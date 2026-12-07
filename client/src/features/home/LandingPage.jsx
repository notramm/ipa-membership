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

const CORE_MEMBERS = [
  'Dharmendra Pal',
  'English Khan',
  'Arvind Joshi',
  'Vivek More',
  'Jitesh Vora',
  'Mehboob Qureshi'
];

export default function LandingPage() {
  const { t } = useLanguage();

  const officeBearers = [
    {
      key: 'secretary',
      name: 'Ghanshyam Ambokar',
      role: t('designationSecretary'),
      photo: '/team/secretary.jpeg'
    },
    {
      key: 'treasurer',
      name: 'Seshmani Yadav',
      role: t('designationTreasurer'),
      photo: '/team/treasurer.jpeg'
    }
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

      {/* Leadership Team: President + 2 Office Bearers */}
      <section className="landing-section" aria-labelledby="leadership-heading">
        <h2 id="leadership-heading" className="form-section__title" style={{ justifyContent: 'center' }}>
          {t('leadershipHeading')}
        </h2>
        <p
          style={{
            textAlign: 'center',
            fontWeight: 600,
            color: 'var(--secondary)',
            fontSize: '0.92rem',
            marginBottom: '0.4rem'
          }}
        >
          {t('leadershipOrgSubtitle')}
        </p>
        <p
          className="text-muted"
          style={{
            textAlign: 'center',
            maxWidth: '640px',
            margin: '0 auto 0.5rem',
            fontSize: '0.88rem',
            lineHeight: 1.55
          }}
        >
          {t('leadershipIntro')}
        </p>

        {/* President */}
        <div className="landing-president-card" data-testid="president-section">
          <div className="landing-photo-frame landing-photo-frame--president">
            <img src="/team/president.jpeg" alt="Prabhakar Dashrath Giri — President" />
          </div>
          <div style={{ fontSize: '1.12rem', fontWeight: 700, color: 'var(--text)', marginTop: '0.85rem' }}>
            Prabhakar Dashrath Giri
          </div>
          <div
            style={{
              fontSize: '0.88rem',
              fontWeight: 600,
              color: 'var(--secondary)',
              marginTop: '0.15rem',
              textTransform: 'uppercase',
              letterSpacing: '0.06em'
            }}
          >
            {t('designationPresident')}
          </div>
        </div>

        {/* 2 Office Bearers: Secretary & Treasurer */}
        <div className="landing-office-bearers-grid" data-testid="office-bearers-grid">
          {officeBearers.map(member => (
            <div key={member.key} className="landing-member-card">
              <div className="landing-photo-frame landing-photo-frame--office-bearer">
                <img src={member.photo} alt={`${member.name} — ${member.role}`} />
              </div>
              <div style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--text)', marginTop: '0.7rem', lineHeight: 1.25 }}>
                {member.name}
              </div>
              <div
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: 'var(--secondary)',
                  marginTop: '0.2rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}
              >
                {member.role}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Core Team Members (6 Members) */}
      <section className="landing-section" style={{ paddingBottom: '1.75rem' }} aria-labelledby="members-heading">
        <h2 id="members-heading" className="form-section__title" style={{ justifyContent: 'center' }}>
          {t('membersHeading')}
        </h2>

        <div className="landing-members-grid" data-testid="members-grid">
          {CORE_MEMBERS.map(name => (
            <div key={name} className="landing-member-card">
              <div className="landing-photo-frame landing-photo-frame--member">
                <PortraitPlaceholderIcon size={32} />
                <span style={{ fontSize: '0.62rem', marginTop: '0.2rem', fontWeight: 500, padding: '0 0.25rem' }}>
                  {t('memberPhotoPlaceholder')}
                </span>
              </div>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text)', marginTop: '0.65rem', lineHeight: 1.25 }}>
                {name}
              </div>
              <div style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                {t('designationCoreMember')}
              </div>
            </div>
          ))}
        </div>

        {/* Core Member & Leadership Team Details */}
        <div className="landing-leadership-summary" data-testid="leadership-team-details">
          <div style={{ fontWeight: 700, color: 'var(--secondary)', fontSize: '0.96rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
            OUR LEADERSHIP TEAM
          </div>
          <div style={{ fontWeight: 600, color: 'var(--text)', marginTop: '0.15rem' }}>
            Indian Press Association – Mira Bhayandar
          </div>
          <p style={{ marginTop: '0.45rem' }}>
            A strong organization is built on dedicated leadership, teamwork and a shared vision. Our leadership team is committed to strengthening the association, promoting journalistic unity and working for the welfare, dignity and professional growth of journalists.
          </p>

          <div className="landing-leadership-lists">
            <div>
              <strong>{t('officeBearersHeading')}</strong>
              <ul>
                <li><strong>President:</strong> Prabhakar Giri</li>
                <li><strong>Secretary:</strong> Ghanshyam Ambokar</li>
                <li><strong>Treasurer:</strong> Seshmani Yadav</li>
              </ul>
            </div>
            <div>
              <strong>Core Team Members</strong>
              <ul>
                {CORE_MEMBERS.map(name => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </div>
          </div>

          <p>{t('leadershipClosingText')}</p>
          <div className="landing-motto">{t('leadershipMotto')}</div>

          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'grid', gap: '0.3rem', marginTop: '1rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border)' }}>
            <div><strong>{t('aboutHeadOffice')}:</strong> {ORG_CONFIG.contact.headOffice}</div>
            <div><strong>{t('aboutBranchOffice')}:</strong> {ORG_CONFIG.contact.branchOffice}</div>
            <div><strong>{t('aboutContact')}:</strong> {ORG_CONFIG.contact.mobile} | {ORG_CONFIG.contact.email}</div>
          </div>

          <div style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link to="/aboutus" className="btn btn--outline" data-testid="landing-aboutus-btn" style={{ fontSize: '0.88rem' }}>
              {t('learnMoreAboutUs')}
            </Link>
            <Link to="/apply" className="btn btn--primary" style={{ fontSize: '0.88rem' }}>
              {t('landingApplyCta')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
