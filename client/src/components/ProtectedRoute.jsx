import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import SiteHeader from './SiteHeader.jsx';

export default function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="page" style={{ maxWidth: '880px' }}>
        <SiteHeader />
        <div className="form-body" style={{ padding: '2.5rem 1.5rem' }}>
          <div className="skeleton" style={{ height: '32px', width: '260px', marginBottom: '1.25rem' }} />
          <div className="skeleton" style={{ height: '46px', marginBottom: '1.25rem' }} />
          <div className="skeleton" style={{ height: '260px' }} />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}
