import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../services/authApi';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import {
  CheckCircle2,
  AlertCircle,
  Clock,
  Loader2,
  Mail,
  RefreshCw,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isEmailVerified, markEmailVerified, resendVerification } = useAuth();

  const token = searchParams.get('token') || '';

  // 'idle' | 'verifying' | 'success' | 'already_verified' | 'expired' | 'invalid'
  const [status, setStatus] = useState(token ? 'verifying' : 'idle');
  const [verifyMessage, setVerifyMessage] = useState('');

  // Resend state
  const [resending, setResending] = useState(false);
  const [resendStatus, setResendStatus] = useState(''); // '' | 'sent' | 'error' | 'rate_limited'
  const [resendMessage, setResendMessage] = useState('');
  const [resendDebugUrl, setResendDebugUrl] = useState('');

  // Prevent double-firing useEffect in React StrictMode
  const hasVerified = useRef(false);

  useEffect(() => {
    // If the user is already verified in context, skip the API call
    if (isEmailVerified) {
      setStatus('already_verified');
      return;
    }

    if (!token) {
      setStatus('idle');
      return;
    }

    if (hasVerified.current) return;
    hasVerified.current = true;

    const doVerify = async () => {
      try {
        const data = await authApi.verifyEmail(token);
        if (data.success) {
          markEmailVerified();
          setStatus(data.alreadyVerified ? 'already_verified' : 'success');
          setVerifyMessage(data.message || 'Email verified successfully!');
        } else {
          setStatus('invalid');
          setVerifyMessage(data.error?.message || 'Invalid verification link.');
        }
      } catch (err) {
        const code = err.response?.data?.error?.code;
        const msg = err.response?.data?.error?.message || 'Verification failed.';
        if (code === 'TOKEN_EXPIRED') {
          setStatus('expired');
        } else {
          setStatus('invalid');
        }
        setVerifyMessage(msg);
      }
    };

    doVerify();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleResend = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setResending(true);
    setResendStatus('');
    setResendMessage('');
    setResendDebugUrl('');
    try {
      const data = await resendVerification();
      if (data.success) {
        setResendStatus('sent');
        setResendMessage(data.message || 'Verification link sent!');
        if (data.debug?.verifyUrl) {
          setResendDebugUrl(data.debug.verifyUrl);
        }
      } else {
        setResendStatus('error');
        setResendMessage(data.error?.message || 'Failed to resend.');
      }
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.error?.message || 'Failed to resend verification email.';
      setResendStatus(status === 429 ? 'rate_limited' : 'error');
      setResendMessage(msg);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-6">
        {/* Brand */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-block">
            <img
              src="/logo.png"
              alt="GrowFinity Logo"
              className="w-14 h-14 mx-auto rounded-full ring-2 ring-growBlue-500/40 shadow-lg shadow-growBlue-500/10"
            />
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Email{' '}
            <span className="text-transparent bg-clip-text bg-brand-gradient">Verification</span>
          </h1>
        </div>

        <Card className="p-8 border border-slate-800/90 shadow-2xl">

          {/* ── VERIFYING ── */}
          {status === 'verifying' && (
            <div className="flex flex-col items-center gap-4 py-6 text-slate-400 text-sm">
              <Loader2 className="w-9 h-9 animate-spin text-growBlue-400" />
              <p>Verifying your email address…</p>
            </div>
          )}

          {/* ── SUCCESS ── */}
          {status === 'success' && (
            <div className="space-y-5 text-center">
              <div className="w-14 h-14 rounded-2xl bg-growGreen-500/10 border border-growGreen-500/30 flex items-center justify-center text-growGreen-400 mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-white">Email Verified!</h2>
                <p className="text-xs text-slate-300 max-w-xs mx-auto">
                  {verifyMessage || 'Your account is fully active. You can now access your courses.'}
                </p>
              </div>
              <div className="flex flex-col gap-2 pt-1">
                <Link to="/dashboard">
                  <Button variant="primary" size="md" className="w-full justify-center" icon={ArrowRight}>
                    Go to My Dashboard
                  </Button>
                </Link>
                <Link to="/courses">
                  <Button variant="ghost" size="sm" className="w-full justify-center">
                    Browse All Courses
                  </Button>
                </Link>
              </div>
            </div>
          )}

          {/* ── ALREADY VERIFIED ── */}
          {status === 'already_verified' && (
            <div className="space-y-5 text-center">
              <div className="w-14 h-14 rounded-2xl bg-growBlue-500/10 border border-growBlue-500/30 flex items-center justify-center text-growBlue-400 mx-auto">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-white">Already Verified</h2>
                <p className="text-xs text-slate-400">
                  Your email address is already verified. You have full access to your courses.
                </p>
              </div>
              <Link to="/dashboard">
                <Button variant="primary" size="md" className="w-full justify-center" icon={ArrowRight}>
                  Go to My Dashboard
                </Button>
              </Link>
            </div>
          )}

          {/* ── EXPIRED ── */}
          {status === 'expired' && (
            <div className="space-y-5 text-center">
              <div className="w-14 h-14 rounded-2xl bg-growAmber-500/10 border border-growAmber-500/30 flex items-center justify-center text-growAmber-400 mx-auto">
                <Clock className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-white">Link Expired</h2>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  {verifyMessage || 'Your verification link has expired (links are valid for 24 hours). Request a new one below.'}
                </p>
              </div>
              {/* Resend section */}
              {renderResendSection(isAuthenticated, resending, resendStatus, resendMessage, resendDebugUrl, handleResend)}
            </div>
          )}

          {/* ── INVALID ── */}
          {status === 'invalid' && (
            <div className="space-y-5 text-center">
              <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto">
                <AlertCircle className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-white">Invalid Link</h2>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  {verifyMessage || 'This verification link is invalid or has already been used.'}
                </p>
              </div>
              {renderResendSection(isAuthenticated, resending, resendStatus, resendMessage, resendDebugUrl, handleResend)}
            </div>
          )}

          {/* ── IDLE (no token in URL — user landed here directly) ── */}
          {status === 'idle' && (
            <div className="space-y-5 text-center">
              <div className="w-14 h-14 rounded-2xl bg-growBlue-500/10 border border-growBlue-500/30 flex items-center justify-center text-growBlue-400 mx-auto">
                <Mail className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-white">Verify Your Email</h2>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  {user
                    ? <>A verification link was sent to <strong className="text-white">{user.email}</strong>. Click the link in your inbox to unlock your courses.</>
                    : 'Check your registered email inbox for the GrowFinity verification link.'
                  }
                </p>
              </div>
              <p className="text-[11px] text-slate-500">
                Links are valid for <strong className="text-slate-400">24 hours</strong>. Check your spam folder if you don't see it.
              </p>
              {renderResendSection(isAuthenticated, resending, resendStatus, resendMessage, resendDebugUrl, handleResend)}
            </div>
          )}

          {/* Back to home */}
          <div className="mt-6 pt-5 border-t border-slate-800 text-center">
            <Link to="/" className="text-xs text-slate-400 hover:text-white transition">
              Return to Homepage
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};

/**
 * Shared resend-link UI block used across expired / invalid / idle states
 */
function renderResendSection(isAuthenticated, resending, resendStatus, resendMessage, resendDebugUrl, handleResend) {
  if (resendStatus === 'sent') {
    return (
      <div className="space-y-3">
        <div className="p-3 rounded-xl bg-growGreen-500/10 border border-growGreen-500/30 flex items-center gap-2 text-xs text-growGreen-300">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{resendMessage}</span>
        </div>
        {resendDebugUrl && (
          <div className="p-3 rounded-xl bg-growAmber-500/10 border border-growAmber-500/30 text-left space-y-1.5">
            <p className="text-[11px] font-bold text-growAmber-400">Dev Mode — Click to verify:</p>
            <a
              href={resendDebugUrl}
              className="text-[11px] font-mono text-growBlue-400 hover:text-growBlue-300 break-all underline"
            >
              {resendDebugUrl}
            </a>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {(resendStatus === 'error' || resendStatus === 'rate_limited') && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2 text-xs text-rose-300">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{resendMessage}</span>
        </div>
      )}
      {isAuthenticated ? (
        <Button
          variant="outline"
          size="md"
          className="w-full justify-center"
          icon={RefreshCw}
          isLoading={resending}
          onClick={handleResend}
        >
          Resend Verification Email
        </Button>
      ) : (
        <Link to="/login">
          <Button variant="outline" size="md" className="w-full justify-center" icon={Mail}>
            Sign In to Resend
          </Button>
        </Link>
      )}
    </div>
  );
}

