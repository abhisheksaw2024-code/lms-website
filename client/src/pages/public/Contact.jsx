import React, { useState, useRef, useEffect } from 'react';
import { CONTACT_CONFIG, getWhatsAppUrl } from '../../config/contact';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import {
  Mail,
  MapPin,
  Clock,
  AlertCircle,
  MessageSquare,
  ChevronDown,
  Search,
  X,
} from 'lucide-react';

// ── Services list (alphabetical) ──────────────────────────────────────────────
const SERVICES = [
  'Advanced Excel Formulas & VBA Automation',
  'Automated Reports & Business Trackers',
  'CRM & Client Lead Management Trackers',
  'Consulting, Training & Spreadsheet Fixes',
  'Custom Excel Formats & Business Solutions',
  'Data Cleaning, Management & Analysis',
  'Database Integration & Web Data Scraping',
  'Financial Modeling & Valuation Sheets',
  'Google Sheets & Apps Script Automation',
  'Inventory & Stock Management Systems',
  'MIS Reports & Interactive Dashboards',
  'Other',
  'Payroll & Employee Attendance Systems',
  'Power BI & Tableau Dashboard Integration',
  'Production & Order Tracking Systems',
  'Sales, Purchase & Billing Management',
];

// ── Required-field asterisk ───────────────────────────────────────────────────
const Req = () => <span className="text-rose-400 ml-0.5" aria-hidden="true">*</span>;

