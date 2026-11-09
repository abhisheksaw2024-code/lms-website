import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import {
  Menu,
  X,
  Home,
  Sparkles,
  LogIn,
  UserPlus,
  Compass,
  LogOut,
  User,
  ShieldCheck,
  GraduationCap,
  Mail,
  ChevronDown,
  Sun,
  Moon,
  Image as ImageIcon,
} from 'lucide-react';

export const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopMenuOpen, setDesktopMenuOpen] = useState(false);
  const desktopMenuRef = useRef(null);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();

  const navLinks = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'All Courses', href: '/courses', icon: Compass },
    { name: 'About', href: '/about', icon: Sparkles },
    { name: 'Contact', href: '/contact', icon: Mail },
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path;
  };

  // Close desktop dropdown on click outside or Escape key
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (desktopMenuRef.current && !desktopMenuRef.current.contains(event.target)) {
        setDesktopMenuOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') setDesktopMenuOpen(false);
    };
    if (desktopMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [desktopMenuOpen]);

  // Close menus on route change
  useEffect(() => {
    setDesktopMenuOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // ── Theme toggle button (reused on desktop + mobile) ──────────────────
  const ThemeToggle = ({ mobile = false }) => (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={
        mobile
          ? 'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-growNavy-900/60 w-full'
          : 'p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-growNavy-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-growBlue-500/50'
      }
    >
      {isDark ? (
        <Sun className={mobile ? 'w-4 h-4 text-growAmber-400' : 'w-4 h-4'} />
      ) : (
        <Moon className={mobile ? 'w-4 h-4 text-growBlue-500' : 'w-4 h-4'} />
      )}
      {mobile && <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
    </button>
  );

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/90 dark:bg-growNavy-950/85 border-b border-slate-200 dark:border-slate-800/80 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center group py-1">
            <img
              src="/logo.png"
              alt="Growfinty"
              className="h-10 sm:h-12 w-auto max-w-[200px] sm:max-w-[240px] md:max-w-[270px] object-contain transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </Link>

          {/* Desktop Actions & Navigation Dropdown */}
          <div className="hidden md:flex items-center gap-2">
            {/* Desktop Navigation Dropdown Trigger */}
            <div className="relative" ref={desktopMenuRef}>
              <button
                type="button"
                onClick={() => setDesktopMenuOpen(!desktopMenuOpen)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 border ${
                  desktopMenuOpen
                    ? 'bg-slate-100 dark:bg-growNavy-900 text-slate-900 dark:text-white border-growBlue-500/50 ring-2 ring-growBlue-500/20 shadow-lg shadow-growBlue-500/10'
                    : 'bg-slate-50 dark:bg-growNavy-900/80 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-white dark:hover:bg-growNavy-900 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
                }`}
                aria-expanded={desktopMenuOpen}
                aria-haspopup="true"
                aria-label="Toggle Desktop Navigation Menu"
              >
                <Menu className="w-4 h-4 text-growBlue-500 dark:text-growBlue-400" />
                <span>Menu</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${desktopMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Desktop Dropdown Popover */}
              {desktopMenuOpen && (
                <div className="absolute right-0 mt-2.5 w-64 rounded-2xl bg-white dark:bg-growNavy-950/95 border border-slate-200 dark:border-slate-800/90 shadow-2xl shadow-black/10 dark:shadow-black/70 backdrop-blur-xl p-2 space-y-1 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200 dark:border-slate-800/80 mb-1 flex items-center justify-between">
                    <span>Navigation</span>
                    <span className="text-[10px] text-growBlue-500 dark:text-growBlue-400 font-semibold tracking-normal">Growfinty</span>
                  </div>

                  {navLinks.map((link) => {
                    const Icon = link.icon;
                    const active = isActive(link.href);
                    return (
                      <Link
                        key={link.name}
                        to={link.href}
                        onClick={() => setDesktopMenuOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-150 ${
                          active
                            ? 'bg-growBlue-50 dark:bg-growNavy-900 text-growBlue-700 dark:text-growGreen-400 font-semibold border border-growBlue-100 dark:border-slate-800'
                            : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${active ? 'text-growBlue-500 dark:text-growGreen-400' : 'text-slate-400'}`} />
                        <span>{link.name}</span>
                      </Link>
                    );
                  })}

                  {/* Authenticated Links in Dropdown */}
                  {(isAuthenticated || isAdmin) && (
                    <div className="pt-1.5 border-t border-slate-200 dark:border-slate-800/80 space-y-1">
                      {isAuthenticated && (
                        <Link
                          to="/dashboard"
                          onClick={() => setDesktopMenuOpen(false)}
                          className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold transition-all duration-150 ${
                            isActive('/dashboard')
                              ? 'text-growGreen-700 dark:text-growGreen-400 bg-growGreen-50 dark:bg-growGreen-500/15 border border-growGreen-200 dark:border-growGreen-500/30'
                              : 'text-growGreen-700 dark:text-growGreen-400/90 hover:text-growGreen-800 dark:hover:text-growGreen-300 hover:bg-growGreen-50 dark:hover:bg-growGreen-500/10'
                          }`}
                        >
                          <GraduationCap className="w-4 h-4 text-growGreen-500 dark:text-growGreen-400" />
                          <span>My Courses</span>
                        </Link>
                      )}
                      {isAdmin && (
                        <>
                          <Link
                            to="/admin"
                            onClick={() => setDesktopMenuOpen(false)}
                            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold transition-all duration-150 ${
                              isActive('/admin') && !location.search.includes('tab=slides')
                                ? 'text-growAmber-700 dark:text-growAmber-400 bg-growAmber-50 dark:bg-growAmber-500/15 border border-growAmber-200 dark:border-growAmber-500/30'
                                : 'text-growAmber-700 dark:text-growAmber-400/90 hover:text-growAmber-800 dark:hover:text-growAmber-300 hover:bg-growAmber-50 dark:hover:bg-growAmber-500/10'
                            }`}
                          >
                            <ShieldCheck className="w-4 h-4 text-growAmber-500 dark:text-growAmber-400" />
                            <span>Admin Panel</span>
                          </Link>
                          <Link
                            to="/admin?tab=slides"
                            onClick={() => setDesktopMenuOpen(false)}
                            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold transition-all duration-150 ${
                              location.pathname === '/admin' && location.search.includes('tab=slides')
                                ? 'text-growBlue-700 dark:text-growBlue-400 bg-growBlue-50 dark:bg-growBlue-500/15 border border-growBlue-200 dark:border-growBlue-500/30 font-bold'
                                : 'text-slate-700 dark:text-slate-300 hover:text-growBlue-600 dark:hover:text-growBlue-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                            }`}
                          >
                            <ImageIcon className="w-4 h-4 text-growBlue-500 dark:text-growBlue-400" />
                            <span className="flex items-center justify-between flex-1">
                              <span>Hero Slider</span>
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-growBlue-500/10 text-growBlue-600 dark:text-growBlue-300 border border-growBlue-500/20">Studio</span>
                            </span>
                          </Link>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Desktop Auth Section */}
            {isAuthenticated ? (
              <div className="flex items-center gap-3 pl-2 border-l border-slate-200 dark:border-slate-800">
                {isAdmin && (
                  <Link
                    to="/admin?tab=slides"
                    className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-growBlue-50 dark:bg-growBlue-500/10 border border-growBlue-200 dark:border-growBlue-500/25 text-xs font-bold text-growBlue-600 dark:text-growBlue-400 hover:bg-growBlue-100 dark:hover:bg-growBlue-500/20 transition"
                    title="Hero Slider Management Studio"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Hero Slider</span>
                  </Link>
                )}
                <Link to="/dashboard" className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-growNavy-900 border border-slate-200 dark:border-slate-800 text-xs hover:border-slate-300 dark:hover:border-slate-700 transition">
                  <div className="w-6 h-6 rounded-full bg-growBlue-500/20 border border-growBlue-400/30 flex items-center justify-center text-growBlue-600 dark:text-growBlue-300 font-bold">
                    {user?.name?.[0]?.toUpperCase() || <User className="w-3.5 h-3.5" />}
                  </div>
                  <span className="text-slate-800 dark:text-white font-semibold">{user?.name}</span>
                  <Badge variant={isAdmin ? 'warning' : 'success'} size="xs">
                    {user?.role}
                  </Badge>
                </Link>
                <Button variant="outline" size="sm" onClick={logout} icon={LogOut}>
                  Log Out
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
                <Link to="/login">
                  <Button variant="ghost" size="sm" icon={LogIn}>Log In</Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm" icon={UserPlus}>Sign Up</Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile: Theme toggle + Hamburger */}
          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-growNavy-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white focus:outline-none"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-white/98 dark:bg-growNavy-950/98 px-4 pt-3 pb-6 space-y-4 animate-in slide-in-from-top-2 duration-200">
          <div className="space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.name}
                  to={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                    isActive(link.href)
                      ? 'bg-growBlue-50 dark:bg-growNavy-900 text-growBlue-700 dark:text-growGreen-400 border border-growBlue-100 dark:border-slate-800'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-growNavy-900/60'
                  }`}
                >
                  <Icon className="w-4 h-4 text-growBlue-500 dark:text-growBlue-400" />
                  <span>{link.name}</span>
                </Link>
              );
            })}

            {/* Theme toggle row in mobile */}
            <ThemeToggle mobile={true} />

            {isAuthenticated && (
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold bg-growGreen-50 dark:bg-growGreen-500/10 text-growGreen-700 dark:text-growGreen-400 border border-growGreen-200 dark:border-growGreen-500/20"
              >
                <GraduationCap className="w-4 h-4 text-growGreen-500 dark:text-growGreen-400" />
                <span>My Enrolled Courses</span>
              </Link>
            )}

            {isAdmin && (
              <>
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold bg-growAmber-50 dark:bg-growAmber-500/10 text-growAmber-700 dark:text-growAmber-400 border border-growAmber-200 dark:border-growAmber-500/20"
                >
                  <ShieldCheck className="w-4 h-4 text-growAmber-500 dark:text-growAmber-400" />
                  <span>Admin Dashboard</span>
                </Link>
                <Link
                  to="/admin?tab=slides"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold bg-growBlue-50 dark:bg-growBlue-500/10 text-growBlue-700 dark:text-growBlue-400 border border-growBlue-200 dark:border-growBlue-500/20"
                >
                  <ImageIcon className="w-4 h-4 text-growBlue-500 dark:text-growBlue-400" />
                  <span>Hero Slider Studio</span>
                </Link>
              </>
            )}
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2.5">
            {isAuthenticated ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-growNavy-900 border border-slate-200 dark:border-slate-800">
                  <div className="w-8 h-8 rounded-full bg-growBlue-500/20 border border-growBlue-400/30 flex items-center justify-center text-growBlue-600 dark:text-growBlue-300 font-bold">
                    {user?.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">{user?.name}</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</span>
                  </div>
                  <Badge variant={isAdmin ? 'warning' : 'success'} size="xs" className="ml-auto">
                    {user?.role}
                  </Badge>
                </div>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => { logout(); setMobileMenuOpen(false); }}
                  className="w-full justify-center"
                  icon={LogOut}
                >
                  Log Out
                </Button>
              </div>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="w-full">
                  <Button variant="outline" size="md" className="w-full justify-center" icon={LogIn}>
                    Log In
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="w-full">
                  <Button variant="primary" size="md" className="w-full justify-center" icon={UserPlus}>
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
