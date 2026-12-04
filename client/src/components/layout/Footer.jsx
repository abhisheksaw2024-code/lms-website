import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, Mail, Phone, MapPin, Youtube, Twitter, Instagram, Linkedin, Facebook,
  BookOpen, Store, Link as LinkIcon, Newspaper, Gift, ArrowRight, Send
} from 'lucide-react';
import { courseApi } from '../../services/courseApi';
import { platformApi } from '../../services/platformApi';

export const Footer = () => {
  const [categories, setCategories] = useState([]);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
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
    if (!email.trim()) return;
    setSubscribing(true);
    try {
      await platformApi.subscribeNewsletter(email.trim());
      setSubscribed(true);
      setEmail('');
    } catch {
      // fail silently
    } finally {
      setSubscribing(false);
    }
  };

  const currentYear = new Date().getFullYear();

  const socialLinks = [
    { name: 'YouTube', icon: Youtube, href: 'https://youtube.com', color: 'hover:text-red-500' },
    { name: 'Instagram', icon: Instagram, href: 'https://instagram.com', color: 'hover:text-pink-500' },
    { name: 'Twitter', icon: Twitter, href: 'https://twitter.com', color: 'hover:text-blue-400' },
    { name: 'LinkedIn', icon: Linkedin, href: 'https://linkedin.com', color: 'hover:text-blue-600' },
    { name: 'Facebook', icon: Facebook, href: 'https://facebook.com', color: 'hover:text-blue-500' },
  ];

  return (
    <footer className="bg-slate-100 dark:bg-growNavy-950 border-t border-slate-200 dark:border-slate-800/80 text-slate-500 dark:text-slate-400 text-sm">
      {/* Newsletter Banner */}
      <div className="bg-gradient-to-r from-growBlue-600 to-growGreen-600 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <h3 className="text-xl font-bold !text-white">Stay ahead — join our newsletter</h3>
              <p className="text-blue-100 text-sm mt-1">Get the latest courses, resources, and career tips in your inbox.</p>
            </div>
            {subscribed ? (
              <div className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/20 backdrop-blur text-white font-semibold text-sm">
                <Sparkles className="w-4 h-4" />
                <span>You're subscribed! 🎉</span>
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} className="flex items-center gap-2 w-full md:w-auto">
                <div className="flex-1 md:w-72 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 backdrop-blur border border-white/30 focus-within:border-white/60 transition">
                  <Mail className="w-4 h-4 text-white/70 flex-shrink-0" />
                  <input
                    type="email"
                    placeholder="Your email address"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    className="bg-transparent flex-1 outline-none text-sm text-white placeholder-white/60 font-medium min-w-0"
                  />
                </div>
                <button
                  type="submit"
                  disabled={subscribing}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-growBlue-600 font-bold text-sm hover:bg-blue-50 transition disabled:opacity-70 flex-shrink-0"
                >
                  {subscribing ? (
                    <span className="animate-pulse">...</span>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Subscribe</span>
                    </>
                  )}
                </button>
              </form>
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