// ── Searchable Service Dropdown ───────────────────────────────────────────────
const ServiceDropdown = ({ value, onChange, error }) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef(null);
  const searchRef = useRef(null);

  const filtered = SERVICES.filter((s) =>
    s.toLowerCase().includes(search.toLowerCase())
  );

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setSearch('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (open && searchRef.current) searchRef.current.focus();
  }, [open]);

  const select = (service) => {
    onChange(service);
    setOpen(false);
    setSearch('');
  };

  const clear = (e) => {
    e.stopPropagation();
    onChange('');
    setSearch('');
  };

  return (
    <div className="space-y-1.5" ref={containerRef}>
      <label className="block text-xs font-semibold text-slate-300">
        Service Required <Req />
      </label>

      {/* Trigger button */}
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`w-full flex items-center justify-between gap-2 bg-growNavy-950/70 border ${
          error ? 'border-rose-500/60' : 'border-slate-800'
        } text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-growBlue-500 transition text-left`}
      >
        <span className={value ? 'text-white' : 'text-slate-600'}>
          {value || 'Select a service…'}
        </span>
        <span className="flex items-center gap-1 flex-shrink-0">
          {value && (
            <span
              role="button"
              tabIndex={0}
              onClick={clear}
              onKeyDown={(e) => e.key === 'Enter' && clear(e)}
              className="text-slate-500 hover:text-slate-300 transition"
              aria-label="Clear selection"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute z-50 mt-1 w-full max-w-[calc(100%-0px)] bg-growNavy-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden"
          style={{ width: containerRef.current?.offsetWidth }}
        >
          {/* Search input */}
          <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-800">
            <Search className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
            <input
              ref={searchRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search services…"
              className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-600 focus:outline-none"
            />
          </div>

          {/* Options list */}
          <ul
            role="listbox"
            className="max-h-56 overflow-y-auto py-1"
          >
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-xs text-slate-500 text-center">No services match.</li>
            ) : (
              filtered.map((service) => (
                <li
                  key={service}
                  role="option"
                  aria-selected={value === service}
                  onClick={() => select(service)}
                  className={`px-3 py-2 text-xs cursor-pointer transition-colors ${
                    value === service
                      ? 'bg-growBlue-600/30 text-growBlue-300 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {service}
                </li>
              ))
            )}
          </ul>
        </div>
      )}

      {error && (
        <p className="text-xs text-rose-400 flex items-center gap-1 mt-0.5">
          <AlertCircle className="w-3 h-3" /> {error}
        </p>
      )}
    </div>
  );
};

// ── Main Contact Component ────────────────────────────────────────────────────
export const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    service: '',
    message: '',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear individual error on change
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleServiceChange = (val) => {
    setFormData((prev) => ({ ...prev, service: val }));
    if (errors.service) setErrors((prev) => ({ ...prev, service: '' }));
  };

  // ── Validation ──────────────────────────────────────────────────────────────
  const validate = () => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.name.trim()) {
      newErrors.name = 'Your name is required.';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }
    if (!formData.service) {
      newErrors.service = 'Please select a service.';
    }
    if (!formData.message.trim()) {
      newErrors.message = 'Message is required.';
    } else if (formData.message.trim().length < 15) {
      newErrors.message = 'Please provide at least 15 characters.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ── Submit → open WhatsApp ──────────────────────────────────────────────────
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const { name, email, mobile, service, message } = formData;

    const lines = [
      'Hello Growfinty! 👋',
      '',
      "I'd like to inquire about your services.",
      '',
      `*Name:* ${name.trim()}`,
      `*Email:* ${email.trim()}`,
      ...(mobile.trim() ? [`*Mobile:* ${mobile.trim()}`] : []),
      `*Service:* ${service}`,
      '',
      '*Message:*',
      message.trim(),
    ];

    const msgText = lines.join('\n');
    const url = getWhatsAppUrl(CONTACT_CONFIG.WHATSAPP.PHONE_NUMBER, msgText);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // ── Shared field-label helper ───────────────────────────────────────────────
  const FieldError = ({ name }) =>
    errors[name] ? (
      <p className="text-xs text-rose-400 flex items-center gap-1 mt-0.5">
        <AlertCircle className="w-3 h-3" /> {errors[name]}
      </p>
    ) : null;

  return (
    <div className="py-12 space-y-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <Badge variant="primary" icon={MessageSquare}>
          Get In Touch
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          Contact Growfinty Support
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm">
          Have questions about our services, pricing, or a custom project? We are here to help.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Contact Form */}
        <div className="lg:col-span-7">
          <Card className="p-6 sm:p-8 border border-slate-800 bg-growNavy-900/90 shadow-2xl">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Name + Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-300">
                    Your Name <Req />
                  </label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Alex Johnson"
                    value={formData.name}
                    onChange={handleChange}
                    className={`w-full bg-growNavy-950/70 border ${
                      errors.name ? 'border-rose-500/60' : 'border-slate-800'
                    } text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-growBlue-500 placeholder:text-slate-600 transition`}
                  />
                  <FieldError name="name" />
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-300">
                    Email Address <Req />
                  </label>
                  <input
                    type="email"
                    name="email"
                    placeholder="alex@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full bg-growNavy-950/70 border ${
                      errors.email ? 'border-rose-500/60' : 'border-slate-800'
                    } text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-growBlue-500 placeholder:text-slate-600 transition`}
                  />
                  <FieldError name="email" />
                </div>
              </div>

              {/* Mobile (optional) */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Mobile Number{' '}
                  <span className="text-slate-500 font-normal">(optional)</span>
                </label>
                <input
                  type="tel"
                  name="mobile"
                  placeholder="+91 98765 43210"
                  value={formData.mobile}
                  onChange={handleChange}
                  className="w-full bg-growNavy-950/70 border border-slate-800 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-growBlue-500 placeholder:text-slate-600 transition"
                />
              </div>

              {/* Service dropdown */}
              <div className="relative">
                <ServiceDropdown
                  value={formData.service}
                  onChange={handleServiceChange}
                  error={errors.service}
                />
              </div>

              {/* Message */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Message <Req />
                </label>
                <textarea
                  name="message"
                  rows={5}
                  placeholder="Please describe how we can assist you…"
                  value={formData.message}
                  onChange={handleChange}
                  className={`w-full bg-growNavy-950/70 border ${
                    errors.message ? 'border-rose-500/60' : 'border-slate-800'
                  } text-white text-sm rounded-xl p-3 focus:outline-none focus:border-growBlue-500 placeholder:text-slate-600 transition resize-y`}
                />
                <FieldError name="message" />
              </div>

              {/* Required note */}
              <p className="text-[11px] text-slate-500">
                Fields marked <span className="text-rose-400">*</span> are required.
              </p>

              {/* Submit */}
              <div className="pt-1">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full justify-center shadow-lg shadow-emerald-600/20"
                >
                  <span className="inline-flex items-center justify-center gap-2 whitespace-nowrap">
                    {/* WhatsApp icon (inline SVG) */}
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="w-4 h-4 flex-shrink-0"
                      aria-hidden="true"
                    >
                      <path d="M12.001 2C6.478 2 2 6.478 2 12c0 1.85.504 3.584 1.383 5.077L2 22l5.09-1.336A9.964 9.964 0 0 0 12 22c5.523 0 10-4.477 10-10S17.524 2 12.001 2ZM12 20a7.964 7.964 0 0 1-4.07-1.117l-.29-.174-3.02.793.806-2.945-.19-.303A7.956 7.956 0 0 1 4 12c0-4.411 3.589-8 8-8s8 3.589 8 8-3.588 8-8 8Zm4.406-5.835c-.241-.121-1.428-.704-1.649-.784-.221-.082-.382-.121-.543.121-.16.241-.623.784-.763.945-.141.16-.281.181-.522.06-.241-.121-1.017-.375-1.937-1.197-.716-.637-1.199-1.424-1.34-1.665-.14-.241-.015-.37.105-.491.108-.107.241-.281.362-.422.12-.141.16-.241.241-.402.08-.161.04-.302-.02-.422-.06-.121-.543-1.308-.743-1.792-.197-.469-.396-.405-.543-.413l-.462-.008a.887.887 0 0 0-.643.302c-.221.241-.844.825-.844 2.012s.864 2.333.985 2.494c.12.161 1.7 2.593 4.12 3.638.576.249 1.025.397 1.375.508.577.184 1.102.158 1.517.096.463-.069 1.428-.583 1.629-1.147.2-.563.2-1.045.14-1.147-.06-.101-.22-.161-.462-.281Z" />
                    </svg>
                    <span>Send via WhatsApp</span>
                  </span>
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Right Column: Support & Office Details */}
        <div className="lg:col-span-5 space-y-5">
          <Card className="p-6 space-y-3.5 bg-growNavy-900/80 border border-slate-800">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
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
              <p>Founder: Mr. Abhishek Kumar</p>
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
              Monday to Saturday: <strong className="text-white">9:00 AM – 6:00 PM IST</strong>
            </p>
            <p className="text-xs text-slate-400">
              Closed on national holidays.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};
