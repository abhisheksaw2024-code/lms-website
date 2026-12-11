import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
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
  BookOpen,
  Store,
  Link as LinkIcon,
  Newspaper,
  Gift,
  Search,
  BookMarked,
  FileText,
  Layers,
  Code2,
  Cpu,
  BarChart3,
  Zap,
  Globe,
  Star,
  Laptop,
  Wrench,
} from 'lucide-react';

// Dropdown menu data
const coursesDropdown = [
  { name: 'All Courses', href: '/courses', icon: BookOpen, desc: 'Browse the full catalog' },
  { name: 'Free Courses', href: '/courses?filter=free', icon: Gift, desc: 'Start learning for free' },
  { name: 'Premium Courses', href: '/courses?filter=premium', icon: Star, desc: 'Advanced professional content' },
  { name: 'By Category', href: '/courses', icon: Layers, desc: 'Filter by domain' },
];

const storeDropdown = [
  { name: 'All Products', href: '/digital-store', icon: Store, desc: 'Browse digital products' },
  { name: 'E-Books', href: '/digital-store?category=ebooks', icon: BookMarked, desc: 'Guides & reference books' },
  { name: 'Study Notes', href: '/digital-store?category=notes', icon: FileText, desc: 'Condensed study material' },
  { name: 'Templates', href: '/digital-store?category=templates', icon: Layers, desc: 'Ready-to-use templates' },
  { name: 'Cheat Sheets', href: '/digital-store?category=cheatsheets', icon: Zap, desc: 'Quick reference guides' },
];

const affiliateDropdown = [
  { name: 'All Tools', href: '/affiliate', icon: Star, desc: 'All recommended products' },
  { name: 'AI Tools', href: '/affiliate?category=ai', icon: Cpu, desc: 'AI-powered productivity' },
  { name: 'Software', href: '/affiliate?category=software', icon: Laptop, desc: 'Dev & business software' },
  { name: 'Hosting & Domains', href: '/affiliate?category=hosting', icon: Globe, desc: 'Web hosting & domains' },
  { name: 'Productivity', href: '/affiliate?category=productivity', icon: Wrench, desc: 'Work smarter tools' },
];

const DropdownMenu = ({ items, isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="absolute top-full left-0 mt-2 w-64 rounded-2xl bg-white dark:bg-growNavy-950 border border-slate-200 dark:border-slate-800 shadow-2xl shadow-black/10 dark:shadow-black/60 backdrop-blur-xl p-2 z-50 animate-fade-in">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.name}
            to={item.href}
            onClick={onClose}
            className="flex items-start gap-3 px-3 py-2.5 rounded-xl text-sm transition-all hover:bg-slate-50 dark:hover:bg-growNavy-900 group"
          >
            <div className="mt-0.5 w-7 h-7 rounded-lg bg-growBlue-50 dark:bg-growBlue-500/10 flex items-center justify-center flex-shrink-0">
              <Icon className="w-3.5 h-3.5 text-growBlue-500 dark:text-growBlue-400" />
            </div>
            <div>
              <div className="font-semibold text-slate-800 dark:text-slate-200 group-hover:text-growBlue-600 dark:group-hover:text-growBlue-400 transition-colors text-sm">
                {item.name}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</div>
            </div>
          </Link>
        );
      })}
    </div>
  );
};

