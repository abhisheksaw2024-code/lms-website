import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { courseApi } from '../../services/courseApi';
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
  Terminal, 
  Code2, 
  Rocket, 
  Users,
  Compass,
  Loader2,
  FolderOpen
} from 'lucide-react';

export const Home = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loadingCourses, setLoadingCourses] = useState(true);

  // FAQ state
  const [openFaq, setOpenFaq] = useState(0);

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

  return (
    <div className="space-y-24 sm:space-y-32">
      {/* 1. HERO SECTION */}
      <section className="relative pt-12 sm:pt-20 pb-16 overflow-hidden">
        {/* Ambient Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-growBlue-600/20 via-growGreen-500/15 to-transparent blur-[120px] pointer-events-none rounded-full" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Column: Headlines & CTA */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-growNavy-900 border border-slate-800 text-xs font-semibold text-slate-300 shadow-md">
                <span className="w-2 h-2 rounded-full bg-growGreen-400 animate-pulse" />
                <span className="text-white">Learn • Build • Grow</span>
                <span className="text-slate-600">|</span>
                <span className="text-growBlue-400">Next-Gen LMS</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.12]">
                Master In-Demand <br className="hidden sm:inline" />
                <span className="text-transparent bg-clip-text bg-brand-gradient">
                  Technical Skills
                </span>{' '}
                Through Action.
              </h1>

              <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed">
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
              <div className="pt-8 border-t border-slate-800/80 grid grid-cols-3 gap-4 text-center lg:text-left">
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-white">100%</div>
                  <div className="text-xs text-slate-400 mt-0.5">Project-Based</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-growBlue-400">HD+</div>
                  <div className="text-xs text-slate-400 mt-0.5">Stream Quality</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-growGreen-400">Lifetime</div>
                  <div className="text-xs text-slate-400 mt-0.5">Course Access</div>
                </div>
              </div>
            </div>

            {/* Right Column: Hero Visual Card (Dynamic from real course data) */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="relative rounded-3xl bg-growNavy-900/90 border border-slate-700/80 p-6 shadow-2xl backdrop-blur-xl">
                  {courses.length > 0 ? (
                    <>
                      {/* Card Header */}
                      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                        <div className="flex items-center gap-3">
                          <img 
                            src="/logo.png" 
                            alt="Growfinty Logo" 
                            className="w-10 h-10 object-contain rounded-full ring-2 ring-growBlue-500/30"
                          />
                          <div>
                            <div className="text-sm font-bold text-white line-clamp-1">{courses[0].title}</div>
                            <div className="text-xs text-growGreen-400 flex items-center gap-1">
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
                        className="mt-5 rounded-2xl aspect-video bg-gradient-to-tr from-growNavy-950 to-growBlue-950 border border-slate-800 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden group block"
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
                      <div className="mt-5 p-4 rounded-xl bg-growNavy-950/80 border border-slate-800/80 flex items-center justify-between">
                        <div>
                          <div className="text-xs text-slate-400">One-Time Enrollment</div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-lg font-black text-white">
                              ₹{courses[0].discountedPrice || courses[0].price}
                            </span>
                            {courses[0].discountedPrice && courses[0].price > courses[0].discountedPrice && (
                              <span className="text-xs text-slate-500 line-through">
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
                      <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
                        <img 
                          src="/logo.png" 
                          alt="Growfinty Logo" 
                          className="w-10 h-10 object-contain rounded-full ring-2 ring-growBlue-500/30"
                        />
                        <div>
                          <div className="text-sm font-bold text-white">Growfinty Learning Room</div>
                          <div className="text-xs text-growBlue-400">Project-Based Engineering Platform</div>
                        </div>
                      </div>
                      <div className="mt-5 rounded-2xl aspect-video bg-gradient-to-tr from-growNavy-950 to-growBlue-950 border border-slate-800 flex flex-col items-center justify-center p-6 text-center">
                        <Compass className="w-10 h-10 text-growBlue-400 mb-2" />
                        <span className="text-xs font-semibold text-white">
                          Professional Technical Curriculums
                        </span>
                        <span className="text-[11px] text-slate-400 mt-1">
                          Learn through action with real-world software projects
                        </span>
                      </div>
                      <div className="mt-5 p-4 rounded-xl bg-growNavy-950/80 border border-slate-800/80 text-center">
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
          {/* Pillar 1: Learn */}
          <Card className="border-t-4 border-t-growBlue-500 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-growBlue-500/10 border border-growBlue-500/30 flex items-center justify-center text-growBlue-400">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">1. Learn</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Crystal-clear, bite-sized lessons that strip away unnecessary fluff. Master fundamental principles, software design patterns, and clean syntax.
            </p>
            <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-800">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growBlue-400" />
                Structured syllabus modules
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growBlue-400" />
                High-definition adaptive video
              </li>
            </ul>
          </Card>

          {/* Pillar 2: Build */}
          <Card className="border-t-4 border-t-growAmber-500 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-growAmber-500/10 border border-growAmber-500/30 flex items-center justify-center text-growAmber-400">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">2. Build</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Don't just watch videos — write code. Build production-grade capstone projects, full-stack web platforms, and automated software workflows.
            </p>
            <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-800">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growAmber-400" />
                GitHub-ready portfolio pieces
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growAmber-400" />
                Real-world deployment setups
              </li>
            </ul>
          </Card>

          {/* Pillar 3: Grow */}
          <Card className="border-t-4 border-t-growGreen-500 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-growGreen-500/10 border border-growGreen-500/30 flex items-center justify-center text-growGreen-400">
              <Rocket className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">3. Grow</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Build real-world portfolio projects, unlock lifetime curriculum updates, and develop the competence required to excel in real developer roles.
            </p>
            <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-800">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growGreen-400" />
                Portfolio-ready capstone projects
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-growGreen-400" />
                Continuous resource library access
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

      {/* 5. WHY CHOOSE GROWFINTY */}
      <section id="why-us" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-b from-growNavy-900 to-growNavy-950 border border-slate-800 p-8 sm:p-14 relative overflow-hidden">
          <div className="max-w-3xl space-y-4 mb-12">
            <Badge variant="brand">Engineered For Quality</Badge>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Why Choose Growfinty For Your Learning?
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              We focus on substance over hype. Our platform is built specifically for students and engineers who want practical competence.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2 p-5 rounded-2xl bg-growNavy-950/60 border border-slate-800/80">
              <Clock className="w-6 h-6 text-growBlue-400" />
              <h4 className="font-bold text-white text-base">Self-Paced Flexibility</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Learn whenever your schedule allows. Pause, replay, and resume lessons seamlessly across devices.
              </p>
            </div>

            <div className="space-y-2 p-5 rounded-2xl bg-growNavy-950/60 border border-slate-800/80">
              <Terminal className="w-6 h-6 text-growGreen-400" />
              <h4 className="font-bold text-white text-base">Production Curriculum</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Courses cover actual tools used by software companies: Git, Prisma, Docker, React, and PostgreSQL.
              </p>
            </div>

            <div className="space-y-2 p-5 rounded-2xl bg-growNavy-950/60 border border-slate-800/80">
              <Sparkles className="w-6 h-6 text-growAmber-400" />
              <h4 className="font-bold text-white text-base">Lifetime Curriculum Updates</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Gain ongoing access to updated project repositories, lesson enhancements, and new material as technologies evolve.
              </p>
            </div>

            <div className="space-y-2 p-5 rounded-2xl bg-growNavy-950/60 border border-slate-800/80">
              <ShieldCheck className="w-6 h-6 text-sky-400" />
              <h4 className="font-bold text-white text-base">Secure Razorpay Checkout</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Seamless, instant automated enrollment with official receipt and zero hidden fees.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FREQUENTLY ASKED QUESTIONS */}
      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-12">
          <Badge variant="primary">Got Questions?</Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-slate-400 text-sm">
            Everything you need to know about our courses, access, and certifications.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div 
                key={idx}
                className="rounded-2xl bg-growNavy-900/80 border border-slate-800 overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-6 py-4.5 flex items-center justify-between text-left focus:outline-none"
                >
                  <span className="font-bold text-sm sm:text-base text-white">
                    {faq.question}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-growBlue-400' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/50">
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

