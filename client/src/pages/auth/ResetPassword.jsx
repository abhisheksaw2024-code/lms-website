import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authApi } from '../../services/authApi';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Card } from '../../components/common/Card';
import {
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  LogIn,
  Loader2,
  ShieldCheck
} from 'lucide-react';

export const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Extract token from ?token=... URL param
  const token = searchParams.get('token') || '';

  const [tokenStatus, setTokenStatus] = useState('verifying'); // 'verifying' | 'valid' | 'invalid'
  const [tokenEmail, setTokenEmail] = useState('');
  const [tokenError, setTokenError] = useState('');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // On mount: verify the token before showing the form
  useEffect(() => {
    if (!token) {
      setTokenStatus('invalid');
      setTokenError('No reset token found. Please request a new password reset link.');
      return;
    }

    const verify = async () => {
      try {
        const data = await authApi.verifyResetToken(token);
        if (data.success) {
          setTokenStatus('valid');
          setTokenEmail(data.email || '');
        } else {
          setTokenStatus('invalid');
          setTokenError(data.error?.message || 'Invalid or expired password reset link.');
        }
      } catch (err) {
        const msg =
          err.response?.data?.error?.message ||
          'Invalid or expired password reset link. Please request a new one.';
        setTokenStatus('invalid');
        setTokenError(msg);
      }
    };

    verify();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!password) {
      setError('Please enter a new password.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter your new password.');
      return;
    }

    setLoading(true);
    try {
      await authApi.resetPassword({ token, password, confirmPassword });
      setSuccess(true);
    } catch (err) {
      const msg =
        err.response?.data?.error?.message ||
        'Failed to reset password. The link may have expired. Please request a new one.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-block">
            <img
              src="/logo.png"
              alt="GrowFinity Logo"
              className="w-14 h-14 mx-auto rounded-full ring-2 ring-growBlue-500/40 shadow-lg shadow-growBlue-500/10"
            />
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Set a New <span className="text-transparent bg-clip-text bg-brand-gradient">Password</span>
          </h1>
        </div>

        <Card className="p-8 border border-slate-800/90 shadow-2xl">
          {/* ── Verifying token ── */}
          {tokenStatus === 'verifying' && (
            <div className="flex flex-col items-center gap-4 py-6 text-slate-400 text-sm">
              <Loader2 className="w-8 h-8 animate-spin text-growBlue-400" />
              <p>Verifying your reset link…</p>
            </div>
          )}

          {/* ── Token invalid / expired ── */}
          {tokenStatus === 'invalid' && (
            <div className="space-y-5 text-center">
              <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto">
                <AlertCircle className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-white">Link Invalid or Expired</h2>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">{tokenError}</p>
              </div>
              <Link to="/forgot-password">
                <Button variant="primary" size="md" className="w-full justify-center">
                  Request a New Reset Link
                </Button>
              </Link>
              <div className="pt-1">
                <Link to="/login" className="text-xs text-slate-400 hover:text-white transition">
                  Back to Sign In
                </Link>
              </div>
            </div>
          )}

          {/* ── Token valid: show password form ── */}
          {tokenStatus === 'valid' && !success && (
            <form onSubmit={handleSubmit} className="space-y-5">
              {tokenEmail && (
                <div className="p-3 rounded-xl bg-growNavy-950/60 border border-slate-800 flex items-center gap-2 text-xs text-slate-300">
                  <ShieldCheck className="w-4 h-4 text-growGreen-400 flex-shrink-0" />
                  <span>Resetting password for <strong className="text-white">{tokenEmail}</strong></span>
                </div>
              )}

              {error && (
                <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-rose-300 text-xs font-medium">
                  <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* New password */}
              <div className="space-y-1.5">
                <div className="relative">
                  <Input
                    label="New Password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Min. 6 characters"
                    icon={Lock}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-9 text-slate-400 hover:text-white"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm new password */}
              <div className="space-y-1.5">
                <div className="relative">
                  <Input
                    label="Confirm New Password"
                    type={showConfirm ? 'text' : 'password'}
                    name="confirmPassword"
                    placeholder="Re-enter your new password"
                    icon={Lock}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3.5 top-9 text-slate-400 hover:text-white"
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full justify-center shadow-lg shadow-growBlue-600/20 mt-2"
                isLoading={loading}
                icon={Lock}
              >
                Set New Password
              </Button>
            </form>
          )}

          {/* ── Success state ── */}
          {success && (
            <div className="space-y-5 text-center">
              <div className="w-14 h-14 rounded-2xl bg-growGreen-500/10 border border-growGreen-500/30 flex items-center justify-center text-growGreen-400 mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-white">Password Changed!</h2>
                <p className="text-xs text-slate-300 max-w-xs mx-auto">
                  Your password has been reset successfully. You can now sign in with your new credentials.
                </p>
              </div>
              <Link to="/login">
                <Button variant="primary" size="md" className="w-full justify-center" icon={LogIn}>
                  Sign In Now
                </Button>
              </Link>
            </div>
          )}

          {/* Back link (shown only on valid form state) */}
          {tokenStatus === 'valid' && !success && (
            <div className="mt-6 pt-5 border-t border-slate-800 text-center">
              <Link
                to="/login"
                className="text-xs text-slate-400 hover:text-white transition"
              >
                Back to Sign In
              </Link>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

