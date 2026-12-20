import { Link } from 'react-router-dom';
import SiteHeader from '../../components/SiteHeader.jsx';
import { TERMS_AND_CONDITIONS } from '@ipa/shared';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { LEGAL_CONTENT } from '../../i18n/legal.js';

export default function TermsPage() {
  const { lang, t } = useLanguage();
  const terms = (LEGAL_CONTENT[lang] || LEGAL_CONTENT.en).terms;

  return (
    <div className="page">
      <SiteHeader />
      <div className="legal-body">
        <h1>{terms.title}</h1>
        <p style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: '0.75rem' }}>
          {terms.versionLabel}: {TERMS_AND_CONDITIONS.version}
        </p>

        <ol>
          {terms.rules.map(r => (
            <li key={r.number}>{r.text}</li>
          ))}
        </ol>

        <div style={{ marginTop: '1.25rem' }}>
          <strong>{terms.admissionFeeHeading}</strong>
          <p style={{ marginTop: '0.4rem', fontSize: '0.84rem' }}>
            {terms.admissionFeeIntro}
          </p>
          <table className="fee-table">
            <thead>
              <tr>
                <th>{terms.categoryCol}</th>
                <th>{terms.admissionCol}</th>
                <th>{terms.annualCol}</th>
                <th>{terms.foreignCol}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>{terms.category}</strong></td>
                <td>{terms.admissionFee}</td>
                <td>{terms.annualSubscription}</td>
                <td>{terms.foreignMember}</td>
              </tr>
            </tbody>
          </table>
          <p style={{ marginTop: '0.5rem', fontSize: '0.82rem' }}>
            {terms.subclause}
          </p>
          <p style={{ fontSize: '0.8rem', fontStyle: 'italic', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
            {terms.feeNote}
          </p>
        </div>

        <div style={{ marginTop: '1.25rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
          <strong>{terms.declarationHeading}</strong>
          <p style={{ marginTop: '0.4rem', fontStyle: 'italic', fontSize: '0.85rem' }}>
            {terms.declarationText}
          </p>
        </div>

        <div style={{ marginTop: '1.5rem' }}>
          <Link to="/apply" className="btn btn--outline">{t('backToApp')}</Link>
        </div>
      </div>
    </div>
  );
}
