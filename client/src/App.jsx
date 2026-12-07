import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LandingPage from './features/home/LandingPage.jsx';
import AboutUsPage from './features/home/AboutUsPage.jsx';
import ApplyPage from './features/apply/ApplyPage.jsx';
import SuccessPage from './features/apply/SuccessPage.jsx';
import TermsPage from './features/legal/TermsPage.jsx';
import PrivacyPage from './features/legal/PrivacyPage.jsx';
import AdminLogin from './features/admin/AdminLogin.jsx';
import ApplicationList from './features/admin/ApplicationList.jsx';
import ApplicationDetail from './features/admin/ApplicationDetail.jsx';
import PrintView from './features/admin/PrintView.jsx';
import IdCardPrintView from './features/admin/IdCardPrintView.jsx';

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/aboutus" element={<AboutUsPage />} />
            <Route path="/about-us" element={<Navigate to="/aboutus" replace />} />
            <Route path="/apply" element={<ApplyPage />} />
            <Route path="/apply/success" element={<SuccessPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />

            {/* Public Admin Login route (auto-redirects to /admin/applications if authenticated) */}
            <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* Protected Admin Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/admin/applications" element={<ApplicationList />} />
              <Route path="/admin/applications/:id" element={<ApplicationDetail />} />
              <Route path="/admin/applications/:id/print" element={<PrintView />} />
              <Route path="/admin/applications/:id/id-card" element={<IdCardPrintView />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
