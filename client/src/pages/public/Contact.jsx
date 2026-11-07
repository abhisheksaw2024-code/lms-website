import React, { useState } from 'react';
import { contactApi } from '../../services/contactApi';
import { CONTACT_CONFIG, getWhatsAppUrl } from '../../config/contact';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { 
  Mail, 
  MapPin, 
  Clock, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle,
  MessageSquare,
  ShieldAlert,
  Loader2
} from 'lucide-react';

export const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '' // Honeypot field for spam bots
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [successInfo, setSuccessInfo] = useState({ message: '', simulated: false });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Frontend validation
    if (!formData.name.trim() || !formData.email.trim() || !formData.subject.trim() || !formData.message.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setError('Please provide a valid email address.');
      return;
    }

    if (formData.message.trim().length < 15) {
      setError('Please provide a slightly more descriptive message (at least 15 characters).');
      return;
    }

    setLoading(true);

    try {
      const response = await contactApi.submitContact(formData);
      setSuccessInfo({
        message: response.message || 'Your message has been sent successfully.',
        simulated: Boolean(response.simulated)
      });
      setSubmitted(true);
    } catch (err) {
      const msg = err.response?.data?.error?.message || 'Failed to submit your message. Please try again later.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({ name: '', email: '', subject: '', message: '', website: '' });
    setSubmitted(false);
    setSuccessInfo({ message: '', simulated: false });
    setError('');
  };

  return (
    <div className="py-12 space-y-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <Badge variant="primary" icon={MessageSquare}>
          Get In Touch
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          Contact GrowFinity Support
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm">
          Have questions about our curriculums, course access, or enrollment? We are here to help.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Contact Form */}
        <div className="lg:col-span-7">
          <Card className="p-6 sm:p-8 border border-slate-800 bg-growNavy-900/90 shadow-2xl">
            {submitted ? (
              <div className="py-8 text-center space-y-4 animate-in fade-in">
                <div className="w-14 h-14 rounded-2xl bg-growGreen-500/10 border border-growGreen-500/30 flex items-center justify-center text-growGreen-400 mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-white">Message Sent Successfully!</h3>
                  <p className="text-xs text-slate-300 max-w-md mx-auto">
                    Thank you, <strong className="text-white">{formData.name}</strong>. Your inquiry regarding "<em>{formData.subject}</em>" has been submitted to the GrowFinity support team.
                  </p>
                  <p className="text-xs text-slate-400">
                    We will respond directly to <span className="text-growBlue-400 font-semibold">{formData.email}</span> within 24–48 business hours.
                  </p>
                </div>

                {successInfo.simulated && (
                  <div className="p-4 rounded-xl bg-growNavy-950 border border-slate-800 text-left text-xs text-slate-400 space-y-2">
                    <div className="flex items-center gap-2 text-growAmber-400 font-bold">
                      <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                      <span>Development Notice</span>
                    </div>
                    <p>
                      Your message was logged to the server console in development mode because <code>RESEND_API_KEY</code> is not yet configured in <code>server/.env</code>.
                    </p>
                  </div>
                )}

                <Button variant="outline" size="sm" onClick={handleReset}>
                  Send Another Inquiry
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2.5 text-xs text-rose-300 font-medium">
                    <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Spam Protection Honeypot Field (Hidden from humans, filled by bots) */}
                <div style={{ display: 'none' }} aria-hidden="true">
                  <label htmlFor="website">Leave this field blank</label>
                  <input
                    type="text"
                    id="website"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Your Name"
                    name="name"
                    placeholder="Alex Johnson"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />

                  <Input
                    label="Email Address"
                    type="email"
                    name="email"
                    placeholder="alex@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <Input
                  label="Subject"
                  name="subject"
                  placeholder="e.g. Course curriculum inquiry or payment question"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                />

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-300">
                    Message
                  </label>
                  <textarea
                    name="message"
                    rows={5}
                    placeholder="Please describe how we can assist you..."
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full bg-growNavy-950/70 border border-slate-800 text-white text-sm rounded-xl p-3 focus:outline-none focus:border-growBlue-500 placeholder:text-slate-600 transition"
                    required
                  />
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-full justify-center shadow-lg shadow-growBlue-600/20"
                    icon={Send}
                    isLoading={loading}
                  >
                    Submit Message
                  </Button>
                </div>
              </form>
            )}
          </Card>
        </div>

        {/* Right Column: Support & Office Details */}
        <div className="lg:col-span-5 space-y-5">
          <Card className="p-6 space-y-3.5 bg-growNavy-900/80 border border-slate-800">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              WhatsApp Fast Support
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Have questions about course enrollment or need immediate assistance? Chat with us directly:
            </p>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 font-bold text-xs transition-all duration-200"
            >
              <span>Chat on WhatsApp ({CONTACT_CONFIG.WHATSAPP.DISPLAY_PHONE})</span>
            </a>
          </Card>

          <Card className="p-6 space-y-4 bg-growNavy-900/80 border border-slate-800">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Mail className="w-4 h-4 text-growBlue-400" />
              Direct Support Email
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              For general support, enrollment questions, or billing assistance:
            </p>
            <div className="p-3 rounded-xl bg-growNavy-950 font-mono text-xs text-growBlue-400 font-bold border border-slate-800">
              <a href={`mailto:${CONTACT_CONFIG.SUPPORT_EMAIL}`} className="hover:underline">
                {CONTACT_CONFIG.SUPPORT_EMAIL}
              </a>
            </div>
            <span className="text-[11px] text-slate-500 block">
              Average response time: Within 24–48 business hours.
            </span>
          </Card>

          <Card className="p-6 space-y-3 bg-growNavy-900/80 border border-slate-800">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <MapPin className="w-4 h-4 text-growGreen-400" />
              Registered Office
            </h3>
            <div className="text-xs text-slate-300 space-y-1">
              <p className="font-semibold text-white">{CONTACT_CONFIG.COMPANY_NAME}</p>
              <p>Online Technical Learning Platform</p>
              <p>{CONTACT_CONFIG.COMPANY_LOCATION}</p>
            </div>
          </Card>

          <Card className="p-6 space-y-3 bg-growNavy-900/80 border border-slate-800">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Clock className="w-4 h-4 text-growAmber-400" />
              Operating Hours
            </h3>
            <p className="text-xs text-slate-300">
              Monday to Friday: <strong className="text-white">9:00 AM – 6:00 PM IST</strong>
            </p>
            <p className="text-xs text-slate-400">
              Closed on national holidays and weekends.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};

