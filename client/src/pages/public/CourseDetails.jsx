import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { courseApi } from '../../services/courseApi';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { 
  Clock, 
  BookOpen, 
  PlayCircle, 
  CheckCircle2, 
  ChevronDown, 
  ShieldCheck, 
  Award, 
  ArrowLeft, 
  Share2, 
  Lock, 
  X,
  CreditCard,
  Sparkles
} from 'lucide-react';

export const CourseDetails = () => {
  const { slug } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedModules, setExpandedModules] = useState({ 0: true });
  const [previewVideo, setPreviewVideo] = useState(null); // Lesson object for preview modal

  useEffect(() => {
    const fetchCourse = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await courseApi.getCourseBySlug(slug);
        if (data.success && data.course) {
          setCourse(data.course);
        } else {
          setError('Course not found.');
        }
      } catch (err) {
        setError(err.response?.data?.error?.message || 'Failed to load course details.');
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [slug]);

  const toggleModule = (index) => {
    setExpandedModules((prev) => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-growBlue-500 border-t-transparent animate-spin" />
        <span className="text-xs text-slate-400">Loading course curriculum...</span>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-black text-white">Course Not Found</h2>
        <p className="text-sm text-slate-400">{error || "The requested course could not be located."}</p>
        <Link to="/courses">
          <Button variant="primary" size="md" icon={ArrowLeft}>
            Back to All Courses
          </Button>
        </Link>
      </div>
    );
  }

  const hasDiscount = course.discountedPrice && course.discountedPrice < course.price;
  const discountPercent = hasDiscount ? Math.round(((course.price - course.discountedPrice) / course.price) * 100) : 0;
  const totalLessons = (course.modules || []).reduce((acc, m) => acc + (m.lessons?.length || 0), 0);

  return (
    <div className="py-10 space-y-12">
      {/* Top Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/courses" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition">
          <ArrowLeft className="w-4 h-4" />
          <span>All Courses</span>
          <span>/</span>
          <span className="text-growBlue-400">{course.category}</span>
        </Link>
      </div>

      {/* Main Course Hero & Pricing Container */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Course Headline, Description, Outcomes */}
          <div className="lg:col-span-8 space-y-6">
            <div className="space-y-3">
              <Badge variant="primary">{course.category}</Badge>
              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                {course.title}
              </h1>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                {course.description}
              </p>
            </div>

            {/* Quick Meta Stats */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-2 border-t border-slate-800">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-growBlue-400" />
                {course.duration || 'Self-Paced'}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-growGreen-400" />
                {course.modules?.length || 0} Modules ({totalLessons} Lessons)
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-growAmber-400" />
                Verified Certificate Included
              </span>
            </div>

            {/* What you will learn */}
            <Card className="p-6 border border-slate-800 bg-growNavy-900/60">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-growAmber-400" />
                What You Will Master in this Course
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-growGreen-400 flex-shrink-0 mt-0.5" />
                  <span>Build complete end-to-end full-stack applications with scalable patterns.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-growGreen-400 flex-shrink-0 mt-0.5" />
                  <span>Master relational data modeling, schema migrations, and secure queries.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-growGreen-400 flex-shrink-0 mt-0.5" />
                  <span>Implement stateful session security with bcrypt and HttpOnly JWTs.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-growGreen-400 flex-shrink-0 mt-0.5" />
                  <span>Deploy production client-server infrastructure with CI/CD and custom domains.</span>
                </div>
              </div>
            </Card>

            {/* Course Syllabus / Curriculum Accordion */}
            <div className="space-y-4 pt-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">Course Curriculum & Syllabus</h3>
                <span className="text-xs text-slate-400 font-medium">
                  {course.modules?.length || 0} modules • {totalLessons} lessons
                </span>
              </div>

              <div className="space-y-3">
                {(course.modules || []).map((module, mIdx) => {
                  const isOpen = expandedModules[mIdx];
                  return (
                    <div 
                      key={module.id || mIdx}
                      className="rounded-2xl bg-growNavy-900/90 border border-slate-800 overflow-hidden transition-all duration-200"
                    >
                      <button
                        onClick={() => toggleModule(mIdx)}
                        className="w-full p-4 sm:p-5 flex items-center justify-between text-left focus:outline-none hover:bg-slate-800/40"
                      >
                        <div className="space-y-1 pr-4">
                          <span className="text-xs font-mono font-bold text-growBlue-400">
                            Module {mIdx + 1}
                          </span>
                          <h4 className="font-bold text-sm sm:text-base text-white">
                            {module.title}
                          </h4>
                          {module.description && (
                            <p className="text-xs text-slate-400 line-clamp-1">
                              {module.description}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-slate-400 hidden sm:inline">
                            {module.lessons?.length || 0} lessons
                          </span>
                          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-growBlue-400' : ''}`} />
                        </div>
                      </button>

                      {isOpen && (
                        <div className="px-4 pb-4 pt-1 border-t border-slate-800/60 divide-y divide-slate-800/40">
                          {(module.lessons || []).map((lesson, lIdx) => (
                            <div 
                              key={lesson.id || lIdx}
                              className="py-3 flex items-center justify-between text-xs text-slate-300"
                            >
                              <div className="flex items-center gap-3">
                                {lesson.isPreview ? (
                                  <PlayCircle className="w-4 h-4 text-growGreen-400 flex-shrink-0" />
                                ) : (
                                  <Lock className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                                )}
                                <div>
                                  <span className="font-medium text-slate-200">
                                    {lIdx + 1}. {lesson.title}
                                  </span>
                                  {lesson.duration && (
                                    <span className="text-[11px] text-slate-500 ml-2">
                                      ({Math.round(lesson.duration / 60)} mins)
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div>
                                {lesson.isPreview ? (
                                  <button
                                    onClick={() => setPreviewVideo(lesson)}
                                    className="px-2.5 py-1 rounded-lg bg-growGreen-500/10 text-growGreen-400 border border-growGreen-500/30 text-[11px] font-bold hover:bg-growGreen-500/20 transition flex items-center gap-1.5"
                                  >
                                    <PlayCircle className="w-3 h-3" />
                                    <span>Free Preview</span>
                                  </button>
                                ) : (
                                  <span className="text-[10px] uppercase font-bold text-slate-600 tracking-wider">
                                    Enrolled Only
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Purchase Card */}
          <div className="lg:col-span-4 sticky top-28">
            <Card className="p-6 border border-slate-700/80 bg-growNavy-900 shadow-2xl space-y-6">
              {/* Thumbnail Display */}
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-growNavy-950 relative">
                {course.thumbnail ? (
                  <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-growNavy-950 text-slate-600">
                    <PlayCircle className="w-12 h-12" />
                  </div>
                )}
                {hasDiscount && (
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-growAmber-500 text-slate-950 text-xs font-black">
                    {discountPercent}% OFF
                  </div>
                )}
              </div>

              {/* Price Details */}
              <div className="space-y-1">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-black text-white">
                    ₹{hasDiscount ? course.discountedPrice.toLocaleString('en-IN') : course.price.toLocaleString('en-IN')}
                  </span>
                  {hasDiscount && (
                    <span className="text-sm text-slate-500 line-through">
                      ₹{course.price.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
                <p className="text-xs text-growGreen-400 font-semibold">
                  One-time payment • Lifetime access to all modules
                </p>
              </div>

              {/* Buy Now CTA (Prepares for Phase 8 Razorpay) */}
              <div className="space-y-2">
                <Button 
                  variant="primary" 
                  size="lg" 
                  className="w-full justify-center shadow-xl shadow-growBlue-600/30"
                  icon={CreditCard}
                  onClick={() => alert(`Enrolling in "${course.title}". Razorpay payment integration activates in Phase 8!`)}
                >
                  Buy Now & Start Learning
                </Button>
                <p className="text-[11px] text-center text-slate-400 flex items-center justify-center gap-1.5 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
                  Secured by Razorpay • Instant Course Access
                </p>
              </div>

              {/* Highlights Checklist */}
              <div className="pt-4 border-t border-slate-800 space-y-2.5 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-growGreen-400 flex-shrink-0" />
                  <span>Full lifetime access to all lessons & code</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-growGreen-400 flex-shrink-0" />
                  <span>Accessible on mobile, desktop, and tablet</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-growGreen-400 flex-shrink-0" />
                  <span>Official Certificate of Completion</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Free Preview Video Modal */}
      {previewVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-growNavy-900 border border-slate-700 max-w-2xl w-full rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-4 sm:p-5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Badge variant="success" size="xs">Free Preview</Badge>
                <h4 className="font-bold text-sm text-white truncate max-w-md">
                  {previewVideo.title}
                </h4>
              </div>
              <button 
                onClick={() => setPreviewVideo(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Player Mock */}
            <div className="aspect-video bg-black flex flex-col items-center justify-center p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-growBlue-500/20 border border-growBlue-400/50 flex items-center justify-center text-growBlue-300 mb-3 shadow-lg">
                <PlayCircle className="w-8 h-8" />
              </div>
              <span className="text-sm font-semibold text-white">
                Streaming Preview: {previewVideo.title}
              </span>
              <span className="text-xs text-slate-400 mt-1">
                Video Provider: {previewVideo.videoProvider || 'Bunny Stream'} • Token Verified
              </span>
            </div>

            <div className="p-4 bg-growNavy-950/60 flex items-center justify-between text-xs">
              <span className="text-slate-400">
                Enjoyed the preview? Enroll in the full course for complete project modules.
              </span>
              <Button variant="secondary" size="sm" onClick={() => setPreviewVideo(null)}>
                Close Preview
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
