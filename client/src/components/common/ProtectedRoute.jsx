import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Loader2 } from 'lucide-react';

/**
 * ProtectedRoute
 *
 * Guards:
 *  1. Unauthenticated users → /login
 *  2. Authenticated but email-unverified students → /verify-email
 *     (Admin accounts are exempt from email verification)
 *  3. Non-admin users on admin-only routes → /
 */
export const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user, loading, isAuthenticated, isAdmin, isEmailVerified } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-growBlue-400" />
        <span className="text-xs text-slate-400 font-medium">Validating session...</span>
      </div>
    );
  }

  // Guard 1: must be logged in
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Guard 2: student must have verified email (admins bypass)
  if (!requireAdmin && user?.role !== 'ADMIN' && !isEmailVerified) {
    return <Navigate to="/verify-email" state={{ from: location }} replace />;
  }

  // Guard 3: admin-only routes
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};
