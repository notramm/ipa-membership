import { Link } from 'react-router-dom';
import SiteHeader from '../../components/SiteHeader.jsx';
import { CURRENT_PRIVACY_VERSION, ORG_CONFIG } from '@ipa/shared';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { LEGAL_CONTENT } from '../../i18n/legal.js';

export default function PrivacyPage() {
  const { lang, t } = useLanguage();
  const privacy = (LEGAL_CONTENT[lang] || LEGAL_CONTENT.en).privacy;

  return (
    <div className="page">
      <SiteHeader />
      <div className="legal-body">
        <h1>{privacy.title}</h1>
        <p style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: '0.75rem' }}>
          {privacy.versionLabel}: {CURRENT_PRIVACY_VERSION}
        </p>

        <p>{privacy.intro}</p>

        <h2 style={{ color: 'var(--navy)', fontSize: '0.95rem', margin: '1rem 0 0.4rem' }}>
          {privacy.collectHeading}
        </h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
          <thead>
            <tr>
              <th style={{ border: '1px solid #ccc', padding: '6px 8px', background: '#f4f7fc', textAlign: 'left' }}>{privacy.dataCol}</th>
              <th style={{ border: '1px solid #ccc', padding: '6px 8px', background: '#f4f7fc', textAlign: 'left' }}>{privacy.purposeCol}</th>
            </tr>
          </thead>
          <tbody>
            {privacy.rows.map(([d, p]) => (
              <tr key={d}>
                <td style={{ border: '1px solid #ccc', padding: '5px 8px' }}>{d}</td>
                <td style={{ border: '1px solid #ccc', padding: '5px 8px' }}>{p}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2 style={{ color: 'var(--navy)', fontSize: '0.95rem', margin: '1rem 0 0.4rem' }}>
          {privacy.rightsHeading}
        </h2>
        <p>{privacy.rightsText}</p>

        <div className="alert alert--info" style={{ marginTop: '1rem' }}>
          <strong>{privacy.draftLabel}</strong> {privacy.draftText}
        </div>

        <p style={{ marginTop: '0.75rem', fontSize: '0.82rem', color: 'var(--muted)' }}>
          {privacy.contactLabel}: {ORG_CONFIG.contact.email}
        </p>

        <div style={{ marginTop: '1.5rem' }}>
          <Link to="/apply" className="btn btn--outline">{t('backToApp')}</Link>
        </div>
      </div>
    </div>
  );
}
