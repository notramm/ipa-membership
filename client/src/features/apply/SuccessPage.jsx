import { useLocation, Link } from 'react-router-dom';
import SiteHeader from '../../components/SiteHeader.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function SuccessPage() {
  const { t } = useLanguage();
  const location = useLocation();
  const srNo = location.state?.srNo;

  if (!srNo) {
    return (
      <div className="page">
        <SiteHeader />
        <div className="form-body">
          <div className="alert alert--error">
            {t('noSubmissionFound')} <Link to="/apply" className="link">{t('startNewApplication')}</Link>.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <SiteHeader />
      <div className="success-box">
        <div className="success-box__seal" aria-hidden="true">
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <polyline points="9 12 11 14 15 10" />
          </svg>
        </div>
        <h1 className="success-box__title">{t('formSubmittedTitle')}</h1>
        <p className="text-muted">{t('successRefLabel')}</p>
        <div className="success-box__ticket">
          <div className="success-box__sr">{srNo}</div>
        </div>
        <p className="success-box__note">
          {t('successNoteBefore')}{' '}
          <strong>{t('successNoteStrong')}</strong>
          {t('successNoteAfter')}
        </p>
        <p className="text-muted mt-2" style={{ fontSize: '0.82rem' }}>
          {t('successSaveSr')}
        </p>
        <div style={{ marginTop: '2rem' }}>
          <Link to="/apply" className="btn btn--outline">{t('submitAnother')}</Link>
        </div>
      </div>
    </div>
  );
}
