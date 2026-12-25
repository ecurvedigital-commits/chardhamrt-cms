import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import AdminLayout from './components/layout/AdminLayout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ChangePasswordPage from './pages/ChangePasswordPage.jsx';
import VisualEditorPage from './pages/VisualEditorPage.jsx';
import SiteSettingsPage from './pages/SiteSettingsPage.jsx';
import NavigationPage from './pages/NavigationPage.jsx';
import HeroPage from './pages/HeroPage.jsx';
import HeroSliderPage from './pages/HeroSliderPage.jsx';
import PackagesPage from './pages/PackagesPage.jsx';
import BrochuresPage from './pages/BrochuresPage.jsx';
import TrustPage from './pages/TrustPage.jsx';
import StoryPage from './pages/StoryPage.jsx';
import GalleryPage from './pages/GalleryPage.jsx';
import PartnersPage from './pages/PartnersPage.jsx';
import CertificationsPage from './pages/CertificationsPage.jsx';
import FaqsPage from './pages/FaqsPage.jsx';
import TestimonialsPage from './pages/TestimonialsPage.jsx';
import FooterPage from './pages/FooterPage.jsx';
import ApiKeysPage from './pages/ApiKeysPage.jsx';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 4xx responses (401/403/404...) won't succeed on retry
      retry: (failureCount, error) =>
        !(error?.status >= 400 && error?.status < 500) && failureCount < 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
        Checking session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.mustChangePassword) {
    return (
      <Routes>
        <Route path="/change-password" element={<AdminLayout />}>
          <Route index element={<ChangePasswordPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/change-password" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<AdminLayout />}>
        <Route index element={<Navigate to="/visual-editor" replace />} />
        <Route path="visual-editor" element={<VisualEditorPage />} />
        <Route path="site-settings" element={<SiteSettingsPage />} />
        <Route path="navigation" element={<NavigationPage />} />
        <Route path="hero" element={<HeroPage />} />
        <Route path="hero-slider" element={<HeroSliderPage />} />
        <Route path="packages" element={<PackagesPage />} />
        <Route path="brochures" element={<BrochuresPage />} />
        <Route path="trust" element={<TrustPage />} />
        <Route path="story" element={<StoryPage />} />
        <Route path="gallery" element={<GalleryPage />} />
        <Route path="partners" element={<PartnersPage />} />
        <Route path="certifications" element={<CertificationsPage />} />
        <Route path="faqs" element={<FaqsPage />} />
        <Route path="testimonials" element={<TestimonialsPage />} />
        <Route path="footer" element={<FooterPage />} />
        <Route path="api-keys" element={<ApiKeysPage />} />
        <Route path="change-password" element={<ChangePasswordPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/visual-editor" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/*" element={<ProtectedRoutes />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
