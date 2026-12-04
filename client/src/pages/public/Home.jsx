import React, { useState, useEffect, useMemo } from 'react';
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
  MessageSquareQuote
} from 'lucide-react';

export const Home = () => {
  usePageTitle('Learn Skills. Access Resources. Discover Tools.', 'Growfinty is an online learning platform with premium courses, digital products, free resources, and affiliate tools to accelerate your career.');
  const navigate = useNavigate();
  const [globalSearch, setGlobalSearch] = useState('');
  const [courses, setCourses] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loadingCourses, setLoadingCourses] = useState(true);

  // Hero Slider State
  const [slides, setSlides] = useState([]);
  const [loadingSlides, setLoadingSlides] = useState(true);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  // FAQ state
  const [openFaq, setOpenFaq] = useState(0);

  // Default curated curriculum slides (guarantees slider is always visible even during cold start)
  const defaultHeroSlides = useMemo(() => [
    {
      id: 'default-curriculum-1',
      imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1600&auto=format&fit=crop&q=80',
      title: 'Master Technical Skills Through Project-Based Learning',
      linkUrl: '/courses',
      order: 1,
      isActive: true
    },
    {
      id: 'default-curriculum-2',
      imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1600&auto=format&fit=crop&q=80',
      title: 'Full-Stack Web Development & Modern Engineering',
      linkUrl: '/courses',
      order: 2,
      isActive: true
    },
    {
      id: 'default-curriculum-3',
      imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1600&auto=format&fit=crop&q=80',
      title: 'Excel, Data Analytics & Business Automation Suite',
      linkUrl: '/courses',
      order: 3,
      isActive: true
    }
  ], []);

  // Fetch active hero slides for public carousel
  useEffect(() => {
    let isMounted = true;
    const fetchSlides = async () => {
      try {
        const data = await slideApi.getActiveSlides();
        if (isMounted && data.success && Array.isArray(data.slides) && data.slides.length > 0) {
          const activeOnly = data.slides.filter((s) => s.isActive !== false);
          setSlides(activeOnly.length > 0 ? activeOnly : defaultHeroSlides);
        } else if (isMounted) {
          setSlides(defaultHeroSlides);
        }
      } catch (err) {
        console.warn('Failed to load hero slides for homepage, using default curated slides:', err);
        if (isMounted) setSlides(defaultHeroSlides);
      } finally {
        if (isMounted) setLoadingSlides(false);
      }
    };
    fetchSlides();
    return () => { isMounted = false; };
  }, [defaultHeroSlides]);

  // Auto-rotate slides every 4.5 seconds (paused when interacting)
  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;

    const interval = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
    }, 4500);

    return () => clearInterval(interval);
  }, [slides.length, isPaused]);

  // Carousel navigation handlers
  const handleNextSlide = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
  };

  const handlePrevSlide = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setCurrentSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleDotClick = (index, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setCurrentSlideIndex(index);
  };

  // Mobile swipe gesture handling
  const minSwipeDistance = 50;

  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    if (isLeftSwipe) {
      handleNextSlide();
    } else if (isRightSwipe) {
      handlePrevSlide();
    }
    setTouchStart(null);
    setTouchEnd(null);
  };

  // Fetch published courses from API
  useEffect(() => {
    let isMounted = true;
    const fetchCourses = async () => {
      try {
        const data = await courseApi.getCourses();
        if (isMounted && data.success && Array.isArray(data.courses)) {
          setCourses(data.courses);
        }
      } catch (err) {
        console.error('Failed to load courses for homepage:', err);
      } finally {
        if (isMounted) setLoadingCourses(false);
      }
    };
    fetchCourses();
    return () => { isMounted = false; };
  }, []);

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

  // Helper to determine slide slot in 3-card carousel: 'center' | 'left' | 'right' | 'hidden'
  const getSlidePosition = (index, current, total) => {
    if (total <= 1) return 'center';
    const diff = (index - current + total) % total;
    if (diff === 0) return 'center';
    if (diff === 1 || (total === 2 && diff === 1)) return 'right';
    if (diff === total - 1) return 'left';
    return 'hidden';
  };

  // Helper to render responsive slide with optional clickable destination link
  const renderSlideContent = (slide, index, isCenter) => {
    const hasLink = Boolean(slide.linkUrl && slide.linkUrl.trim());
    const isExternal = hasLink && slide.linkUrl.trim().startsWith('http');

    const innerContent = (
      <div className="relative w-full h-full overflow-hidden select-none bg-slate-950">
        {/* Slide Image - strict object-cover and controlled proportions */}
        <img
          src={slide.imageUrl}
          alt={slide.title || `Hero Slide ${index + 1}`}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          draggable={false}
        />

        {/* Dark Vignette / Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

        {/* Slide Caption - only shown on center slide */}
        {slide.title && isCenter && (
          <div className="absolute bottom-3 sm:bottom-5 left-4 sm:left-6 right-4 sm:right-6 z-20 space-y-1 sm:space-y-1.5 pointer-events-none hero-slide-caption">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur-md border border-white/20 text-[10px] sm:text-[11px] font-semibold text-growBlue-300 shadow">
              <span className="w-1.5 h-1.5 rounded-full bg-growGreen-400 animate-pulse" />
              <span>Featured Program</span>
            </div>
            <h2 className="text-sm sm:text-lg lg:text-xl font-black !text-white max-w-2xl drop-shadow-lg line-clamp-2 leading-tight">
              {slide.title}
            </h2>
            {hasLink && (
              <div className="pt-0.5 flex items-center gap-1 text-[11px] sm:text-xs font-bold text-growBlue-300 drop-shadow">
                <span>Explore Program</span>
                <ArrowRight className="w-3 h-3" />
              </div>
            )}
          </div>
        )}
      </div>
    );

    if (!isCenter || !hasLink) {
      return innerContent;
    }

    if (isExternal) {
      return (
        <a
          href={slide.linkUrl.trim()}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full h-full cursor-pointer group"
        >
          {innerContent}
        </a>
      );
    }

    return (
      <Link
        to={slide.linkUrl.trim()}
        className="block w-full h-full cursor-pointer group"
      >
        {innerContent}
      </Link>
    );
  };

  return (
    <div className="space-y-14 sm:space-y-20">
      {/* 1. HERO SLIDER — COMPACT 3-CARD CAROUSEL (Directly below navbar) */}

      {/* Loading Skeleton */}
      {loadingSlides ? (
        <section className="relative pt-4 sm:pt-6 pb-2 overflow-hidden">
          <div className="relative w-full max-w-6xl mx-auto px-4 h-[190px] sm:h-[260px] md:h-[300px] lg:h-[330px] flex items-center justify-center">
            {/* Fake left peek */}
            <div className="hidden sm:block absolute left-0 sm:left-[2%] md:left-[4%] w-[84%] sm:w-[74%] md:w-[66%] lg:w-[62%] h-full rounded-2xl sm:rounded-3xl bg-slate-200/50 dark:bg-growNavy-900/40 scale-[0.88] sm:scale-[0.92] opacity-40 animate-pulse pointer-events-none" />
            {/* Center main skeleton */}
            <div className="absolute left-1/2 -translate-x-1/2 w-full sm:w-[74%] md:w-[66%] lg:w-[62%] h-full rounded-2xl sm:rounded-3xl bg-slate-200 dark:bg-growNavy-900 border border-slate-300 dark:border-slate-800 shadow-xl flex items-center justify-center animate-pulse z-20">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-semibold">
                <Loader2 className="w-5 h-5 animate-spin text-growBlue-500" />
                <span>Loading Featured Curriculums...</span>
              </div>
            </div>
            {/* Fake right peek */}
            <div className="hidden sm:block absolute right-0 sm:right-[2%] md:right-[4%] w-[84%] sm:w-[74%] md:w-[66%] lg:w-[62%] h-full rounded-2xl sm:rounded-3xl bg-slate-200/50 dark:bg-growNavy-900/40 scale-[0.88] sm:scale-[0.92] opacity-40 animate-pulse pointer-events-none" />
          </div>
        </section>
      ) : slides.length > 0 ? (
        <section
          className="relative pt-3 sm:pt-6 pb-2 overflow-hidden"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          {/* Ambient Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-gradient-to-tr from-growBlue-600/15 via-growGreen-500/10 to-transparent blur-[120px] pointer-events-none rounded-full" />

          {/* 3-Card Carousel Track Container - Controlled Compact Height */}
          <div
            className="relative w-full max-w-6xl mx-auto px-2 sm:px-4 md:px-6 h-[190px] sm:h-[260px] md:h-[300px] lg:h-[330px]"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {slides.map((slide, index) => {
              const pos = getSlidePosition(index, currentSlideIndex, slides.length);
              const isCenter = pos === 'center';
              const isLeft = pos === 'left';
              const isRight = pos === 'right';

              let posClasses = '';
              if (isCenter) {
                posClasses = 'left-1/2 -translate-x-1/2 scale-100 opacity-100 z-20 shadow-2xl ring-1 ring-white/15 pointer-events-auto';
              } else if (isLeft) {
                posClasses = 'left-0 sm:left-[2%] md:left-[4%] translate-x-0 scale-[0.88] sm:scale-[0.92] opacity-50 sm:opacity-60 hover:opacity-85 z-10 cursor-pointer pointer-events-auto';
              } else if (isRight) {
                posClasses = 'right-0 sm:right-[2%] md:right-[4%] translate-x-0 scale-[0.88] sm:scale-[0.92] opacity-50 sm:opacity-60 hover:opacity-85 z-10 cursor-pointer pointer-events-auto';
              } else {
                posClasses = 'left-1/2 -translate-x-1/2 scale-75 opacity-0 z-0 pointer-events-none';
              }

              return (
                <div
                  key={slide.id || index}
                  onClick={isLeft ? handlePrevSlide : isRight ? handleNextSlide : undefined}
                  className={`${isCenter ? 'w-full' : 'hidden sm:block'} absolute top-0 bottom-0 sm:w-[74%] md:w-[66%] lg:w-[62%] transition-all duration-500 ease-out rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-700/40 dark:border-slate-800 ${posClasses}`}
                >
                  {renderSlideContent(slide, index, isCenter)}
                </div>
              );
            })}

            {/* Left Navigation Arrow */}
            {slides.length > 1 && (
              <button
                type="button"
                onClick={handlePrevSlide}
                className="absolute left-1 sm:left-4 md:left-6 top-1/2 -translate-y-1/2 z-30 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white dark:bg-growNavy-950/85 dark:hover:bg-growNavy-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white flex items-center justify-center backdrop-blur-md transition-all shadow-xl hover:scale-110 opacity-90 hover:opacity-100 cursor-pointer"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}

            {/* Right Navigation Arrow */}
            {slides.length > 1 && (
              <button
                type="button"
                onClick={handleNextSlide}
                className="absolute right-1 sm:right-4 md:right-6 top-1/2 -translate-y-1/2 z-30 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white dark:bg-growNavy-950/85 dark:hover:bg-growNavy-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white flex items-center justify-center backdrop-blur-md transition-all shadow-xl hover:scale-110 opacity-90 hover:opacity-100 cursor-pointer"
                aria-label="Next slide"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}
          </div>

          {/* Dot Indicators */}
          {slides.length > 1 && (
            <div className="mt-3 sm:mt-4 flex items-center justify-center gap-1.5 sm:gap-2">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => handleDotClick(idx, e)}
                  className={`transition-all duration-300 rounded-full h-2 cursor-pointer ${
                    idx === currentSlideIndex
                      ? 'w-7 bg-growBlue-500 shadow-md shadow-growBlue-500/50'
                      : 'w-2 bg-slate-400/60 dark:bg-slate-600 hover:bg-slate-500 dark:hover:bg-slate-400'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </section>
      ) : null}

      {/* ── 2. HEADLINE + CTA + TRUST METRICS (Positioned naturally below the slider) ── */}
      {!loadingSlides && slides.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-2">
          <div className="space-y-4 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-growNavy-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-growGreen-500 animate-pulse" />
              <span className="text-slate-900 dark:text-white">Learn • Build • Grow</span>
              <span className="text-slate-400">|</span>
              <span className="text-growBlue-500 dark:text-growBlue-400">Next-Gen LMS</span>
            </div>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
              Upgrade Your Skills. <span className="text-transparent bg-clip-text bg-brand-gradient">Unlock Your Potential.</span>
            </h1>
            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
              Learn practical skills, explore premium courses, discover powerful tools and access resources to accelerate your career.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link to="/courses">
                <Button variant="primary" size="md" icon={Compass} className="shadow-lg shadow-growBlue-600/20">
                  Explore Courses
                </Button>
              </Link>
              <Link to="/free-resources">
                <Button variant="secondary" size="md" icon={Gift}>
                  Explore Resources
                </Button>
              </Link>
            </div>

            {/* Global Search Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (globalSearch.trim()) navigate(`/search?q=${encodeURIComponent(globalSearch.trim())}`);
              }}
              className="mt-4 max-w-xl mx-auto flex items-center gap-2 p-1.5 rounded-2xl bg-white dark:bg-growNavy-900 border border-slate-200 dark:border-slate-800 shadow-sm focus-within:border-growBlue-500 transition"
            >
              <Search className="w-4 h-4 text-slate-400 ml-3 flex-shrink-0" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search courses, digital products, blogs, or tools..."
                className="flex-1 bg-transparent outline-none text-sm text-slate-900 dark:text-white placeholder-slate-400 px-2 py-2"
              />
              <Button type="submit" variant="primary" size="sm">
                Search
              </Button>
            </form>
          </div>

          {/* Trust Metrics Bar */}
          <div className="mt-8 pt-6 grid grid-cols-3 gap-4 text-center max-w-3xl mx-auto border-t border-slate-200 dark:border-slate-800/80">
            <div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">100%</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Project-Based</div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-extrabold text-growBlue-500 dark:text-growBlue-400">HD+</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Stream Quality</div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-extrabold text-growGreen-500 dark:text-growGreen-400">Lifetime</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Course Access</div>
            </div>
          </div>
        </section>
      )}

      {/* ── ACTUAL FALLBACK CONTENT (no slides available) ── */}
      {!loadingSlides && slides.length === 0 && (
        /* Fallback Hero Section (clean original 2-column layout when no slides or API offline) */
        <section className="relative pt-12 sm:pt-20 pb-16 overflow-hidden">
          {/* Ambient Glow Effects */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-growBlue-600/20 via-growGreen-500/15 to-transparent blur-[120px] pointer-events-none rounded-full" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
              {/* Left Column: Headlines & CTA */}
              <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-growNavy-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-growGreen-500 animate-pulse" />
                  <span className="text-slate-900 dark:text-white">Learn • Build • Grow</span>
                  <span className="text-slate-400">|</span>
                  <span className="text-growBlue-500 dark:text-growBlue-400">Next-Gen LMS</span>
                </div>

                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-[1.12]">
                  Master In-Demand <br className="hidden sm:inline" />
                  <span className="text-transparent bg-clip-text bg-brand-gradient">
                    Technical Skills
                  </span>{' '}
                  Through Action.
                </h1>

                <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                  Step beyond passive tutorials. Growfinty provides high-impact online courses designed by industry engineers to take you from foundational concepts to building real-world software.
                </p>

                {/* Action Buttons */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                  <Link to="/courses" className="w-full sm:w-auto">
                    <Button variant="primary" size="lg" icon={Compass} className="w-full sm:w-auto shadow-xl shadow-growBlue-600/25">
                      Explore All Courses
                    </Button>
                  </Link>
                  <Link to="/register" className="w-full sm:w-auto">
                    <Button variant="secondary" size="lg" icon={ArrowRight} className="w-full sm:w-auto">
                      Get Started Free
                    </Button>
                  </Link>
                </div>

                {/* Trust Metrics */}
                <div className="pt-8 border-t border-slate-200 dark:border-slate-800/80 grid grid-cols-3 gap-4 text-center lg:text-left">
                  <div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">100%</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Project-Based</div>
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-growBlue-500 dark:text-growBlue-400">HD+</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Stream Quality</div>
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-growGreen-500 dark:text-growGreen-400">Lifetime</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Course Access</div>
                  </div>
                </div>
              </div>

              {/* Right Column: Hero Visual Card (Dynamic from real course data) */}
              <div className="lg:col-span-5 relative">
                <div className="relative mx-auto max-w-md lg:max-w-none">
                  <div className="relative rounded-3xl bg-white dark:bg-growNavy-900/90 border border-slate-200 dark:border-slate-700/80 p-6 shadow-2xl backdrop-blur-xl">
                    {courses.length > 0 ? (
                      <>
                        {/* Card Header */}
                        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                          <div className="flex items-center gap-3">
                            <img 
                              src="/logo.png" 
                              alt="Growfinty Logo" 
                              className="w-10 h-10 object-contain rounded-full ring-2 ring-growBlue-500/30"
                            />
                            <div>
                              <div className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">{courses[0].title}</div>
                              <div className="text-xs text-growGreen-500 dark:text-growGreen-400 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-growGreen-400" />
                                {courses[0].category || 'Featured Curriculum'}
                              </div>
                            </div>
                          </div>
                          <Badge variant="success" size="xs">
                            Active Course
                          </Badge>
                        </div>

                        {/* Course Visual Card */}
                        <Link 
                          to={`/courses/${courses[0].slug}`}
                          className="mt-5 rounded-2xl aspect-video bg-gradient-to-tr from-slate-900 to-growNavy-950 dark:from-growNavy-950 dark:to-growBlue-950 border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden group block"
                        >
                          {courses[0].thumbnail && (
                            <img 
                              src={courses[0].thumbnail} 
                              alt={courses[0].title} 
                              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          )}
                          <div className="absolute inset-0 bg-growNavy-950/60 backdrop-blur-[2px]" />
                          <div className="relative z-10 w-14 h-14 rounded-full bg-growBlue-500/30 border border-growBlue-400/50 flex items-center justify-center text-growBlue-200 shadow-xl group-hover:scale-110 transition-transform">
                            <Play className="w-6 h-6 ml-0.5 fill-current" />
                          </div>
                          <span className="relative z-10 text-xs font-semibold text-white mt-3 line-clamp-1 px-4">
                            {courses[0].title}
                          </span>
                          <span className="relative z-10 text-[11px] text-slate-300 mt-1">
                            HD Video Curriculum • Lifetime Access
                          </span>
                        </Link>

                        {/* Real Pricing & Action Details */}
                        <div className="mt-5 p-4 rounded-xl bg-slate-50 dark:bg-growNavy-950/80 border border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
                          <div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">One-Time Enrollment</div>
                            <div className="flex items-baseline gap-2">
                              <span className="text-lg font-black text-slate-900 dark:text-white">
                                ₹{courses[0].discountedPrice || courses[0].price}
                              </span>
                              {courses[0].discountedPrice && courses[0].price > courses[0].discountedPrice && (
                                <span className="text-xs text-slate-400 dark:text-slate-500 line-through">
                                  ₹{courses[0].price}
                                </span>
                              )}
                            </div>
                          </div>
                          <Link to={`/courses/${courses[0].slug}`}>
                            <Button variant="primary" size="sm" icon={ArrowRight}>
                              View Syllabus
                            </Button>
                          </Link>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                          <img 
                            src="/logo.png" 
                            alt="Growfinty Logo" 
                            className="w-10 h-10 object-contain rounded-full ring-2 ring-growBlue-500/30"
                          />
                          <div>
                            <div className="text-sm font-bold text-slate-900 dark:text-white">Growfinty Learning Room</div>
                            <div className="text-xs text-growBlue-500 dark:text-growBlue-400">Project-Based Engineering Platform</div>
                          </div>
                        </div>
                        <div className="mt-5 rounded-2xl aspect-video bg-gradient-to-tr from-slate-900 to-growNavy-950 dark:from-growNavy-950 dark:to-growBlue-950 border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center p-6 text-center">
                          <Compass className="w-10 h-10 text-growBlue-400 mb-2" />
                          <span className="text-xs font-semibold text-white">
                            Professional Technical Curriculums
                          </span>
                          <span className="text-[11px] text-slate-400 mt-1">
                            Learn through action with real-world software projects
                          </span>
                        </div>
                        <div className="mt-5 p-4 rounded-xl bg-slate-50 dark:bg-growNavy-950/80 border border-slate-200 dark:border-slate-800/80 text-center">
                          <Link to="/courses">
                            <Button variant="outline" size="sm" className="w-full justify-center" icon={Compass}>
                              Explore Available Courses
                            </Button>
                          </Link>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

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
          <div className="py-16 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-growBlue-400" />
            <span className="text-xs text-slate-400">Loading curriculum courses...</span>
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
