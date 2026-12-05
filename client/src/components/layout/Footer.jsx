import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, Mail, Phone, MapPin, Youtube, Facebook, MessageCircle,
  BookOpen, Store, Link as LinkIcon, Newspaper, Gift, ArrowRight, Send, Loader2, AlertCircle
} from 'lucide-react';
import { courseApi } from '../../services/courseApi';
import { platformApi } from '../../services/platformApi';
import { useToast } from '../../context/ToastContext';

export const Footer = () => {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [subscribeMessage, setSubscribeMessage] = useState('');
  const [subscribeError, setSubscribeError] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchCategories = async () => {
      try {
        const data = await courseApi.getCourses();
        if (isMounted && data.success && Array.isArray(data.courses)) {
          const unique = Array.from(new Set(data.courses.map(c => c.category).filter(Boolean)));
          setCategories(unique.slice(0, 5));
        }
      } catch {
        // silent fallback
      }
    };
    fetchCategories();
    return () => { isMounted = false; };
  }, []);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    setSubscribeError('');
    setSubscribeMessage('');
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      const msg = 'Please enter a valid email address.';
      setSubscribeError(msg);
      toast.error(msg);
      return;
    }
    setSubscribing(true);
    try {
      const res = await platformApi.subscribeNewsletter(trimmed);
      if (res?.success) {
        const msg = res.alreadySubscribed
          ? 'You are already subscribed!'
          : (res.message || 'Successfully subscribed to the newsletter!');
        setSubscribed(true);
        setSubscribeMessage(msg);
        setEmail('');
        if (res.alreadySubscribed) toast.info(msg);
        else toast.success(msg);
      } else {
        throw new Error(res?.error?.message || 'Subscription failed.');
      }
    } catch (err) {
      const msg = err?.response?.data?.error?.message || err?.message || 'Unable to subscribe right now. Please try again.';
      setSubscribeError(msg);
      toast.error(msg);
    } finally {
      setSubscribing(false);
    }
  };

  const currentYear = new Date().getFullYear();

  const socialLinks = [
    { name: 'YouTube', icon: Youtube, href: 'https://www.youtube.com/@excelwithabhishekai', color: 'hover:text-red-500 hover:border-red-500/40' },
    { name: 'Telegram', icon: Send, href: 'https://t.me/Excel_Analytics_AI_Hub', color: 'hover:text-sky-500 hover:border-sky-500/40' },
    { name: 'WhatsApp Community', icon: MessageCircle, href: 'https://chat.whatsapp.com/CdoLvZACWHEBRtSQBm7j2B', color: 'hover:text-emerald-500 hover:border-emerald-500/40' },
    { name: 'Facebook', icon: Facebook, href: 'https://www.facebook.com/share/19VRFEou3u/', color: 'hover:text-blue-600 hover:border-blue-600/40' },
    { name: 'Linktree', icon: LinkIcon, href: 'https://linktr.ee/admin/links', color: 'hover:text-green-500 hover:border-green-500/40' },
  ];

  return (
    <footer className="bg-slate-100 dark:bg-growNavy-950 border-t border-slate-200 dark:border-slate-800/80 text-slate-600 dark:text-slate-400 text-sm">
      {/* Newsletter Banner */}
      <div className="bg-gradient-to-r from-blue-800 via-blue-700 to-navy-900 bg-growNavy-900 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <h3 className="text-xl font-bold !text-white">Stay ahead — join our newsletter</h3>
              <p className="text-blue-100 text-sm mt-1">Get the latest courses, resources, and career tips in your inbox.</p>
            </div>
            {subscribed ? (
              <div className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 backdrop-blur border border-white/25 !text-white font-semibold text-sm">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>{subscribeMessage || "You're subscribed!"}</span>
              </div>
            ) : (
              <div className="w-full md:w-auto space-y-2">
                <form noValidate onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
                  <div className="flex-1 md:w-72 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 backdrop-blur border border-white/30 focus-within:border-white transition">
                    <Mail className="w-4 h-4 text-white/80 flex-shrink-0" />
                    <input
                      type="email"
                      placeholder="Your email address"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (subscribeError) setSubscribeError('');
                      }}
                      className="newsletter-input bg-transparent flex-1 outline-none text-sm !text-white placeholder-white/70 font-medium min-w-0 border-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={subscribing}
                    className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white text-blue-800 font-bold text-sm hover:bg-blue-50 transition disabled:opacity-70 flex-shrink-0 cursor-pointer"
                  >
                    {subscribing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Subscribing...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Subscribe</span>
                      </>
                    )}
                  </button>
                </form>
                {subscribeError && (
                  <p className="text-xs !text-rose-200 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{subscribeError}</span>
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">
          
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2 group">
              <img src="/logo.png" alt="Growfinty Logo" className="w-9 h-9 object-contain rounded-full ring-2 ring-growBlue-500/30" />
              <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Grow<span className="text-growGreen-600 dark:text-growGreen-400">finty</span>
              </span>
            </Link>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed max-w-sm">
              Learn Skills. Access Resources. Discover Tools. Grow Your Career. — A complete educational platform for the modern learner.
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-growBlue-500/10 text-growBlue-600 dark:text-growBlue-300 border border-growBlue-500/20 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-growAmber-500" /> Learn • Build • Grow
              </span>
            </div>
            {/* Social Links */}
            <div className="flex items-center gap-2 pt-2">
              {socialLinks.map(({ name, icon: Icon, href, color }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  className={`w-8 h-8 rounded-lg bg-slate-200 dark:bg-growNavy-900 border border-slate-300 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 transition-all hover:scale-110 ${color}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Learn */}
          <div className="space-y-3">
            <h4 className="text-slate-900 dark:text-white font-bold text-xs tracking-wider uppercase flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-growBlue-500" /> Learn
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/courses" className="hover:text-slate-900 dark:hover:text-white transition flex items-center gap-1 group">
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" /> All Courses
              </Link></li>
              <li><Link to="/courses?filter=free" className="hover:text-slate-900 dark:hover:text-white transition flex items-center gap-1 group">
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" /> Free Courses
              </Link></li>
              <li><Link to="/free-resources" className="hover:text-slate-900 dark:hover:text-white transition flex items-center gap-1 group">
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" /> Free Resources
              </Link></li>
              {categories.map(cat => (
                <li key={cat}>
                  <Link to={`/courses?category=${encodeURIComponent(cat)}`} className="hover:text-slate-900 dark:hover:text-white transition flex items-center gap-1 group">
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" />
                    <span className="truncate">{cat}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Store & Tools */}
          <div className="space-y-3">
            <h4 className="text-slate-900 dark:text-white font-bold text-xs tracking-wider uppercase flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-growPurple-500" /> Store & Tools
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/digital-store" className="hover:text-slate-900 dark:hover:text-white transition flex items-center gap-1 group">
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" /> Digital Store
              </Link></li>
              <li><Link to="/digital-store?category=ebooks" className="hover:text-slate-900 dark:hover:text-white transition flex items-center gap-1 group">
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" /> E-Books
              </Link></li>
              <li><Link to="/digital-store?category=templates" className="hover:text-slate-900 dark:hover:text-white transition flex items-center gap-1 group">
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" /> Templates
              </Link></li>
              <li><Link to="/affiliate" className="hover:text-slate-900 dark:hover:text-white transition flex items-center gap-1 group">
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" /> Affiliate Hub
              </Link></li>
              <li><Link to="/blog" className="hover:text-slate-900 dark:hover:text-white transition flex items-center gap-1 group">
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" /> Blog
              </Link></li>
            </ul>
          </div>

          {/* Company */}
          <div className="space-y-3">
            <h4 className="text-slate-900 dark:text-white font-bold text-xs tracking-wider uppercase">Company</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/about" className="hover:text-slate-900 dark:hover:text-white transition flex items-center gap-1 group">
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" /> About Us
              </Link></li>
              <li><Link to="/pricing" className="hover:text-slate-900 dark:hover:text-white transition flex items-center gap-1 group">
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" /> Pricing & Plans
              </Link></li>
              <li><Link to="/contact" className="hover:text-slate-900 dark:hover:text-white transition flex items-center gap-1 group">
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" /> Contact
              </Link></li>
              <li><Link to="/terms" className="hover:text-slate-900 dark:hover:text-white transition flex items-center gap-1 group">
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" /> Terms of Use
              </Link></li>
              <li><Link to="/privacy" className="hover:text-slate-900 dark:hover:text-white transition flex items-center gap-1 group">
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" /> Privacy Policy
              </Link></li>
              <li><Link to="/refund-policy" className="hover:text-slate-900 dark:hover:text-white transition flex items-center gap-1 group">
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" /> Refund Policy
              </Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h4 className="text-slate-900 dark:text-white font-bold text-xs tracking-wider uppercase">Contact</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <Mail className="w-3.5 h-3.5 mt-0.5 text-growBlue-500 flex-shrink-0" />
                <a href="mailto:support@growfinty.com" className="hover:text-slate-900 dark:hover:text-white transition break-all">
                  support@growfinty.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-growGreen-500 flex-shrink-0" />
                <span>+91 (Mon–Fri)</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 mt-0.5 text-growAmber-500 flex-shrink-0" />
                <span>India</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 dark:text-slate-500">
          <p>© {currentYear} Growfinty Resource. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:text-slate-900 dark:hover:text-white transition">Privacy</Link>
            <Link to="/terms" className="hover:text-slate-900 dark:hover:text-white transition">Terms</Link>
            <Link to="/refund-policy" className="hover:text-slate-900 dark:hover:text-white transition">Refund</Link>
          </div>
          <p className="flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Designed for curious minds everywhere
          </p>
        </div>
      </div>
    </footer>
  );
};
