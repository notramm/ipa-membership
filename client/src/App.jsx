import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ApplyPage from './features/apply/ApplyPage.jsx';
import SuccessPage from './features/apply/SuccessPage.jsx';
import TermsPage from './features/legal/TermsPage.jsx';
import PrivacyPage from './features/legal/PrivacyPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/apply" replace />} />
        <Route path="/apply" element={<ApplyPage />} />
        <Route path="/apply/success" element={<SuccessPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
      </Routes>
    </BrowserRouter>
  );
}
