import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ApplyPage from './features/apply/ApplyPage.jsx';
import SuccessPage from './features/apply/SuccessPage.jsx';
import TermsPage from './features/legal/TermsPage.jsx';
import PrivacyPage from './features/legal/PrivacyPage.jsx';
import AdminLogin from './features/admin/AdminLogin.jsx';
import ApplicationList from './features/admin/ApplicationList.jsx';
import ApplicationDetail from './features/admin/ApplicationDetail.jsx';
import PrintView from './features/admin/PrintView.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/apply" replace />} />
        <Route path="/apply" element={<ApplyPage />} />
        <Route path="/apply/success" element={<SuccessPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />

        {/* Admin routes */}
        <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/applications" element={<ApplicationList />} />
        <Route path="/admin/applications/:id" element={<ApplicationDetail />} />
        <Route path="/admin/applications/:id/print" element={<PrintView />} />
      </Routes>
    </BrowserRouter>
  );
}
