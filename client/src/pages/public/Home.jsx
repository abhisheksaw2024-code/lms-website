import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePageTitle } from '../../hooks/usePageTitle';
import { courseApi } from '../../services/courseApi';
import { slideApi } from '../../services/slideApi';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { CourseCard } from '../../components/course/CourseCard';
import { 
  Sparkles, 
  ArrowRight, 
  Play, 
  BookOpen, 
  Layers, 
  Award, 
  Clock, 
  ShieldCheck, 
  CheckCircle2, 
  ChevronDown, 
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Terminal, 
  Code2, 
  Rocket, 
  Users,
  Compass,
  Loader2,
  FolderOpen,
  Search,
  Store,
  Gift,
  Newspaper,
  Link as LinkIcon,
  MessageSquareQuote,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

export const Home = () => {
  usePageTitle('Learn Skills. Access Resources. Discover Tools.', 'Growfinty is an online learning platform with premium courses, digital products, free resources, and affiliate tools to accelerate your career.');
  const navigate = useNavigate();
  const [globalSearch, setGlobalSearch] = useState('');
  const [courses, setCourses] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [coursesError, setCoursesError] = useState('');

  // FAQ state
  const [openFaq, setOpenFaq] = useState(0);

  // Right-side Hero Slider state
  const defaultHeroSlides = useMemo(() => [
    {
      id: 'hero-edu-1',
      imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&auto=format&fit=crop&q=80',
      title: 'Project-Based Engineering & Coding Curriculums',
      linkUrl: '/courses'
    },
    {
      id: 'hero-edu-2',
      imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&auto=format&fit=crop&q=80',
      title: 'Full-Stack Web Development & Modern Architecture',
      linkUrl: '/courses'
    },
    {
      id: 'hero-edu-3',
      imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&auto=format&fit=crop&q=80',
      title: 'Data Analytics, Excel & Career Growth Resources',
      linkUrl: '/digital-store'
    }
  ], []);

  const [slides, setSlides] = useState(defaultHeroSlides);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let mounted = true;
    slideApi.getActiveSlides()
      .then((data) => {
        if (mounted && data?.success && Array.isArray(data.slides) && data.slides.length > 0) {
          const activeOnly = data.slides.filter((s) => s.isActive !== false);
          if (activeOnly.length > 0) setSlides(activeOnly);
        }
      })
      .catch(() => {});
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [slides.length, isPaused]);

  const handleNextSlide = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
  };

  const handlePrevSlide = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    setCurrentSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  // Fetch published courses from API
  const fetchCourses = useCallback(async () => {
    setLoadingCourses(true);
    setCoursesError('');
    try {
      const data = await courseApi.getCourses();
      if (data?.success && Array.isArray(data.courses)) {
        setCourses(data.courses);
      } else {
        setCoursesError('Unable to load courses right now.');
      }
    } catch (err) {
      console.error('Failed to load courses for homepage:', err);
      setCoursesError(err?.response?.data?.error?.message || 'Unable to load courses right now. Please try again.');
    } finally {
      setLoadingCourses(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  // Compute unique categories dynamically from actual published courses
  const categories = useMemo(() => {
    const counts = {};
    courses.forEach((c) => {
      if (c.category) {
        counts[c.category] = (counts[c.category] || 0) + 1;
      }
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [courses]);

  // Filter courses by category on homepage
  const displayedCourses = useMemo(() => {
    if (!selectedCategory || selectedCategory === 'All') return courses.slice(0, 6);
    return courses.filter((c) => c.category === selectedCategory);
  }, [courses, selectedCategory]);

  const faqs = [
    {
      question: "Are these courses suitable for absolute beginners?",
      answer: "Yes! Every course is built on our 'Learn • Build • Grow' framework. We start from foundational fundamentals and progressively advance to building complex, production-ready capstone projects."
    },
    {
      question: "Do I get lifetime access to purchased courses?",
      answer: "Absolutely. Once you purchase any course, you enjoy lifetime unlimited access to all video lessons, project source code, downloadable resources, and all future curriculum updates."
    },
    {
      question: "Are course updates and additions included?",
      answer: "Yes! All future curriculum updates, new lessons, and revised project files are included with your lifetime access at no extra cost."
    },
    {
      question: "How do payments work?",
      answer: "All transactions are securely handled through Razorpay. You can pay via UPI (Google Pay, PhonePe, Paytm), Credit/Debit cards, or Net Banking with instant automated course enrollment."
    },
    {
      question: "Can I watch course videos on my mobile phone or tablet?",
      answer: "Yes, the Growfinty learning interface is fully responsive. You can seamlessly switch between desktop, tablet, and mobile browsers without losing your place."
    }
  ];

  return (
    <div className="space-y-12 sm:space-y-16 overflow-x-hidden">
      {/* 1. TWO-COLUMN HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column (~55-58%): Existing Hero Content */}
          <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8F3ED] dark:bg-growNavy-900 border border-[#258B67]/25 dark:border-slate-800 text-xs font-semibold text-[#123B32] dark:text-slate-300 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#258B67] animate-pulse" />
              <span className="text-[#123B32] dark:text-white">Learn • Build • Grow</span>
              <span className="text-[#68756F]">|</span>
              <span className="text-[#258B67] dark:text-[#35A57D]">Next-Gen LMS</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#123B32] dark:text-white tracking-tight leading-tight">
              Upgrade Your Skills. <span className="text-transparent bg-clip-text bg-brand-gradient">Unlock Your Potential.</span>
            </h1>

            <p className="text-[#68756F] dark:text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto lg:mx-0">
              Learn practical skills, explore premium courses, discover powerful tools and access resources to accelerate your career.
            </p>

            <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <Link to="/courses">
                <Button variant="primary" size="md" icon={Compass}>
                  Explore Courses
                </Button>
              </Link>
              <Link to="/free-resources">
                <Button variant="secondary" size="md" icon={Gift}>
                  Explore Resources
                </Button>
              </Link>
            </div>

            {/* Global Search Bar - Clean Minimal Design */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (globalSearch.trim()) navigate(`/search?q=${encodeURIComponent(globalSearch.trim())}`);
              }}
              className="mt-4 max-w-lg mx-auto lg:mx-0 flex items-center gap-2 border-b-2 border-[#C9D8D0] dark:border-slate-700 focus-within:border-[#258B67] dark:focus-within:border-[#35A57D] bg-transparent transition-colors pb-1"
            >
              <Search className="w-4 h-4 text-[#258B67] dark:text-[#35A57D] ml-1 flex-shrink-0" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search courses, digital products, blogs, or tools..."
                className="search-input-minimal flex-1 bg-transparent outline-none border-none text-sm text-[#202B27] dark:text-white placeholder-[#68756F] dark:placeholder-slate-400 px-2 py-2"
              />
              <Button type="submit" variant="primary" size="sm">
                Search
              </Button>
            </form>

            {/* Trust Metrics Bar */}
            <div className="pt-6 grid grid-cols-3 gap-4 text-center lg:text-left max-w-lg mx-auto lg:mx-0 border-t border-[#DCE6E0] dark:border-slate-800/80">
              <div>
                <div className="text-xl sm:text-2xl font-extrabold text-[#123B32] dark:text-white">100%</div>
                <div className="text-xs text-[#68756F] dark:text-slate-400 mt-0.5">Project-Based</div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-extrabold text-[#258B67] dark:text-[#35A57D]">HD+</div>
                <div className="text-xs text-[#68756F] dark:text-slate-400 mt-0.5">Stream Quality</div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-extrabold text-[#123B32] dark:text-[#35A57D]">Lifetime</div>
                <div className="text-xs text-[#68756F] dark:text-slate-400 mt-0.5">Course Access</div>
              </div>
            </div>
          </div>

          {/* Right Column (~42-45%): Compact Educational Image Slider */}
          <div
            className="lg:col-span-5"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div className="relative rounded-2xl overflow-hidden border border-[#DCE6E0] dark:border-slate-800 bg-white dark:bg-growNavy-900 shadow-card-hover">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E8F3ED] dark:bg-growNavy-950">
                {slides.map((slide, index) => {
                  const isActive = index === currentSlideIndex;
                  const slideInner = (
                    <img
                      src={slide.imageUrl}
                      alt={slide.title || `Growfinty Highlight ${index + 1}`}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      className="w-full h-full object-cover"
                    />
                  );
                  return (
                    <div
                      key={slide.id || index}
                      className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                        isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                      }`}
                    >
                      {slide.linkUrl ? (
                        slide.linkUrl.startsWith('http') ? (
                          <a href={slide.linkUrl} target="_blank" rel="noopener noreferrer" className="block w-full h-full">
                            {slideInner}
                          </a>
                        ) : (
                          <Link to={slide.linkUrl} className="block w-full h-full">
                            {slideInner}
                          </Link>
                        )
                      ) : (
                        slideInner
                      )}
                    </div>
                  );
                })}

                {slides.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevSlide}
                      aria-label="Previous slide"
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#123B32] border border-[#DCE6E0] flex items-center justify-center shadow-md transition-transform hover:scale-105 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextSlide}
                      aria-label="Next slide"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#123B32] border border-[#DCE6E0] flex items-center justify-center shadow-md transition-transform hover:scale-105 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>

              {/* Clean bottom caption + pagination bar */}
              <div className="px-4 py-3 bg-white dark:bg-growNavy-900 border-t border-[#DCE6E0] dark:border-slate-800 flex items-center justify-between gap-3">
                <p className="text-xs sm:text-sm font-semibold text-[#202B27] dark:text-white truncate">
                  {slides[currentSlideIndex]?.title || 'Learn • Build • Grow with Growfinty'}
                </p>
                {slides.length > 1 && (
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {slides.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCurrentSlideIndex(idx)}
                        aria-label={`Go to slide ${idx + 1}`}
                        className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                          idx === currentSlideIndex
                            ? 'w-5 bg-[#258B67]'
                            : 'w-2 bg-[#C9D8D0] dark:bg-slate-600 hover:bg-[#258B67]/60'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THE THREE PILLARS (LEARN • BUILD • GROW) */}
      <section id="pillars" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-14">
          <Badge variant="primary">Our Core Philosophy</Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            How You Succeed With Growfinty
          </h2>
          <p className="text-slate-400 text-sm sm:text-base">
            Structured in 3 interconnected pillars so you never get stuck in tutorial loops.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 – Learn */}
          <Card className="border-t-4 border-t-growBlue-500 space-y-4 bg-white dark:bg-growNavy-900/90 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
            <div className="w-12 h-12 rounded-xl bg-growBlue-500/10 border border-growBlue-500/30 flex items-center justify-center text-growBlue-500 dark:text-growBlue-400">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-mono font-bold text-growBlue-500 dark:text-growBlue-400 uppercase tracking-wider block mb-1">
                Learn
              </span>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Learn Skills That Matter</h3>
            </div>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
              Master practical, industry-relevant skills through structured courses, step-by-step tutorials, and easy-to-follow learning resources.
            </p>
            <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 pt-2 border-t border-slate-200 dark:border-slate-800">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growBlue-500 dark:text-growBlue-400 flex-shrink-0" />
                <span>Beginner to Advanced Learning</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growBlue-500 dark:text-growBlue-400 flex-shrink-0" />
                <span>Excel, Data Analytics & Automation</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growBlue-500 dark:text-growBlue-400 flex-shrink-0" />
                <span>Practical Tutorials & Learning Resources</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growBlue-500 dark:text-growBlue-400 flex-shrink-0" />
                <span>Job-Ready Skills and Techniques</span>
              </li>
            </ul>
          </Card>

          {/* Card 2 – Build */}
          <Card className="border-t-4 border-t-growAmber-500 space-y-4 bg-white dark:bg-growNavy-900/90 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
            <div className="w-12 h-12 rounded-xl bg-growAmber-500/10 border border-growAmber-500/30 flex items-center justify-center text-growAmber-500 dark:text-growAmber-400">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-mono font-bold text-growAmber-500 dark:text-growAmber-400 uppercase tracking-wider block mb-1">
                Build
              </span>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Turn Your Knowledge Into Projects</h3>
            </div>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
              Don't just learn concepts — apply them. Build practical projects, automated systems, dashboards, templates, and business solutions.
            </p>
            <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 pt-2 border-t border-slate-200 dark:border-slate-800">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growAmber-500 dark:text-growAmber-400 flex-shrink-0" />
                <span>Real-World Projects & Case Studies</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growAmber-500 dark:text-growAmber-400 flex-shrink-0" />
                <span>Excel Templates & VBA Automation</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growAmber-500 dark:text-growAmber-400 flex-shrink-0" />
                <span>MIS Reports & Interactive Dashboards</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growAmber-500 dark:text-growAmber-400 flex-shrink-0" />
                <span>Ready-to-Use Business Solutions</span>
              </li>
            </ul>
          </Card>

          {/* Card 3 – Grow */}
          <Card className="border-t-4 border-t-growGreen-500 space-y-4 bg-white dark:bg-growNavy-900/90 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
            <div className="w-12 h-12 rounded-xl bg-growGreen-500/10 border border-growGreen-500/30 flex items-center justify-center text-growGreen-500 dark:text-growGreen-400">
              <Rocket className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-mono font-bold text-growGreen-500 dark:text-growGreen-400 uppercase tracking-wider block mb-1">
                Grow
              </span>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Grow Your Career & Opportunities</h3>
            </div>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
              Transform your skills into professional opportunities. Improve your productivity, build your portfolio, and discover new ways to earn through your expertise.
            </p>
            <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 pt-2 border-t border-slate-200 dark:border-slate-800">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growGreen-500 dark:text-growGreen-400 flex-shrink-0" />
                <span>Career & Skill Development</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growGreen-500 dark:text-growGreen-400 flex-shrink-0" />
                <span>Freelancing & Business Opportunities</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growGreen-500 dark:text-growGreen-400 flex-shrink-0" />
                <span>Professional Portfolio Development</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growGreen-500 dark:text-growGreen-400 flex-shrink-0" />
                <span>Resources for Continuous Growth</span>
              </li>
            </ul>
          </Card>
        </div>
      </section>

      {/* 3. DYNAMIC CATEGORIES SECTION (Generated from actual course data) */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8">
            <div>
              <Badge variant="primary" icon={FolderOpen}>Curriculum Domains</Badge>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-2">
                Explore by Category
              </h2>
              <p className="text-slate-400 text-sm mt-1">
                Browse our practical curriculums organized by domain.
              </p>
            </div>
            <Link to="/courses">
              <Button variant="ghost" size="sm" icon={ArrowRight}>
                View All Courses
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories.map(({ name, count }) => (
              <Link
                key={name}
                to={`/courses?category=${encodeURIComponent(name)}`}
                className="p-6 rounded-2xl bg-growNavy-900/80 border border-slate-800 hover:border-growBlue-500/50 hover:bg-growNavy-900 transition-all duration-200 group flex items-center justify-between"
              >
                <div className="space-y-1">
                  <h3 className="font-bold text-white text-base group-hover:text-growBlue-400 transition">
                    {name}
                  </h3>
                  <span className="text-xs text-slate-400">
                    {count} {count === 1 ? 'Course Available' : 'Courses Available'}
                  </span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-growNavy-950 border border-slate-800 flex items-center justify-center text-slate-400 group-hover:text-growBlue-400 group-hover:border-growBlue-500/40 transition">
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 4. FEATURED COURSES SHELF (With dynamic category filtering) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-6">
          <div>
            <Badge variant="warning">Explore & Upskill</Badge>
            <h2 className="text-3xl font-black text-white tracking-tight mt-2">
              Featured Courses
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Curated technical courses designed for practical mastery.
            </p>
          </div>
          <Link to="/courses">
            <Button variant="outline" size="sm" icon={ArrowRight}>
              View All Courses
            </Button>
          </Link>
        </div>

        {/* Dynamic Category Filter Pills */}
        {categories.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-8">
            <button
              onClick={() => setSelectedCategory('All')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedCategory === 'All'
                  ? 'bg-growBlue-500 text-white shadow-lg shadow-growBlue-500/25'
                  : 'bg-growNavy-900/90 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              All Courses ({courses.length})
            </button>
            {categories.map(({ name, count }) => (
              <button
                key={name}
                onClick={() => setSelectedCategory(name)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  selectedCategory === name
                    ? 'bg-growBlue-500 text-white shadow-lg shadow-growBlue-500/25'
                    : 'bg-growNavy-900/90 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {name} ({count})
              </button>
            ))}
          </div>
        )}

        {loadingCourses ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-label="Loading courses">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="rounded-2xl bg-white dark:bg-growNavy-900/80 border border-slate-200 dark:border-slate-800 overflow-hidden animate-pulse"
              >
                <div className="aspect-video bg-slate-200 dark:bg-growNavy-800" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-24 rounded bg-slate-200 dark:bg-growNavy-800" />
                  <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-growNavy-800" />
                  <div className="h-3 w-full rounded bg-slate-200 dark:bg-growNavy-800" />
                  <div className="pt-2 flex items-center justify-between">
                    <div className="h-5 w-20 rounded bg-slate-200 dark:bg-growNavy-800" />
                    <div className="h-8 w-24 rounded-xl bg-slate-200 dark:bg-growNavy-800" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : coursesError ? (
          <div className="py-12 px-6 rounded-2xl bg-white dark:bg-growNavy-900/80 border border-rose-200 dark:border-rose-500/30 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{coursesError}</p>
            <Button variant="outline" size="sm" icon={RefreshCw} onClick={fetchCourses}>
              Retry
            </Button>
          </div>
        ) : displayedCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-slate-400 text-xs">
            No courses found in this category. Check back shortly!
          </div>
        )}
      </section>

      {/* 4B. ECOSYSTEM SHOWCASE: DIGITAL STORE, AFFILIATE HUB, BLOG & FREE RESOURCES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link to="/digital-store" className="group">
            <Card className="h-full p-6 border border-slate-200 dark:border-slate-800 hover:border-growPurple-500/50 transition-all space-y-3">
              <div className="w-11 h-11 rounded-xl bg-growPurple-50 dark:bg-growPurple-500/10 text-growPurple-600 dark:text-growPurple-400 flex items-center justify-center">
                <Store className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-growPurple-600 dark:group-hover:text-growPurple-400 transition">
                Digital Store
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                E-books, study notes, Excel & resume templates, cheat sheets, and practical project packs.
              </p>
              <div className="text-xs font-semibold text-growPurple-600 dark:text-growPurple-400 inline-flex items-center gap-1 pt-1">
                Browse Store <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Card>
          </Link>

          <Link to="/affiliate" className="group">
            <Card className="h-full p-6 border border-slate-200 dark:border-slate-800 hover:border-growGreen-500/50 transition-all space-y-3">
              <div className="w-11 h-11 rounded-xl bg-growGreen-50 dark:bg-growGreen-500/10 text-growGreen-600 dark:text-growGreen-400 flex items-center justify-center">
                <LinkIcon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-growGreen-600 dark:group-hover:text-growGreen-400 transition">
                Curated Tools & Affiliate Hub
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Honest recommendations on AI tools, hosting, productivity apps, and developer software.
              </p>
              <div className="text-xs font-semibold text-growGreen-600 dark:text-growGreen-400 inline-flex items-center gap-1 pt-1">
                Discover Tools <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Card>
          </Link>

          <Link to="/blog" className="group">
            <Card className="h-full p-6 border border-slate-200 dark:border-slate-800 hover:border-growAmber-500/50 transition-all space-y-3">
              <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-growAmber-500/10 text-growAmber-600 dark:text-growAmber-400 flex items-center justify-center">
                <Newspaper className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-growAmber-600 dark:group-hover:text-growAmber-400 transition">
                Knowledge Blog
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                In-depth tutorials, career guides, AI workflows, and industry insights.
              </p>
              <div className="text-xs font-semibold text-growAmber-600 dark:text-growAmber-400 inline-flex items-center gap-1 pt-1">
                Read Articles <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Card>
          </Link>

          <Link to="/free-resources" className="group">
            <Card className="h-full p-6 border border-slate-200 dark:border-slate-800 hover:border-growBlue-500/50 transition-all space-y-3">
              <div className="w-11 h-11 rounded-xl bg-growBlue-50 dark:bg-growBlue-500/10 text-growBlue-600 dark:text-growBlue-400 flex items-center justify-center">
                <Gift className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-growBlue-600 dark:group-hover:text-growBlue-400 transition">
                Free Resources Library
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Download free cheat sheets, study notes, templates, and career checklists.
              </p>
              <div className="text-xs font-semibold text-growBlue-600 dark:text-growBlue-400 inline-flex items-center gap-1 pt-1">
                Access Freebies <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Card>
          </Link>
        </div>
      </section>

      {/* 5. WHY CHOOSE GROWFINTY */}
      <section id="why-us" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-50 dark:bg-gradient-to-b dark:from-growNavy-900 dark:to-growNavy-950 border border-slate-200 dark:border-slate-800 p-8 sm:p-14 relative overflow-hidden shadow-sm dark:shadow-none">
          <div className="max-w-3xl space-y-4 mb-12">
            <Badge variant="brand">Built for Practical Success</Badge>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              Why Choose Growfinty For Your Growth?
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
              We focus on practical knowledge, real-world applications, and valuable resources that help you move beyond learning and achieve measurable results.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2 p-5 rounded-2xl bg-white dark:bg-growNavy-950/60 border border-slate-200 dark:border-slate-800/80 shadow-sm dark:shadow-none">
              <Clock className="w-6 h-6 text-growBlue-500 dark:text-growBlue-400" />
              <h4 className="font-bold text-slate-900 dark:text-white text-base">Learn at Your Own Pace</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Access learning materials whenever you need them. Develop new skills with flexible, structured resources designed for different experience levels.
              </p>
            </div>

            <div className="space-y-2 p-5 rounded-2xl bg-white dark:bg-growNavy-950/60 border border-slate-200 dark:border-slate-800/80 shadow-sm dark:shadow-none">
              <Terminal className="w-6 h-6 text-growGreen-500 dark:text-growGreen-400" />
              <h4 className="font-bold text-slate-900 dark:text-white text-base">Practical Industry Knowledge</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Learn tools and techniques used in real workplaces, including Microsoft Excel, VBA, Data Analytics, MIS Reporting, and Business Automation.
              </p>
            </div>

            <div className="space-y-2 p-5 rounded-2xl bg-white dark:bg-growNavy-950/60 border border-slate-200 dark:border-slate-800/80 shadow-sm dark:shadow-none">
              <Sparkles className="w-6 h-6 text-growAmber-500 dark:text-growAmber-400" />
              <h4 className="font-bold text-slate-900 dark:text-white text-base">Ready-to-Use Projects & Resources</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Explore practical templates, business tools, dashboards, project files, and resources that help you save time and work smarter.
              </p>
            </div>

            <div className="space-y-2 p-5 rounded-2xl bg-white dark:bg-growNavy-950/60 border border-slate-200 dark:border-slate-800/80 shadow-sm dark:shadow-none">
              <ShieldCheck className="w-6 h-6 text-sky-500 dark:text-sky-400" />
              <h4 className="font-bold text-slate-900 dark:text-white text-base">Skills That Create Opportunities</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Develop professional capabilities, improve your productivity, strengthen your portfolio, and prepare yourself for new career and business opportunities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5B. STUDENT REVIEWS / TESTIMONIALS (Honest empty state until verified reviews are added) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white dark:bg-growNavy-900/60 border border-slate-200 dark:border-slate-800 p-8 sm:p-10 text-center space-y-3">
          <Badge variant="primary" icon={MessageSquareQuote}>Learner Feedback</Badge>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Student Reviews & Stories
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
            Verified student reviews and testimonials will appear here as learners complete courses and submit feedback.
          </p>
          <div className="pt-2">
            <Link to="/courses">
              <Button variant="outline" size="sm" icon={ArrowRight}>Explore Courses</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. FREQUENTLY ASKED QUESTIONS */}
      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-12">
          <Badge variant="primary">Got Questions?</Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm">
            Everything you need to know about our courses, access, and certifications.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div 
                key={idx}
                className="rounded-2xl bg-white dark:bg-growNavy-900/80 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-6 py-4.5 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-growNavy-900/60 transition-colors focus:outline-none"
                >
                  <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                    {faq.question}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-500 dark:text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-growBlue-500 dark:text-growBlue-400' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed border-t border-slate-200 dark:border-slate-800/50 bg-slate-50/50 dark:bg-transparent">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. CALL TO ACTION SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="rounded-3xl bg-gradient-to-r from-growBlue-900 via-growNavy-900 to-growGreen-950 border border-growBlue-500/30 p-10 sm:p-16 text-center relative overflow-hidden shadow-2xl">
          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              Ready to Accelerate Your Career?
            </h2>
            <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
              Join students mastering modern technology with practical projects, production-ready code, and lifetime course access.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register" className="w-full sm:w-auto">
                <Button variant="accent" size="lg" icon={Rocket} className="w-full sm:w-auto text-slate-950 font-black">
                  Create Your Student Account
                </Button>
              </Link>
              <Link to="/courses" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Browse Catalog
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
