import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { 
  Menu, 
  X, 
  BookOpen, 
  Sparkles, 
  LogIn, 
  UserPlus, 
  Compass, 
  HelpCircle,
  LogOut,
  User,
  ShieldCheck,
  GraduationCap
} from 'lucide-react';

export const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();

  const navLinks = [
    { name: 'All Courses', href: '/courses', icon: Compass },
    { name: 'Why GrowFinity', href: '/#why-us', icon: Sparkles },
    { name: 'Pillars', href: '/#pillars', icon: BookOpen },
    { name: 'FAQ', href: '/#faq', icon: HelpCircle },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-growNavy-950/85 border-b border-slate-800/80 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo & Slogan */}
          <Link to="/" className="flex items-center gap-3.5 group">
            <div className="relative">
              <img 
                src="/logo.png" 
                alt="GrowFinity Logo" 
                className="w-12 h-12 object-contain rounded-full ring-2 ring-growBlue-500/30 group-hover:ring-growGreen-500/60 transition-all duration-300 shadow-lg shadow-growBlue-500/10"
              />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-brand-gradient transition-all duration-300">
                  Grow<span className="text-growGreen-400">Finity</span>
                </span>
                <span className="hidden sm:inline-block text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-md bg-growBlue-500/10 text-growBlue-300 border border-growBlue-500/20">
                  Resource
                </span>
              </div>
              <span className="text-[11px] font-semibold text-slate-400 tracking-wider">
                Learn <span className="text-growAmber-400">•</span> Build <span className="text-growGreen-400">•</span> Grow
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5 lg:gap-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.name}
                  to={link.href}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    isActive(link.href)
                      ? 'text-white bg-slate-800/80 border border-slate-700/80'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <Icon className="w-4 h-4 text-slate-400" />
                  <span>{link.name}</span>
                </Link>
              );
            })}

            {/* Authenticated Student Dashboard Link */}
            {isAuthenticated && (
              <Link
                to="/dashboard"
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold transition-all duration-200 ${
                  isActive('/dashboard')
                    ? 'text-growGreen-400 bg-growGreen-500/10 border border-growGreen-500/30'
                    : 'text-growGreen-400/90 hover:text-growGreen-300 hover:bg-growGreen-500/10'
                }`}
              >
                <GraduationCap className="w-4 h-4 text-growGreen-400" />
                <span>My Courses</span>
              </Link>
            )}

            {/* Admin Exclusive Link */}
            {isAdmin && (
              <Link
                to="/admin"
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold transition-all duration-200 ${
                  isActive('/admin')
                    ? 'text-growAmber-400 bg-growAmber-500/10 border border-growAmber-500/30'
                    : 'text-growAmber-400/90 hover:text-growAmber-300 hover:bg-growAmber-500/10'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-growAmber-400" />
                <span>Admin Panel</span>
              </Link>
            )}
          </nav>

          {/* Desktop Right CTAs */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link to="/dashboard" className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-growNavy-900 border border-slate-800 text-xs hover:border-slate-700 transition">
                  <div className="w-6 h-6 rounded-full bg-growBlue-500/20 border border-growBlue-400/30 flex items-center justify-center text-growBlue-300 font-bold">
                    {user?.name?.[0]?.toUpperCase() || <User className="w-3.5 h-3.5" />}
                  </div>
                  <span className="text-white font-semibold">{user?.name}</span>
                  <Badge variant={isAdmin ? 'warning' : 'success'} size="xs">
                    {user?.role}
                  </Badge>
                </Link>

                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={logout}
                  icon={LogOut}
                >
                  Log Out
                </Button>
              </div>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm" icon={LogIn}>
                    Log In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm" icon={UserPlus}>
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-xl bg-growNavy-900 border border-slate-800 text-slate-300 hover:text-white focus:outline-none"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-800 bg-growNavy-950/98 px-4 pt-3 pb-6 space-y-4 animate-in slide-in-from-top-2 duration-200">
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
                      ? 'bg-growNavy-900 text-growGreen-400 border border-slate-800'
                      : 'text-slate-200 hover:bg-growNavy-900/60'
                  }`}
                >
                  <Icon className="w-4 h-4 text-growBlue-400" />
                  <span>{link.name}</span>
                </Link>
              );
            })}

            {isAuthenticated && (
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold bg-growGreen-500/10 text-growGreen-400 border border-growGreen-500/20"
              >
                <GraduationCap className="w-4 h-4 text-growGreen-400" />
                <span>My Enrolled Courses</span>
              </Link>
            )}

            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold bg-growAmber-500/10 text-growAmber-400 border border-growAmber-500/20"
              >
                <ShieldCheck className="w-4 h-4 text-growAmber-400" />
                <span>Admin Dashboard</span>
              </Link>
            )}
          </div>

          <div className="pt-3 border-t border-slate-800 flex flex-col gap-2.5">
            {isAuthenticated ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-growNavy-900 border border-slate-800">
                  <div className="w-8 h-8 rounded-full bg-growBlue-500/20 border border-growBlue-400/30 flex items-center justify-center text-growBlue-300 font-bold">
                    {user?.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-white">{user?.name}</span>
                    <span className="text-xs text-slate-400">{user?.email}</span>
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
                    Get Started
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
