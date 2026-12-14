import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer, ThemeProvider } from 'glintly-ui';
import ProtectedRoute from '@/components/ProtectedRoute';
import Layout from '@/components/Layout';
import LoginPage from '@/pages/LoginPage';
import SsoCallback from '@/pages/SsoCallback';
import SignupPage from '@/pages/SignupPage';
import VerifyEmailPage from '@/pages/VerifyEmailPage';
import DashboardPage from '@/pages/DashboardPage';
import PlatformPage from '@/pages/PlatformPage';
import GoogleBusinessPage from '@/pages/GoogleBusinessPage';
import InstagramAccountsPage from '@/pages/InstagramAccountsPage';
import InstagramDetailPage from '@/pages/InstagramDetailPage';
import FacebookPagesPage from '@/pages/FacebookPagesPage';
import FacebookDetailPage from '@/pages/FacebookDetailPage';
import YouTubeChannelsPage from '@/pages/YouTubeChannelsPage';
import YouTubeDetailPage from '@/pages/YouTubeDetailPage';
import CommunityAccountsPage from '@/pages/CommunityAccountsPage';
import CommunityDetailPage from '@/pages/CommunityDetailPage';
import AiModelsPage from '@/pages/AiModelsPage';
import ApiKeysPage from '@/pages/ApiKeysPage';
import DocsPage from '@/pages/DocsPage';
import PrivacyPolicyPage from '@/pages/PrivacyPolicyPage';
import TermsOfServicePage from '@/pages/TermsOfServicePage';

export default function App() {
  return (
    <ThemeProvider config={{ defaultMode: 'light' }}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/auth/ttf/callback" element={<SsoCallback />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/terms-of-service" element={<TermsOfServicePage />} />
        <Route path="/terms" element={<TermsOfServicePage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="google-business" element={<GoogleBusinessPage />} />
          <Route path="linkedin" element={<PlatformPage type="linkedin" />} />
          <Route path="instagram" element={<InstagramAccountsPage />} />
          <Route path="instagram/:connectionId" element={<InstagramDetailPage />} />
          <Route path="facebook" element={<FacebookPagesPage />} />
          <Route path="facebook/:connectionId" element={<FacebookDetailPage />} />
          <Route path="youtube" element={<YouTubeChannelsPage />} />
          <Route path="youtube/:connectionId" element={<YouTubeDetailPage />} />
          <Route path="community" element={<CommunityAccountsPage />} />
          <Route path="community/:connectionId" element={<CommunityDetailPage />} />
          <Route path="ai-models" element={<AiModelsPage />} />
          <Route path="api-keys" element={<ApiKeysPage />} />
          <Route path="docs" element={<DocsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer position="top-right" />
    </ThemeProvider>
  );
}
