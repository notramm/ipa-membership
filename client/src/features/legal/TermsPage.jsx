import { Link } from 'react-router-dom';
import SiteHeader from '../../components/SiteHeader.jsx';
import { TERMS_AND_CONDITIONS } from '@ipa/shared';

export default function TermsPage() {
  return (
    <div className="page">
      <SiteHeader />
      <div className="legal-body">
        <h1>{TERMS_AND_CONDITIONS.title}</h1>
        <p style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: '0.75rem' }}>
          Version: {TERMS_AND_CONDITIONS.version}
        </p>

        <ol>
          {TERMS_AND_CONDITIONS.rules.map(r => (
            <li key={r.number}>{r.text}</li>
          ))}
        </ol>

        <div style={{ marginTop: '1.25rem' }}>
          <strong>ADMISSION FEE &amp; SUBSCRIPTION</strong>
          <p style={{ marginTop: '0.4rem', fontSize: '0.84rem' }}>
            (i) The admission fee and the subscription shall be as under unless otherwise revised by the Governing Body of Society:
          </p>
          <table className="fee-table">
            <thead>
              <tr>
                <th></th>
                <th>At the time of admission</th>
                <th>Annual Subscription</th>
                <th>Foreign Member</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Executive Member</strong></td>
                <td>{TERMS_AND_CONDITIONS.admissionFeeClause.admissionFee}</td>
                <td>{TERMS_AND_CONDITIONS.admissionFeeClause.annualSubscription}</td>
                <td>{TERMS_AND_CONDITIONS.admissionFeeClause.foreignMember}</td>
              </tr>
            </tbody>
          </table>
          <p style={{ marginTop: '0.5rem', fontSize: '0.82rem' }}>
            (ii) The Governing Body shall have the power to increase, decrease or vary the amount of monthly/annual subscription from time to time.
          </p>
          <p style={{ fontSize: '0.8rem', fontStyle: 'italic', color: 'var(--muted)', marginTop: '0.4rem' }}>
            Note: Fee information is for display only. No payment is collected through this online form.
          </p>
        </div>

        <div style={{ marginTop: '1.25rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
          <strong>Declaration</strong>
          <p style={{ marginTop: '0.4rem', fontStyle: 'italic', fontSize: '0.85rem' }}>
            {TERMS_AND_CONDITIONS.declarationText}
          </p>
        </div>

        <div style={{ marginTop: '1.5rem' }}>
          <Link to="/apply" className="btn btn--outline">← Back to Application</Link>
        </div>
      </div>
    </div>
  );
}