const NavDropdown = ({ label, icon: Icon, items, activeCheck }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    if (open) {
      document.addEventListener('mousedown', handler);
      document.addEventListener('keydown', esc);
    }
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className={`flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-xl text-sm font-semibold whitespace-nowrap flex-shrink-0 transition-all duration-200 border ${
          open || activeCheck
            ? 'bg-growBlue-50 dark:bg-growBlue-500/10 text-growBlue-700 dark:text-growBlue-400 border-growBlue-200 dark:border-growBlue-500/30'
            : 'text-slate-700 dark:text-slate-300 border-transparent hover:bg-slate-50 dark:hover:bg-growNavy-900 hover:text-slate-900 dark:hover:text-white'
        }`}
        aria-expanded={open}
      >
        <Icon className="w-4 h-4 flex-shrink-0" />
        <span className="whitespace-nowrap">{label}</span>
        <ChevronDown className={`w-3.5 h-3.5 flex-shrink-0 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      <DropdownMenu items={items} isOpen={open} onClose={() => setOpen(false)} />
    </div>
  );
};

export const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const searchRef = useRef(null);

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileSection(null);
    setSearchOpen(false);
  }, [location.pathname]);

  // Handle search
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  // Click outside to close search
  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    if (searchOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [searchOpen]);

  const ThemeToggle = ({ mobile = false }) => (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={
        mobile
          ? 'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-growNavy-900/60 w-full'
          : 'p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-growNavy-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200'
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

  const mobileNavSections = [
    {
      id: 'courses', label: 'Courses', icon: BookOpen,
      items: coursesDropdown
    },
    {
      id: 'store', label: 'Digital Store', icon: Store,
      items: storeDropdown
    },
    {
      id: 'affiliate', label: 'Affiliate', icon: LinkIcon,
      items: affiliateDropdown
    },
  ];

  const simpleMobileLinks = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Blog', href: '/blog', icon: Newspaper },
    { name: 'Free Resources', href: '/free-resources', icon: Gift },
    { name: 'About', href: '/about', icon: Sparkles },
    { name: 'Contact', href: '/contact', icon: Mail },
  ];

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/90 dark:bg-growNavy-950/90 border-b border-slate-200 dark:border-slate-800/80 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-18">

          {/* Brand Logo */}
          <Link to="/" className="flex items-center group py-1 flex-shrink-0">
            <img
              src="/logo.png"
              alt="Growfinty"
              className="h-10 sm:h-12 w-auto max-w-[180px] sm:max-w-[220px] object-contain transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </Link>

          {/* Desktop Center Navigation */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0">
            <Link
              to="/"
              className={`flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-xl text-sm font-semibold whitespace-nowrap flex-shrink-0 transition-all border ${
                isActive('/') && location.pathname === '/'
                  ? 'bg-growBlue-50 dark:bg-growBlue-500/10 text-growBlue-700 dark:text-growBlue-400 border-growBlue-200 dark:border-growBlue-500/30'
                  : 'text-slate-700 dark:text-slate-300 border-transparent hover:bg-slate-50 dark:hover:bg-growNavy-900 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Home className="w-4 h-4 flex-shrink-0" />
              <span>Home</span>
            </Link>

            <NavDropdown
              label="Courses"
              icon={BookOpen}
              items={coursesDropdown}
              activeCheck={isActive('/courses')}
            />
            <NavDropdown
              label="Digital Store"
              icon={Store}
              items={storeDropdown}
              activeCheck={isActive('/digital-store')}
            />
            <NavDropdown
              label="Affiliate"
              icon={LinkIcon}
              items={affiliateDropdown}
              activeCheck={isActive('/affiliate')}
            />

            <Link
              to="/blog"
              className={`flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-xl text-sm font-semibold whitespace-nowrap flex-shrink-0 transition-all border ${
                isActive('/blog')
                  ? 'bg-growBlue-50 dark:bg-growBlue-500/10 text-growBlue-700 dark:text-growBlue-400 border-growBlue-200 dark:border-growBlue-500/30'
                  : 'text-slate-700 dark:text-slate-300 border-transparent hover:bg-slate-50 dark:hover:bg-growNavy-900 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Newspaper className="w-4 h-4 flex-shrink-0" />
              <span>Blog</span>
            </Link>

            <Link
              to="/free-resources"
              className={`flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-xl text-sm font-semibold whitespace-nowrap flex-shrink-0 transition-all border ${
                isActive('/free-resources')
                  ? 'bg-growBlue-50 dark:bg-growBlue-500/10 text-growBlue-700 dark:text-growBlue-400 border-growBlue-200 dark:border-growBlue-500/30'
                  : 'text-slate-700 dark:text-slate-300 border-transparent hover:bg-slate-50 dark:hover:bg-growNavy-900 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Gift className="w-4 h-4 flex-shrink-0" />
              <span>Free Resources</span>
            </Link>
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center gap-2">
            {/* Search */}
            <div className="relative" ref={searchRef}>
              <button
                type="button"
                onClick={() => setSearchOpen(o => !o)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-growNavy-900 text-slate-600 dark:text-slate-300 hover:text-growBlue-500 dark:hover:text-growBlue-400 hover:border-growBlue-300 dark:hover:border-growBlue-500/40 transition-all"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>
              {searchOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 animate-fade-in">
                  <form onSubmit={handleSearch} className="flex items-center gap-2 px-3 py-2 border-b-2 border-growBlue-500 bg-white/95 dark:bg-growNavy-950/95 backdrop-blur-xl rounded-t-lg">
                    <Search className="w-4 h-4 text-growBlue-600 dark:text-growBlue-400 flex-shrink-0" />
                    <input
                      autoFocus
                      type="text"
                      placeholder="Search courses, blogs, tools..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="search-input-minimal flex-1 text-sm bg-transparent outline-none border-none text-slate-900 dark:text-white placeholder-slate-400"
                    />
                    {searchQuery && (
                      <button type="submit" className="text-xs font-semibold px-2.5 py-1 rounded-md bg-growBlue-600 text-white hover:bg-growBlue-700 transition">
                        Go
                      </button>
                    )}
                  </form>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Auth section */}
            {isAuthenticated ? (
              <div className="flex items-center gap-1.5 xl:gap-2 pl-2 border-l border-slate-200 dark:border-slate-800 flex-shrink-0">
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-growAmber-50 dark:bg-growAmber-500/10 border border-growAmber-200 dark:border-growAmber-500/25 text-xs font-bold whitespace-nowrap flex-shrink-0 text-growAmber-700 dark:text-growAmber-400 hover:bg-growAmber-100 dark:hover:bg-growAmber-500/20 transition"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Admin</span>
                  </Link>
                )}
                <Link
                  to="/dashboard"
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-growNavy-900 border border-slate-200 dark:border-slate-800 text-xs whitespace-nowrap flex-shrink-0 hover:border-growBlue-300 dark:hover:border-growBlue-500/40 transition"
                >
                  <div className="w-6 h-6 rounded-full bg-growBlue-500/20 border border-growBlue-400/30 flex items-center justify-center text-growBlue-600 dark:text-growBlue-300 font-bold text-xs flex-shrink-0">
                    {user?.name?.[0]?.toUpperCase() || <User className="w-3.5 h-3.5" />}
                  </div>
                  <span className="text-slate-800 dark:text-white font-semibold hidden xl:block max-w-[110px] truncate">{user?.name}</span>
                  <Badge variant={isAdmin ? 'warning' : 'success'} size="xs">
                    {isAdmin ? 'Admin' : 'Student'}
                  </Badge>
                </Link>
                <Button variant="outline" size="sm" onClick={logout} icon={LogOut} className="whitespace-nowrap flex-shrink-0">
                  <span className="hidden lg:inline whitespace-nowrap">Log Out</span>
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800 flex-shrink-0">
                <Link to="/login" className="flex-shrink-0">
                  <Button variant="ghost" size="sm" icon={LogIn}>Log In</Button>
                </Link>
                <Link to="/register" className="flex-shrink-0">
                  <Button variant="primary" size="sm" icon={UserPlus}>Sign Up</Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile: Search + Theme + Hamburger */}
          <div className="flex md:hidden items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(o => !o)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(o => !o)}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-growNavy-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Search bar */}
        {searchOpen && (
          <div className="md:hidden pb-3 animate-slide-down">
            <form onSubmit={handleSearch} className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-growNavy-900 border border-slate-200 dark:border-slate-700">
              <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <input
                autoFocus
                type="text"
                placeholder="Search courses, tools, blog..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="flex-1 text-sm bg-transparent outline-none text-slate-900 dark:text-white placeholder-slate-400"
              />
              {searchQuery && (
                <button type="submit" className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-growBlue-500 text-white">
                  Go
                </button>
              )}
            </form>
          </div>
        )}
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white/98 dark:bg-growNavy-950/98 px-4 pt-3 pb-6 space-y-1 animate-slide-down max-h-[85vh] overflow-y-auto">
          {/* Simple links */}
          {simpleMobileLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.name}
                to={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                  isActive(link.href) && (link.href !== '/' || location.pathname === '/')
                    ? 'bg-growBlue-50 dark:bg-growNavy-900 text-growBlue-700 dark:text-growBlue-400 border border-growBlue-100 dark:border-slate-800'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-growNavy-900/60'
                }`}
              >
                <Icon className="w-4 h-4 text-growBlue-500 dark:text-growBlue-400" />
                <span>{link.name}</span>
              </Link>
            );
          })}

          {/* Expandable sections */}
          {mobileNavSections.map((section) => {
            const Icon = section.icon;
            const isExpanded = mobileSection === section.id;
            return (
              <div key={section.id}>
                <button
                  type="button"
                  onClick={() => setMobileSection(isExpanded ? null : section.id)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-growNavy-900/60 w-full"
                >
                  <Icon className="w-4 h-4 text-growBlue-500 dark:text-growBlue-400" />
                  <span className="flex-1 text-left">{section.label}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </button>
                {isExpanded && (
                  <div className="ml-4 pl-4 border-l border-slate-200 dark:border-slate-800 space-y-1 mt-1 mb-2">
                    {section.items.map((item) => {
                      const ItemIcon = item.icon;
                      return (
                        <Link
                          key={item.name}
                          to={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-growBlue-600 dark:hover:text-growBlue-400 hover:bg-slate-50 dark:hover:bg-growNavy-900/60 transition"
                        >
                          <ItemIcon className="w-3.5 h-3.5 flex-shrink-0" />
                          <span>{item.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {/* Theme toggle */}
          <ThemeToggle mobile={true} />

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
            {isAuthenticated ? (
              <>
                {isAuthenticated && (
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold bg-growGreen-50 dark:bg-growGreen-500/10 text-growGreen-700 dark:text-growGreen-400 border border-growGreen-200 dark:border-growGreen-500/20"
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>My Dashboard</span>
                  </Link>
                )}
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold bg-growAmber-50 dark:bg-growAmber-500/10 text-growAmber-700 dark:text-growAmber-400 border border-growAmber-200 dark:border-growAmber-500/20"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Admin Dashboard</span>
                  </Link>
                )}
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-growNavy-900 border border-slate-200 dark:border-slate-800">
                  <div className="w-8 h-8 rounded-full bg-growBlue-500/20 border border-growBlue-400/30 flex items-center justify-center text-growBlue-600 dark:text-growBlue-300 font-bold">
                    {user?.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex flex-col flex-1">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">{user?.name}</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</span>
                  </div>
                  <Badge variant={isAdmin ? 'warning' : 'success'} size="xs">{user?.role}</Badge>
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
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="w-full">
                  <Button variant="outline" size="md" className="w-full justify-center" icon={LogIn}>Log In</Button>
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="w-full">
                  <Button variant="primary" size="md" className="w-full justify-center" icon={UserPlus}>Sign Up Free</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
