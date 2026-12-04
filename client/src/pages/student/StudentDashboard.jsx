import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { studentApi } from '../../services/studentApi';
import { digitalStoreApi, platformApi } from '../../services/platformApi';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Input } from '../../components/common/Input';
import { 
  BookOpen, 
  Play, 
  CheckCircle2, 
  Clock, 
  Award, 
  User, 
  Compass, 
  Sparkles, 
  Loader2, 
  ArrowRight,
  ShieldCheck,
  Download,
  Heart,
  Trash2
} from 'lucide-react';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [digitalDownloads, setDigitalDownloads] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('courses'); // 'courses' | 'downloads' | 'wishlist' | 'certificates' | 'profile'

  // Profile update state
  const [name, setName] = useState(user?.name || '');
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');

  const loadEnrolled = async () => {
    setLoading(true);
    try {
      const [courseRes, downloadRes, wishlistRes] = await Promise.all([
        studentApi.getMyCourses(),
        digitalStoreApi.getMyDownloads().catch(() => ({ success: false })),
        platformApi.getWishlist().catch(() => ({ success: false })),
      ]);
      if (courseRes.success) setEnrolledCourses(courseRes.courses || []);
      if (downloadRes.success) setDigitalDownloads(downloadRes.downloads || []);
      if (wishlistRes.success) setWishlist(wishlistRes.items || []);
    } catch (err) {
      console.error('Failed to load student dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadProduct = async (productId) => {
    try {
      const data = await digitalStoreApi.getSecureDownload(productId);
      if (data.success && data.downloadUrl) {
        window.open(data.downloadUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      toast.error(err?.response?.data?.error?.message || 'Unable to download file.');
    }
  };

  const handleRemoveWishlist = async (id) => {
    try {
      await platformApi.removeFromWishlist(id);
      setWishlist((prev) => prev.filter((item) => item.id !== id));
      toast.success('Removed from wishlist');
    } catch {
      toast.error('Failed to remove item');
    }
  };

  useEffect(() => {
    loadEnrolled();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdatingProfile(true);
    setProfileMessage('');
    try {
      const data = await studentApi.updateProfile({ name });
      if (data.success) {
        setProfileMessage('Profile updated successfully!');
      }
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to update profile');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const totalLessonsAll = enrolledCourses.reduce((acc, c) => acc + (c.course?.totalLessons || 0), 0);
  const totalCompletedAll = enrolledCourses.reduce((acc, c) => acc + (c.course?.completedLessons || 0), 0);
  const averageProgress = totalLessonsAll > 0 ? Math.round((totalCompletedAll / totalLessonsAll) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-growNavy-900 via-growNavy-900 to-growBlue-950 border border-slate-800 p-8 sm:p-10 relative overflow-hidden shadow-2xl">
        <div className="relative z-10 max-w-2xl space-y-3">
          <Badge variant="primary">
            <Sparkles className="w-3.5 h-3.5 text-growAmber-400" />
            Learn • Build • Grow
          </Badge>
          <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
            Welcome Back, <span className="text-transparent bg-clip-text bg-brand-gradient">{user?.name || 'Student'}</span>!
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
            Pick up right where you left off. Continue mastering real-world software engineering with your course curriculum.
          </p>
        </div>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5 border-l-4 border-l-growBlue-500 space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Enrolled Courses</span>
          <div className="text-2xl sm:text-3xl font-black text-white">{enrolledCourses.length}</div>
          <span className="text-[11px] text-growBlue-400 font-semibold">Lifetime access active</span>
        </Card>

        <Card className="p-5 border-l-4 border-l-growGreen-500 space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Lessons Completed</span>
          <div className="text-2xl sm:text-3xl font-black text-white">{totalCompletedAll} / {totalLessonsAll}</div>
          <span className="text-[11px] text-growGreen-400 font-semibold">Across all curriculums</span>
        </Card>

        <Card className="p-5 border-l-4 border-l-growAmber-500 space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Overall Progress</span>
          <div className="text-2xl sm:text-3xl font-black text-white">{averageProgress}%</div>
          <div className="w-full h-1.5 rounded-full bg-slate-800 mt-2 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-growBlue-500 to-growGreen-500 rounded-full transition-all duration-500" 
              style={{ width: `${averageProgress}%` }}
            />
          </div>
        </Card>
      </div>

      {/* Dashboard Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 overflow-x-auto scrollbar-none whitespace-nowrap -mx-4 px-4 sm:mx-0 sm:px-0">
        <button
          onClick={() => setActiveTab('courses')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition flex-shrink-0 ${
            activeTab === 'courses'
              ? 'bg-growBlue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>My Enrolled Courses ({enrolledCourses.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('downloads')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition flex-shrink-0 ${
            activeTab === 'downloads'
              ? 'bg-growBlue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <Download className="w-4 h-4" />
          <span>My Digital Downloads ({digitalDownloads.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('wishlist')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition flex-shrink-0 ${
            activeTab === 'wishlist'
              ? 'bg-growBlue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Wishlist ({wishlist.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('certificates')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition flex-shrink-0 ${
            activeTab === 'certificates'
              ? 'bg-growBlue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Certificates</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition flex-shrink-0 ${
            activeTab === 'profile'
              ? 'bg-growBlue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Profile & Settings</span>
        </button>
      </div>

      {loading && (
        <div className="py-20 flex flex-col items-center justify-center gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-growBlue-400" />
          <span className="text-xs text-slate-400">Loading your enrolled courses...</span>
        </div>
      )}

      {/* 1. MY COURSES TAB */}
      {!loading && activeTab === 'courses' && (
        <div className="space-y-6">
          {enrolledCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrolledCourses.map((item) => {
                const c = item.course;
                const progress = c.progressPercent || 0;
                return (
                  <Card key={item.purchaseId} className="p-0 overflow-hidden border border-slate-800 flex flex-col justify-between">
                    <div>
                      {/* Course Thumbnail */}
                      <div className="aspect-video w-full bg-growNavy-950 overflow-hidden relative">
                        {c.thumbnail ? (
                          <img src={c.thumbnail} alt={c.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-600">
                            <BookOpen className="w-8 h-8" />
                          </div>
                        )}
                        <div className="absolute top-3 left-3">
                          <Badge variant="primary" size="xs">
                            {c.category}
                          </Badge>
                        </div>
                      </div>

                      {/* Course Content */}
                      <div className="p-5 space-y-4">
                        <div>
                          <div className="text-xs text-slate-400 flex items-center gap-2 mb-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-500" />
                            <span>{c.duration}</span>
                            <span>•</span>
                            <span>{c.totalLessons} Lessons</span>
                          </div>
                          <h3 className="font-bold text-white text-base line-clamp-2">
                            {c.title}
                          </h3>
                        </div>

                        {/* Progress Bar */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-400 font-medium">Curriculum Progress</span>
                            <span className="font-bold text-growGreen-400">{progress}%</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-growNavy-950 overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-growBlue-500 to-growGreen-500 rounded-full transition-all duration-500"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <div className="text-[11px] text-slate-500 text-right">
                            {c.completedLessons} of {c.totalLessons} completed
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Continue Learning Action */}
                    <div className="p-5 pt-0">
                      <Link to={`/learn/${c.id}`} className="block">
                        <Button variant="primary" size="md" className="w-full justify-center" icon={Play}>
                          Continue Learning
                        </Button>
                      </Link>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="py-16 text-center bg-growNavy-900/40 rounded-3xl border border-slate-800 p-8 space-y-4">
              <BookOpen className="w-12 h-12 text-slate-600 mx-auto" />
              <h3 className="text-lg font-bold text-white">No Enrolled Courses Yet</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Explore our catalog to start learning modern web engineering, cloud pipelines, and AI systems.
              </p>
              <Link to="/courses">
                <Button variant="primary" size="md" icon={Compass}>
                  Explore Courses
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* 2. MY DIGITAL DOWNLOADS TAB */}
      {!loading && activeTab === 'downloads' && (
        <div className="space-y-6">
          {digitalDownloads.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {digitalDownloads.map((item) => (
                <Card key={item.id} className="p-5 border border-slate-800 space-y-4 flex flex-col justify-between">
                  <div className="space-y-2">
                    <Badge variant="primary" size="xs">{item.product?.fileType || 'Digital Product'}</Badge>
                    <h3 className="font-bold text-white text-base">{item.product?.title || 'Digital Resource'}</h3>
                    <p className="text-xs text-slate-400 line-clamp-2">{item.product?.description}</p>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={Download}
                    className="w-full justify-center"
                    onClick={() => handleDownloadProduct(item.productId)}
                  >
                    Download File
                  </Button>
                </Card>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center bg-growNavy-900/40 rounded-3xl border border-slate-800 p-8 space-y-4">
              <Download className="w-12 h-12 text-slate-600 mx-auto" />
              <h3 className="text-lg font-bold text-white">No Digital Downloads Yet</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Purchase e-books, study notes, or template bundles in the Digital Store to access instant downloads here.
              </p>
              <Link to="/digital-store">
                <Button variant="primary" size="md" icon={ArrowRight}>Browse Digital Store</Button>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* 3. WISHLIST TAB */}
      {!loading && activeTab === 'wishlist' && (
        <div className="space-y-6">
          {wishlist.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {wishlist.map((item) => {
                const targetUrl = item.itemType === 'COURSE'
                  ? `/courses/${item.slug}`
                  : item.itemType === 'DIGITAL_PRODUCT'
                  ? `/digital-store/${item.slug}`
                  : `/affiliate/${item.slug}`;
                return (
                  <Card key={item.id} className="p-5 border border-slate-800 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <Badge variant="primary" size="xs">{item.itemType.replace('_', ' ')}</Badge>
                      <h3 className="font-bold text-white text-base">{item.title}</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link to={targetUrl} className="flex-1">
                        <Button variant="primary" size="sm" className="w-full justify-center" icon={ArrowRight}>View</Button>
                      </Link>
                      <Button variant="outline" size="sm" icon={Trash2} onClick={() => handleRemoveWishlist(item.id)}>
                        Remove
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="py-16 text-center bg-growNavy-900/40 rounded-3xl border border-slate-800 p-8 space-y-4">
              <Heart className="w-12 h-12 text-slate-600 mx-auto" />
              <h3 className="text-lg font-bold text-white">Your Wishlist is Empty</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Save courses or digital products you want to explore later.
              </p>
              <Link to="/courses">
                <Button variant="outline" size="md" icon={Compass}>Explore Courses</Button>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* 4. CERTIFICATES TAB */}
      {!loading && activeTab === 'certificates' && (
        <div className="space-y-6">
          {enrolledCourses.filter((c) => (c.course?.progressPercent || 0) >= 100).length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {enrolledCourses
                .filter((c) => (c.course?.progressPercent || 0) >= 100)
                .map((item) => (
                  <Card key={item.purchaseId} className="p-6 border border-growGreen-500/30 bg-growNavy-900/80 space-y-3">
                    <div className="flex items-center gap-2 text-growGreen-400">
                      <Award className="w-6 h-6" />
                      <span className="text-xs font-bold uppercase tracking-wider">Course Completed</span>
                    </div>
                    <h3 className="font-bold text-white text-lg">{item.course.title}</h3>
                    <p className="text-xs text-slate-400">
                      Awarded to <strong className="text-white">{user?.name}</strong> for completing 100% of lessons.
                    </p>
                  </Card>
                ))}
            </div>
          ) : (
            <div className="py-16 text-center bg-growNavy-900/40 rounded-3xl border border-slate-800 p-8 space-y-4">
              <Award className="w-12 h-12 text-slate-600 mx-auto" />
              <h3 className="text-lg font-bold text-white">No Completed Courses Yet</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Complete 100% of lessons in an enrolled course to unlock your completion certificate.
              </p>
            </div>
          )}
        </div>
      )}

      {/* 5. PROFILE & SETTINGS TAB */}
      {!loading && activeTab === 'profile' && (
        <div className="max-w-xl">
          <Card className="p-6 space-y-6 border border-slate-800">
            <div className="flex items-center gap-4 pb-4 border-b border-slate-800">
              <div className="w-12 h-12 rounded-2xl bg-growBlue-500/20 border border-growBlue-400/40 flex items-center justify-center text-growBlue-300 font-bold text-lg">
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <h3 className="font-bold text-white text-base">{user?.name}</h3>
                <span className="text-xs text-slate-400">{user?.email}</span>
              </div>
              <Badge variant="success" size="xs" className="ml-auto">
                {user?.role}
              </Badge>
            </div>

            {profileMessage && (
              <div className="p-3 rounded-xl bg-growGreen-500/15 border border-growGreen-500/30 text-growGreen-300 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{profileMessage}</span>
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <Input
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-300">
                  Registered Email Address (Read-only)
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full bg-growNavy-950 border border-slate-800 text-slate-400 text-sm rounded-xl py-2.5 px-4 cursor-not-allowed"
                />
              </div>

              <div className="pt-2">
                <Button variant="primary" size="md" type="submit" isLoading={updatingProfile}>
                  Save Profile Changes
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};

