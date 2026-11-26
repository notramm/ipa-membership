import { Link } from 'react-router-dom';
import SiteHeader from '../../components/SiteHeader.jsx';
import { CURRENT_PRIVACY_VERSION, ORG_CONFIG } from '@ipa/shared';

export default function PrivacyPage() {
  return (
    <div className="page">
      <SiteHeader />
      <div className="legal-body">
        <h1>Privacy Notice</h1>
        <p style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: '0.75rem' }}>
          Version: {CURRENT_PRIVACY_VERSION}
        </p>

        <p>
          Indian Press Association (&quot;we&quot;, &quot;the association&quot;) collects personal information through this
          membership registration form. This notice explains what we collect and why.
        </p>

        <h2 style={{ color: 'var(--navy)', fontSize: '0.95rem', margin: '1rem 0 0.4rem' }}>
          What we collect and why
        </h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
          <thead>
            <tr>
              <th style={{ border: '1px solid #ccc', padding: '6px 8px', background: '#f4f7fc', textAlign: 'left' }}>Data</th>
              <th style={{ border: '1px solid #ccc', padding: '6px 8px', background: '#f4f7fc', textAlign: 'left' }}>Purpose</th>
            </tr>
          </thead>
          <tbody>
            {[
              ['Name, date of birth, sex', 'Identity verification; age eligibility check'],
              ['Contact number, email, address', 'Communicating with applicants'],
              ['Photograph, signature', 'Identity verification; membership records'],
              ['PAN No. (optional)', 'As on the printed form; encrypted at rest'],
              ['Educational background, profession', 'Membership records'],
              ['Declaration and consents', 'Legal record of agreement to terms'],
            ].map(([d, p]) => (
              <tr key={d}>
                <td style={{ border: '1px solid #ccc', padding: '5px 8px' }}>{d}</td>
                <td style={{ border: '1px solid #ccc', padding: '5px 8px' }}>{p}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2 style={{ color: 'var(--navy)', fontSize: '0.95rem', margin: '1rem 0 0.4rem' }}>
          Your rights
        </h2>
        <p>
          You may request access to, correction of, or deletion of your personal data by contacting the association.
          Retention periods, contact details, and the full data handling policy are yet to be confirmed by the association
          (see open questions on file).
        </p>

        <div className="alert alert--info" style={{ marginTop: '1rem' }}>
          <strong>Notice:</strong> This privacy notice is a draft placeholder. It will be replaced with an approved
          version before this form is used with real applicants. Do not submit real personal data until the full
          notice is in place.
        </div>

        <p style={{ marginTop: '0.75rem', fontSize: '0.82rem', color: 'var(--muted)' }}>
          Contact: {ORG_CONFIG.contact.email}
        </p>

        <div style={{ marginTop: '1.5rem' }}>
          <Link to="/apply" className="btn btn--outline">← Back to Application</Link>
        </div>
      </div>
    </div>
  );
}
