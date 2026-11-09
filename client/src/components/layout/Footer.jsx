import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { courseApi } from '../../services/courseApi';

export const Footer = () => {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let isMounted = true;
    const fetchCategories = async () => {
      try {
        const data = await courseApi.getCourses();
        if (isMounted && data.success && Array.isArray(data.courses)) {
          const unique = Array.from(new Set(data.courses.map((c) => c.category).filter(Boolean)));
          setCategories(unique.slice(0, 5));
        }
      } catch (err) {
        // Silent fallback
      }
    };
    fetchCategories();
    return () => { isMounted = false; };
  }, []);

  return (
    <footer className="bg-slate-100 dark:bg-growNavy-950 border-t border-slate-200 dark:border-slate-800/80 text-slate-500 dark:text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-3 group">
              <img
                src="/logo.png"
                alt="Growfinty Logo"
                className="w-10 h-10 object-contain rounded-full ring-2 ring-growBlue-500/30"
              />
              <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Grow<span className="text-growGreen-600 dark:text-growGreen-400">finty</span>
              </span>
            </Link>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed max-w-sm">
              An online Learning Management System empowering learners worldwide to master in-demand technical skills through hands-on, project-based education.
            </p>
            <div className="flex items-center gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-growBlue-500/10 text-growBlue-600 dark:text-growBlue-300 border border-growBlue-500/20 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-growAmber-500 dark:text-growAmber-400" /> Learn • Build • Grow
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-slate-900 dark:text-white font-bold text-sm tracking-wider uppercase text-xs">Explore</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/courses" className="hover:text-slate-900 dark:hover:text-white transition">All Courses</Link></li>
              <li><Link to="/about" className="hover:text-slate-900 dark:hover:text-white transition">About Growfinty</Link></li>
              <li><a href="/#why-us" className="hover:text-slate-900 dark:hover:text-white transition">Why Growfinty</a></li>
              <li><a href="/#pillars" className="hover:text-slate-900 dark:hover:text-white transition">Learning Pillars</a></li>
              <li><a href="/#faq" className="hover:text-slate-900 dark:hover:text-white transition">Student FAQs</a></li>
            </ul>
          </div>

          {/* Dynamic Categories */}
          <div className="space-y-3">
            <h4 className="text-slate-900 dark:text-white font-bold text-sm tracking-wider uppercase text-xs">Categories</h4>
            <ul className="space-y-2 text-sm">
              {categories.length > 0 ? (
                categories.map((cat) => (
                  <li key={cat}>
                    <Link to={`/courses?category=${encodeURIComponent(cat)}`} className="hover:text-slate-900 dark:hover:text-white transition">
                      {cat}
                    </Link>
                  </li>
                ))
              ) : (
                <li>
                  <Link to="/courses" className="hover:text-slate-900 dark:hover:text-white transition">All Curriculums</Link>
                </li>
              )}
            </ul>
          </div>

          {/* Legal & Policies */}
          <div className="space-y-3">
            <h4 className="text-slate-900 dark:text-white font-bold text-sm tracking-wider uppercase text-xs">Policies</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/terms" className="hover:text-slate-900 dark:hover:text-white transition">Terms & Conditions</Link></li>
              <li><Link to="/privacy" className="hover:text-slate-900 dark:hover:text-white transition">Privacy Policy</Link></li>
              <li><Link to="/refund-policy" className="hover:text-slate-900 dark:hover:text-white transition">Refund Policy</Link></li>
              <li><Link to="/contact" className="hover:text-slate-900 dark:hover:text-white transition">Contact Support</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 dark:text-slate-500">
          <p>© {new Date().getFullYear()} Growfinty Resource. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Designed for curious minds everywhere
          </p>
        </div>
      </div>
    </footer>
  );
};
