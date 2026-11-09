import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { Home } from './pages/public/Home';
import { CoursesCatalog } from './pages/public/CoursesCatalog';
import { CourseDetails } from './pages/public/CourseDetails';
import { About } from './pages/public/About';
import { Contact } from './pages/public/Contact';
import { Terms } from './pages/public/Terms';
import { Privacy } from './pages/public/Privacy';
import { RefundPolicy } from './pages/public/RefundPolicy';
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { ForgotPassword } from './pages/auth/ForgotPassword';
import { ResetPassword } from './pages/auth/ResetPassword';
import { VerifyEmail } from './pages/auth/VerifyEmail';
import { StudentDashboard } from './pages/student/StudentDashboard';
import { CoursePlayer } from './pages/student/CoursePlayer';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { WhatsAppButton } from './components/common/WhatsAppButton';
import { NotFound } from './pages/public/NotFound';

// Helper component to auto-scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          {/* bg-surface-page and text-primary are CSS-variable-based tokens defined in index.css */}
          <div className="min-h-screen flex flex-col bg-surface-page text-primary font-sans selection:bg-growBlue-500 selection:text-white transition-colors duration-200">
            {/* Global Navigation */}
            <Navbar />

            {/* Dynamic Route Pages */}
            <main className="flex-1">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/courses" element={<CoursesCatalog />} />
                <Route path="/courses/:slug" element={<CourseDetails />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/refund" element={<RefundPolicy />} />
                <Route path="/refund-policy" element={<RefundPolicy />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/verify-email" element={<VerifyEmail />} />

                {/* Student Authenticated Routes */}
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

                {/* Admin Protected Route */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute requireAdmin={true}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Catch-all 404 Route */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>

            {/* Global Footer */}
            <Footer />

            {/* Floating WhatsApp Contact Button */}
            <WhatsAppButton />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
