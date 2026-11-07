import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../../services/authApi';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Card } from '../../components/common/Card';
import { Mail, ArrowLeft, CheckCircle2, AlertCircle, KeyRound } from 'lucide-react';

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  // Dev/staging: server may return the reset URL for local testing
  const [debugResetUrl, setDebugResetUrl] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Please provide a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const data = await authApi.forgotPassword(email.trim().toLowerCase());
      setSubmitted(true);

      // In development the backend exposes the reset URL for easy testing
      if (data.debug?.resetUrl) {
        setDebugResetUrl(data.debug.resetUrl);
      }
    } catch (err) {
      const msg =
        err.response?.data?.error?.message ||
        'Something went wrong. Please try again later.';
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
            Reset Your <span className="text-transparent bg-clip-text bg-brand-gradient">Password</span>
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm">
            Enter your registered email and we'll send you a reset link.
          </p>
        </div>

        <Card className="p-8 border border-slate-800/90 shadow-2xl">
          {submitted ? (
            <div className="space-y-5 text-center">
              {/* Success state */}
              <div className="w-14 h-14 rounded-2xl bg-growGreen-500/10 border border-growGreen-500/30 flex items-center justify-center text-growGreen-400 mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-white">Check Your Inbox</h2>
                <p className="text-xs text-slate-300 max-w-xs mx-auto">
                  If <span className="text-white font-semibold">{email}</span> is linked to a GrowFinity account, a password reset link has been generated and sent.
                </p>
              </div>
              <p className="text-xs text-slate-500">
                The link expires in <strong className="text-slate-400">20 minutes</strong>. Check your spam folder if you don't see it.
              </p>

              {/* Dev-mode debug panel: shown only when server returns a reset URL */}
              {debugResetUrl && (
                <div className="p-4 rounded-xl bg-growAmber-500/10 border border-growAmber-500/30 text-left space-y-2">
                  <p className="text-xs font-bold text-growAmber-400 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5" />
                    Development Mode — Reset Link (Email Unconfigured)
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Your email service is not yet configured. Use this link to test the reset flow locally:
                  </p>
                  <a
                    href={debugResetUrl}
                    className="block text-[11px] font-mono text-growBlue-400 hover:text-growBlue-300 break-all underline"
                  >
                    {debugResetUrl}
                  </a>
                </div>
              )}

              <div className="pt-2 space-y-2">
                <button
                  onClick={() => { setSubmitted(false); setEmail(''); setDebugResetUrl(''); }}
                  className="text-xs text-growBlue-400 hover:underline"
                >
                  Try a different email
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-rose-300 text-xs font-medium">
                  <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <Input
                label="Registered Email Address"
                type="email"
                name="email"
                placeholder="alex@example.com"
                icon={Mail}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full justify-center shadow-lg shadow-growBlue-600/20"
                isLoading={loading}
                icon={Mail}
              >
                Send Reset Link
              </Button>
            </form>
          )}

          {/* Back to login */}
          <div className="mt-6 pt-5 border-t border-slate-800 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Sign In
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};

