import { useLocation, Link } from 'react-router-dom';
import SiteHeader from '../../components/SiteHeader.jsx';

export default function SuccessPage() {
  const location = useLocation();
  const srNo = location.state?.srNo;

  if (!srNo) {
    return (
      <div className="page">
        <SiteHeader />
        <div className="form-body">
          <div className="alert alert--error">
            No submission found. <Link to="/apply" className="link">Start a new application</Link>.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <SiteHeader />
      <div className="success-box">
        <div className="success-box__icon" aria-hidden="true">✅</div>
        <h1 style={{ color: 'var(--navy)', marginBottom: '0.25rem' }}>Form Submitted</h1>
        <p className="text-muted">Your S.R. Number is:</p>
        <div className="success-box__sr">{srNo}</div>
        <p className="success-box__note">
          Your form has been submitted successfully. Please note that this is a registration application only —
          <strong> you are not yet a member</strong>. The association will contact you after reviewing your application.
        </p>
        <p className="text-muted mt-2" style={{ fontSize: '0.78rem' }}>
          Please save your S.R. Number for your records.
        </p>
        <div style={{ marginTop: '1.5rem' }}>
          <Link to="/apply" className="btn btn--outline">Submit another application</Link>
        </div>
      </div>
    </div>
  );
}
