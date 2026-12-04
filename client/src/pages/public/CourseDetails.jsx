import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { courseApi } from '../../services/courseApi';
import { createOrder, verifyPayment } from '../../services/paymentApi';
import { platformApi } from '../../services/platformApi';
import { SecureVideoPlayer } from '../../components/player/SecureVideoPlayer';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  Clock,
  BookOpen,
  PlayCircle,
  CheckCircle2,
  ChevronDown,
  ShieldCheck,
  Award,
  ArrowLeft,
  Lock,
  X,
  CreditCard,
  Sparkles,
  GraduationCap,
  AlertCircle,
  Loader2,
  Heart
} from 'lucide-react';

// ─── Razorpay Script Loader ───────────────────────────────────────────────────
// Loads the Razorpay checkout SDK script once and caches it in the DOM.
// We do NOT bundle Razorpay; we load it on-demand so it's always the latest version.
const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (document.getElementById('razorpay-checkout-js')) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.id = 'razorpay-checkout-js';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

// ─── Main Component ───────────────────────────────────────────────────────────
export const CourseDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isEmailVerified } = useAuth();
  const toast = useToast();

  // Course data
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [wishlistItemId, setWishlistItemId] = useState(null);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  // UI state
  const [expandedModules, setExpandedModules] = useState({ 0: true });
  const [previewLesson, setPreviewLesson] = useState(null);
  const [isFooterVisible, setIsFooterVisible] = useState(false);

  // Payment state
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // ── Fetch course on mount ──────────────────────────────────────────────────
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

  // ── Check if course is already wishlisted ──────────────────────────────────
  useEffect(() => {
    if (!isAuthenticated || !course?.id) {
      setWishlistItemId(null);
      return;
    }
    let mounted = true;
    platformApi.getWishlist()
      .then((data) => {
        if (!mounted || !data?.success) return;
        const match = (data.items || []).find(
          (w) => w.itemType === 'COURSE' && w.itemId === course.id
        );
        setWishlistItemId(match ? match.id : null);
      })
      .catch(() => {});
    return () => { mounted = false; };
  }, [isAuthenticated, course?.id]);

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/courses/${slug}` } });
      return;
    }
    if (!course) return;
    setWishlistLoading(true);
    try {
      if (wishlistItemId) {
        await platformApi.removeFromWishlist(wishlistItemId);
        setWishlistItemId(null);
        toast.success('Removed from your Wishlist');
      } else {
        const res = await platformApi.addToWishlist({
          itemType: 'COURSE',
          itemId: course.id,
          title: course.title,
          slug: course.slug,
          thumbnail: course.thumbnail || null,
        });
        setWishlistItemId(res?.item?.id || 'saved');
        toast.success('Saved to your Wishlist!');
      }
    } catch {
      toast.error('Could not update wishlist.');
    } finally {
      setWishlistLoading(false);
    }
  };

  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!footer) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      setIsFooterVisible(entry.isIntersecting);
    });
    observer.observe(footer);

    return () => observer.disconnect();
  }, []);

  const toggleModule = (index) => {
    setExpandedModules((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  // ── Razorpay Checkout Handler ──────────────────────────────────────────────
  /**
   * This function implements the full 3-step Razorpay payment flow:
   *
   * Step 1 → createOrder: Our backend creates a Razorpay order and returns
   *           an orderId, amount, currency, and keyId.
   *
   * Step 2 → Razorpay Modal: We open the official Razorpay checkout popup with
   *           the order details. The student completes the payment inside the popup.
   *
   * Step 3 → verifyPayment: Once Razorpay confirms the payment, it gives us
   *           razorpayOrderId, razorpayPaymentId, razorpaySignature. We send these
   *           to our backend which verifies the HMAC-SHA256 signature and creates
   *           the Purchase record. Only then is the student enrolled.
   */
  const handleBuyNow = useCallback(async () => {
    // Guard: Must be logged in
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/courses/${slug}` } });
      return;
    }

    setPaymentError('');
    setPaymentLoading(true);

    try {
      // ── Step 1: Load Razorpay SDK ────────────────────────────────────────
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        throw new Error('Could not load the Razorpay payment SDK. Please check your internet connection.');
      }

      // ── Step 2: Create order on our backend ──────────────────────────────
      // Backend fetches the verified price from DB (never trust the frontend for price!)
      const orderResponse = await createOrder(course.id);
      const orderData = orderResponse.order || orderResponse;
      const keyId = orderData.keyId || orderResponse.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID;
      const orderId = orderData.orderId || orderResponse.orderId;
      const amount = orderData.amount || orderResponse.amount;
      const currency = orderData.currency || orderResponse.currency || 'INR';

      if (!keyId) {
        throw new Error('Payment gateway configuration error: Razorpay Key ID was not provided. Please ensure RAZORPAY_KEY_ID is configured.');
      }
      if (!orderId) {
        throw new Error('Payment gateway error: Razorpay Order ID was not received from the server.');
      }

      // ── Step 3: Open Razorpay Checkout Modal ─────────────────────────────
      await new Promise((resolve, reject) => {
        const options = {
          key: keyId,                        // Razorpay Test/Live Key ID (from backend)
          amount: amount,                    // Amount in paise (e.g. 99900 = ₹999)
          currency: currency,
          name: 'Growfinty',
          description: `Enroll: ${course.title}`,
          image: '/logo.png',
          order_id: orderId,

          // ── Payment Handler (called on success) ────────────────────────
          handler: async (razorpayResponse) => {
            try {
              // Step 4: Verify payment signature on our backend
              // razorpayResponse contains: razorpay_order_id, razorpay_payment_id, razorpay_signature
              await verifyPayment({
                courseId: course.id,
                razorpayOrderId:   razorpayResponse.razorpay_order_id,
                razorpayPaymentId: razorpayResponse.razorpay_payment_id,
                razorpaySignature: razorpayResponse.razorpay_signature,
              });

              // 🎉 Payment verified — student is now enrolled!
              setPaymentSuccess(true);
              resolve();
            } catch (verifyErr) {
              reject(new Error(
                verifyErr.response?.data?.error?.message ||
                'Payment received but verification failed. Please contact support.'
              ));
            }
          },

          // ── Pre-filled Checkout Details ───────────────────────────────
          prefill: {
            name:  user?.name  || '',
            email: user?.email || '',
          },

          // ── Styling ───────────────────────────────────────────────────
          theme: { color: '#0ea5e9' },   // growBlue-500

          // ── Cancelled / Dismissed ─────────────────────────────────────
          modal: {
            ondismiss: () => {
              reject(new Error('DISMISSED'));
            },
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', (response) => {
          reject(new Error(response.error?.description || 'Payment failed. Please try again.'));
        });
        rzp.open();
      });

    } catch (err) {
      if (err.response?.data?.error?.code === 'EMAIL_NOT_VERIFIED') {
        navigate('/verify-email', { state: { from: `/courses/${slug}` } });
        return;
      }
      // Don't show an error when user simply closes the popup
      if (err.message !== 'DISMISSED') {
        setPaymentError(
          err.response?.data?.error?.message ||
          err.message ||
          'Something went wrong. Please try again.'
        );
      }
    } finally {
      setPaymentLoading(false);
    }
  }, [course, isAuthenticated, navigate, slug, user]);

  // ── Loading / Error states ─────────────────────────────────────────────────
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
        <p className="text-sm text-slate-400">{error || 'The requested course could not be located.'}</p>
        <Link to="/courses">
          <Button variant="primary" size="md" icon={ArrowLeft}>Back to All Courses</Button>
        </Link>
      </div>
    );
  }

  // ── Derived values ─────────────────────────────────────────────────────────
  const hasDiscount     = course.discountedPrice && course.discountedPrice < course.price;
  const discountPercent = hasDiscount ? Math.round(((course.price - course.discountedPrice) / course.price) * 100) : 0;
  const totalLessons    = (course.modules || []).reduce((acc, m) => acc + (m.lessons?.length || 0), 0);
  const displayPrice    = hasDiscount ? course.discountedPrice : course.price;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="py-8 sm:py-10 space-y-10 sm:space-y-12 pb-24 lg:pb-0">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/courses" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition">
          <ArrowLeft className="w-4 h-4" />
          <span>All Courses</span>
          <span>/</span>
          <span className="text-growBlue-400">{course.category}</span>
        </Link>
      </div>

      {/* Main Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

          {/* ── Left Column ── */}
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

            {/* Meta Stats */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-2 border-t border-slate-800">
              <span className="flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-growPurple-400" />
                Instructor: <strong className="text-slate-200">{course.instructor || 'Growfinty Team'}</strong>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-growBlue-400" />
                {course.level || 'Beginner'}
              </span>
              <span>•</span>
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
                <Sparkles className="w-4 h-4 text-growAmber-400" />
                Lifetime Access & Updates
              </span>
            </div>

            {/* Learning Outcomes */}
            <Card className="p-6 border border-slate-800 bg-growNavy-900/60">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-growAmber-400" />
                What You Will Master in this Course
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300">
                {(course.whatYouLearn && course.whatYouLearn.length > 0 ? course.whatYouLearn : [
                  'Build complete end-to-end practical projects with real-world workflows.',
                  'Master core concepts step-by-step from fundamentals to advanced usage.',
                  'Apply industry best practices, templates, and troubleshooting techniques.',
                  'Get lifetime access to curriculum updates and downloadable resources.',
                ]).map((outcome, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-growGreen-400 flex-shrink-0 mt-0.5" />
                    <span>{outcome}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Requirements */}
            {course.requirements && course.requirements.length > 0 && (
              <Card className="p-6 border border-slate-800 bg-growNavy-900/40">
                <h3 className="text-base font-bold text-white mb-3">Requirements</h3>
                <ul className="space-y-2 text-xs text-slate-300 list-disc pl-5">
                  {course.requirements.map((reqItem, idx) => (
                    <li key={idx}>{reqItem}</li>
                  ))}
                </ul>
              </Card>
            )}

            {/* Curriculum Accordion */}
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
                      className="rounded-2xl bg-growNavy-900/90 border border-slate-800 overflow-hidden"
                    >
                      <button
                        onClick={() => toggleModule(mIdx)}
                        className="w-full p-4 sm:p-5 flex items-center justify-between text-left focus:outline-none hover:bg-slate-800/40"
                      >
                        <div className="space-y-1 pr-4">
                          <span className="text-xs font-mono font-bold text-growBlue-400">Module {mIdx + 1}</span>
                          <h4 className="font-bold text-sm sm:text-base text-white">{module.title}</h4>
                          {module.description && (
                            <p className="text-xs text-slate-400 line-clamp-1">{module.description}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-slate-400 hidden sm:inline">
                            {module.lessons?.length || 0} lessons
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-growBlue-400' : ''}`}
                          />
                        </div>
                      </button>

                      {isOpen && (
                        <div className="px-4 pb-4 pt-1 border-t border-slate-800/60 divide-y divide-slate-800/40">
                          {(module.lessons || []).map((lesson, lIdx) => (
                            <div key={lesson.id || lIdx} className="py-3 flex items-center justify-between text-xs text-slate-300">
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
                                    onClick={() => setPreviewLesson(lesson)}
                                    className="px-2.5 py-1 rounded-lg bg-growGreen-500/10 text-growGreen-400 border border-growGreen-500/30 text-[11px] font-bold hover:bg-growGreen-500/20 transition flex items-center gap-1.5"
                                  >
                                    <PlayCircle className="w-3 h-3" />
                                    <span>Watch Preview</span>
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

          {/* ── Right Column: Sticky Purchase Card ── */}
          <div className="lg:col-span-4 sticky top-28">
            <Card className="p-6 border border-slate-700/80 bg-growNavy-900 shadow-2xl space-y-6">
              {/* Thumbnail */}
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

              {/* Price */}
              <div className="space-y-1">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-black text-white">
                    ₹{displayPrice.toLocaleString('en-IN')}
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

              {/* ── Payment Success State ── */}
              {paymentSuccess ? (
                <div className="space-y-3">
                  <div className="rounded-xl bg-growGreen-500/10 border border-growGreen-500/30 p-4 text-center space-y-2">
                    <CheckCircle2 className="w-8 h-8 text-growGreen-400 mx-auto" />
                    <p className="text-sm font-bold text-growGreen-400">Payment Successful! 🎉</p>
                    <p className="text-xs text-slate-400">You are now enrolled in this course.</p>
                  </div>
                  <Button
                    variant="secondary"
                    size="lg"
                    className="w-full justify-center"
                    icon={GraduationCap}
                    onClick={() => navigate('/dashboard')}
                  >
                    Go to My Dashboard
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Payment Error */}
                  {paymentError && (
                    <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-3 flex items-start gap-2 text-xs text-red-400">
                      <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span>{paymentError}</span>
                    </div>
                  )}

                  {/* Buy Now Button */}
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full justify-center shadow-xl shadow-growBlue-600/30"
                    icon={paymentLoading ? Loader2 : CreditCard}
                    onClick={handleBuyNow}
                    disabled={paymentLoading}
                  >
                    {paymentLoading ? 'Processing...' : 'Buy Now & Start Learning'}
                  </Button>

                  {/* Not logged in or unverified hint */}
                  {!isAuthenticated ? (
                    <p className="text-[11px] text-center text-slate-500">
                      You will be asked to log in before checkout.
                    </p>
                  ) : !isEmailVerified && user?.role !== 'ADMIN' ? (
                    <p className="text-[11px] text-center text-growAmber-400">
                      Email verification required before purchasing.
                    </p>
                  ) : null}

                  <p className="text-[11px] text-center text-slate-400 flex items-center justify-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
                    Secured by Razorpay • Instant Course Access
                  </p>
                </div>
              )}

              <Button
                variant="outline"
                size="sm"
                className={`w-full justify-center ${wishlistItemId ? 'border-growRose-500/60 text-growRose-500' : ''}`}
                icon={Heart}
                onClick={handleToggleWishlist}
                disabled={wishlistLoading}
              >
                {wishlistItemId ? 'Saved in Wishlist (Remove)' : 'Save to Wishlist'}
              </Button>

              {/* Highlights Checklist */}
              <div className="pt-4 border-t border-slate-800 space-y-2.5 text-xs text-slate-300">
                {[
                  'Full lifetime access to all lessons & code',
                  'Accessible on mobile, desktop, and tablet',
                  'Practical, portfolio-ready project code',
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-growGreen-400 flex-shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* ── Sticky Mobile Bottom Checkout Bar ── */}
      <aside aria-label="Mobile purchase bar" className={`lg:hidden fixed bottom-0 left-0 right-0 z-30 p-3 sm:p-4 bg-growNavy-950/95 border-t border-slate-800 backdrop-blur-xl shadow-2xl ${isFooterVisible ? 'hidden' : ''}`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-2">
              <span className="text-xl sm:text-2xl font-black text-white">
                ₹{displayPrice.toLocaleString('en-IN')}
              </span>
              {hasDiscount && (
                <span className="text-xs text-slate-500 line-through">
                  ₹{course.price.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            <span className="text-[10px] text-growGreen-400 font-semibold truncate">
              {hasDiscount ? `${discountPercent}% OFF • Lifetime access` : 'Lifetime access'}
            </span>
          </div>

          <div className="flex-shrink-0">
            {paymentSuccess ? (
              <Button
                variant="secondary"
                size="sm"
                icon={GraduationCap}
                onClick={() => navigate('/dashboard')}
              >
                Go to Dashboard
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                icon={paymentLoading ? Loader2 : CreditCard}
                onClick={handleBuyNow}
                disabled={paymentLoading}
                className="shadow-lg shadow-growBlue-600/30 font-bold"
              >
                {paymentLoading ? 'Processing...' : 'Enroll Now'}
              </Button>
            )}
          </div>
        </div>
      </aside>

      {/* ── Free Preview Video Modal ── */}
      {previewLesson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-growNavy-900 border border-slate-700 max-w-3xl w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl p-4 sm:p-6 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2 min-w-0 pr-2">
                <Badge variant="success" size="xs">Free Preview</Badge>
                <h4 className="font-bold text-xs sm:text-sm text-white truncate">{previewLesson.title}</h4>
              </div>
              <button
                onClick={() => setPreviewLesson(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white flex-shrink-0"
                aria-label="Close Preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <SecureVideoPlayer lessonId={previewLesson.id} />

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <span className="text-slate-400 text-center sm:text-left text-[11px] sm:text-xs">
                Enjoyed the preview? Enroll today to unlock all {totalLessons} curriculum lessons.
              </span>
              <Button variant="secondary" size="sm" onClick={() => setPreviewLesson(null)} className="w-full sm:w-auto">
                Close Preview
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
