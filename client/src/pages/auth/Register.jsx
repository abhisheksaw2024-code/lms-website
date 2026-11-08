import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Card } from '../../components/common/Card';
import { User, Mail, Lock, UserPlus, AlertCircle, ShieldCheck } from 'lucide-react';

export const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: true
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  // After successful registration, show email-check state instead of navigating
  const [registered, setRegistered] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [debugVerifyUrl, setDebugVerifyUrl] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please fill out all required fields.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match. Please ensure both passwords match.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (!formData.acceptTerms) {
      setError('Please accept the Terms of Service and Privacy Policy to continue.');
      return;
    }

    setLoading(true);
    try {
      const data = await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword
      });
      // Backend now returns emailVerificationRequired: false — navigate directly to dashboard
      if (data.emailVerificationRequired === false) {
        navigate('/dashboard');
      } else {
        // Legacy path: future optional verification flow
        setRegisteredEmail(formData.email);
        if (data.debug?.verifyUrl) {
          setDebugVerifyUrl(data.debug.verifyUrl);
        }
        setRegistered(true);
      }
    } catch (err) {
      const msg = err.response?.data?.error?.message || 'Registration failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-block">
            <img 
              src="/logo.png" 
              alt="Growfinty Logo" 
              className="w-14 h-14 mx-auto rounded-full ring-2 ring-growBlue-500/40 shadow-lg shadow-growBlue-500/10"
            />
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Create Your Account
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm">
            Join Growfinty to master technical skills through action.
          </p>
        </div>

        {/* Register Card */}
        <Card className="p-8 border border-slate-800/90 shadow-2xl">
          {registered ? (
            /* ── Post-registration: email verification prompt ── */
            <div className="space-y-5 text-center">
              <div className="w-14 h-14 rounded-2xl bg-growGreen-500/10 border border-growGreen-500/30 flex items-center justify-center text-growGreen-400 mx-auto">
                <Mail className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-white">Account Created!</h2>
                <p className="text-xs text-slate-300 max-w-xs mx-auto">
                  Welcome! A verification link has been sent to{' '}
                  <strong className="text-white">{registeredEmail}</strong>. Click the link to activate course access.
                </p>
              </div>
              <p className="text-[11px] text-slate-500">
                Links expire in <strong className="text-slate-400">24 hours</strong>. Check your spam folder if needed.
              </p>

              {/* Dev-mode debug panel */}
              {debugVerifyUrl && (
                <div className="p-4 rounded-xl bg-growAmber-500/10 border border-growAmber-500/30 text-left space-y-2">
                  <p className="text-xs font-bold text-growAmber-400 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Development Mode — Verify Link (Email Unconfigured)
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Email delivery is not yet configured. Use this link to verify locally:
                  </p>
                  <a
                    href={debugVerifyUrl}
                    className="block text-[11px] font-mono text-growBlue-400 hover:text-growBlue-300 break-all underline"
                  >
                    {debugVerifyUrl}
                  </a>
                </div>
              )}

              <div className="flex flex-col gap-2 pt-1">
                <Link to="/verify-email">
                  <Button variant="primary" size="md" className="w-full justify-center" icon={Mail}>
                    View Verification Status
                  </Button>
                </Link>
                <Link to="/courses">
                  <Button variant="ghost" size="sm" className="w-full justify-center">
                    Browse Courses (read-only)
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            /* ── Registration form ── */
            <>
              {error && (
                <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-rose-300 text-xs font-medium">
                  <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Full Name"
                  type="text"
                  name="name"
                  placeholder="Alex Johnson"
                  icon={User}
                  value={formData.name}
                  onChange={handleChange}
                  required
                />

                <Input
                  label="Email Address"
                  type="email"
                  name="email"
                  placeholder="alex@example.com"
                  icon={Mail}
                  value={formData.email}
                  onChange={handleChange}
                  required
                />

                <Input
                  label="Password (min. 6 characters)"
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  icon={Lock}
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <Input
                  label="Confirm Password"
                  type="password"
                  name="confirmPassword"
                  placeholder="••••••••"
                  icon={Lock}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />

                <div className="flex items-start gap-2.5 pt-1">
                  <input
                    type="checkbox"
                    id="acceptTerms"
                    name="acceptTerms"
                    checked={formData.acceptTerms}
                    onChange={handleChange}
                    className="mt-1 rounded bg-growNavy-950 border-slate-700 text-growBlue-500 focus:ring-growBlue-500/50"
                  />
                  <label htmlFor="acceptTerms" className="text-xs text-slate-400 leading-tight">
                    I agree to the{' '}
                    <Link to="/terms" className="text-growBlue-400 hover:underline">Terms of Service</Link>{' '}
                    and{' '}
                    <Link to="/privacy" className="text-growBlue-400 hover:underline">Privacy Policy</Link>.
                  </label>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full justify-center mt-3 shadow-lg shadow-growBlue-600/20"
                  isLoading={loading}
                  icon={UserPlus}
                >
                  Register Student Account
                </Button>
              </form>

              <div className="mt-4 p-3 rounded-xl bg-growNavy-950/60 border border-slate-800/80 flex items-center gap-2 text-[11px] text-slate-400">
                <ShieldCheck className="w-4 h-4 text-growGreen-400 flex-shrink-0" />
                <span>Encrypted with bcrypt & secure HttpOnly session tokens.</span>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-800 text-center text-xs text-slate-400">
                Already have an account?{' '}
                <Link to="/login" className="font-bold text-growBlue-400 hover:underline">
                  Sign In
                </Link>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
};

