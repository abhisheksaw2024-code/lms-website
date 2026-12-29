import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';

// Public pages
import { Home } from './pages/public/Home';
import { CoursesCatalog } from './pages/public/CoursesCatalog';
import { CourseDetails } from './pages/public/CourseDetails';
import { About } from './pages/public/About';
import { Contact } from './pages/public/Contact';
import { Terms } from './pages/public/Terms';
import { Privacy } from './pages/public/Privacy';
import { RefundPolicy } from './pages/public/RefundPolicy';
import { NotFound } from './pages/public/NotFound';

// New platform pages
import { DigitalStore } from './pages/public/DigitalStore';
import { DigitalProductDetail } from './pages/public/DigitalProductDetail';
import { Affiliate } from './pages/public/Affiliate';
import { AffiliateDetail } from './pages/public/AffiliateDetail';
import { Blog } from './pages/public/Blog';
import { BlogPost } from './pages/public/BlogPost';
import { FreeResources } from './pages/public/FreeResources';
import { SearchResults } from './pages/public/SearchResults';
import { Pricing } from './pages/public/Pricing';

// Auth pages
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { ForgotPassword } from './pages/auth/ForgotPassword';
import { ResetPassword } from './pages/auth/ResetPassword';
import { VerifyEmail } from './pages/auth/VerifyEmail';

// Student pages
import { StudentDashboard } from './pages/student/StudentDashboard';
import { CoursePlayer } from './pages/student/CoursePlayer';

// Admin pages
import { AdminDashboard } from './pages/admin/AdminDashboard';

// Common
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { WhatsAppButton } from './components/common/WhatsAppButton';
import { checkHealth } from './services/api';

// Auto-scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  useEffect(() => {
    // Pre-warm backend on app load (helps Render free-tier wake up before user logs in)
    checkHealth().catch(() => {});
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <ScrollToTop />
            <div className="min-h-screen flex flex-col bg-surface-page text-primary font-sans selection:bg-growBlue-500 selection:text-white transition-colors duration-200">
              <Navbar />

              <main className="flex-1">
                <Routes>
                  {/* Core public routes */}
                  <Route path="/" element={<Home />} />
                  <Route path="/courses" element={<CoursesCatalog />} />
                  <Route path="/courses/:slug" element={<CourseDetails />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/pricing" element={<Pricing />} />
                  <Route path="/terms" element={<Terms />} />
                  <Route path="/privacy" element={<Privacy />} />
                  <Route path="/refund" element={<RefundPolicy />} />
                  <Route path="/refund-policy" element={<RefundPolicy />} />

                  {/* Digital Store */}
                  <Route path="/digital-store" element={<DigitalStore />} />
                  <Route path="/digital-store/:slug" element={<DigitalProductDetail />} />

                  {/* Affiliate Hub */}
                  <Route path="/affiliate" element={<Affiliate />} />
                  <Route path="/affiliate/:slug" element={<AffiliateDetail />} />

                  {/* Blog */}
                  <Route path="/blog" element={<Blog />} />
                  <Route path="/blog/:slug" element={<BlogPost />} />

                  {/* Free Resources */}
                  <Route path="/free-resources" element={<FreeResources />} />

                  {/* Global Search */}
                  <Route path="/search" element={<SearchResults />} />

                  {/* Auth routes */}
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/reset-password" element={<ResetPassword />} />
                  <Route path="/verify-email" element={<VerifyEmail />} />

                  {/* Student authenticated routes */}
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <StudentDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/learn/:courseId"
                    element={
                      <ProtectedRoute>
                        <CoursePlayer />
                      </ProtectedRoute>
                    }
                  />

                  {/* Admin protected route */}
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute requireAdmin={true}>
                        <AdminDashboard />
                      </ProtectedRoute>
                    }
                  />

                  {/* 404 catch-all */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </main>

              <Footer />
              <WhatsAppButton />
            </div>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
