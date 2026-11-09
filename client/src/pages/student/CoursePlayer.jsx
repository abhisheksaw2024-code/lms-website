import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { studentApi } from '../../services/studentApi';
import { SecureVideoPlayer } from '../../components/player/SecureVideoPlayer';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Circle, 
  ChevronRight, 
  ChevronLeft, 
  BookOpen, 
  PlayCircle, 
  Lock, 
  Award, 
  Menu, 
  X,
  Loader2,
  Sparkles
} from 'lucide-react';

export const CoursePlayer = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [completedLessonIds, setCompletedLessonIds] = useState([]);
  const [activeLesson, setActiveLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : false
  );

  const handleSelectLesson = (lesson) => {
    setActiveLesson(lesson);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  // Load course learning data
  useEffect(() => {
    const fetchLearningRoom = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await studentApi.getCourseLearningData(courseId);
        if (data.success && data.course) {
          setCourse(data.course);
          setCompletedLessonIds(data.completedLessonIds || []);

          // Set default active lesson (first lesson of first module)
          const firstLesson = data.course.modules?.[0]?.lessons?.[0];
          if (firstLesson) {
            setActiveLesson(firstLesson);
          }
        }
      } catch (err) {
        setError(err.response?.data?.error?.message || 'Access denied. You must be enrolled in this course.');
      } finally {
        setLoading(false);
      }
    };

    if (courseId) {
      fetchLearningRoom();
    }
  }, [courseId]);

  // Flatten all lessons for easy previous/next index tracking
  const allLessons = (course?.modules || []).flatMap((m) => m.lessons || []);
  const activeIndex = allLessons.findIndex((l) => l.id === activeLesson?.id);
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex !== -1 && activeIndex < allLessons.length - 1;

  const handleNext = () => {
    if (hasNext) setActiveLesson(allLessons[activeIndex + 1]);
  };

  const handlePrev = () => {
    if (hasPrev) setActiveLesson(allLessons[activeIndex - 1]);
  };

  const toggleComplete = async () => {
    if (!activeLesson) return;
    const isCompleted = completedLessonIds.includes(activeLesson.id);
    const newCompleted = !isCompleted;

    try {
      // Optimistic UI update
      if (newCompleted) {
        setCompletedLessonIds((prev) => [...prev, activeLesson.id]);
      } else {
        setCompletedLessonIds((prev) => prev.filter((id) => id !== activeLesson.id));
      }

      await studentApi.toggleLessonProgress(activeLesson.id, newCompleted);
    } catch (err) {
      console.error('Failed to update lesson progress:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-growNavy-950 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-growBlue-400" />
        <span className="text-xs text-slate-400 font-medium">Entering learning room...</span>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-growNavy-950 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-4 p-8 rounded-3xl bg-growNavy-900 border border-slate-800">
          <Lock className="w-10 h-10 text-rose-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">Course Access Restricted</h2>
          <p className="text-xs text-slate-400">{error || 'Please purchase the course to access the video modules.'}</p>
          <Link to="/courses">
            <Button variant="primary" size="sm" icon={ArrowLeft}>
              Explore Courses
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const progressPercent = allLessons.length > 0
    ? Math.round((completedLessonIds.length / allLessons.length) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-growNavy-950 flex flex-col text-slate-900 dark:text-white transition-colors duration-200">
      {/* Top Distraction-free Header */}
      <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-growNavy-950/95 sticky top-0 z-40 px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="p-2 rounded-xl bg-slate-100 dark:bg-growNavy-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="hidden sm:block">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">{course.title}</h2>
            <div className="text-[11px] text-growBlue-600 dark:text-growBlue-400 flex items-center gap-1.5">
              <span>Current Lesson:</span>
              <span className="font-semibold text-slate-700 dark:text-slate-200">{activeLesson?.title || 'Overview'}</span>
            </div>
          </div>
        </div>

        {/* Progress Tracker Pill & Mobile Syllabus Toggle */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-slate-100 dark:bg-growNavy-900 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
            <div className="w-24 sm:w-32 h-2 rounded-full bg-slate-200 dark:bg-growNavy-950 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-growBlue-500 to-growGreen-500 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="font-bold text-growGreen-600 dark:text-growGreen-400 text-xs">{progressPercent}%</span>
            <span className="hidden md:inline text-slate-500 dark:text-slate-400 text-[11px]">
              ({completedLessonIds.length}/{allLessons.length})
            </span>
          </div>

          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-xl bg-slate-100 dark:bg-growNavy-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            title="Toggle Curriculum Sidebar"
          >
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Learning Room Layout */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Area: Video Player & Lesson Notes */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
          {/* Secure Video Player */}
          {activeLesson ? (
            <div className="max-w-4xl mx-auto space-y-4">
              <SecureVideoPlayer 
                lessonId={activeLesson.id} 
                onComplete={() => {
                  if (!completedLessonIds.includes(activeLesson.id)) {
                    toggleComplete();
                  }
                }}
              />

              {/* Lesson Controls Bar */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                    {activeLesson.title}
                  </h1>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Duration: ~{Math.round((activeLesson.duration || 600) / 60)} minutes
                  </span>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                  <button
                    onClick={toggleComplete}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                      completedLessonIds.includes(activeLesson.id)
                        ? 'bg-growGreen-500/20 text-growGreen-600 dark:text-growGreen-400 border border-growGreen-500/40'
                        : 'bg-slate-100 dark:bg-growNavy-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{completedLessonIds.includes(activeLesson.id) ? 'Completed' : 'Mark Complete'}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      onClick={handlePrev}
                      disabled={!hasPrev}
                      icon={ChevronLeft}
                    >
                      Prev
                    </Button>
                    <Button 
                      variant="primary" 
                      size="sm" 
                      onClick={handleNext}
                      disabled={!hasNext}
                      icon={ChevronRight}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </div>

              {/* Lesson Notes & Overview */}
              <div className="p-6 rounded-2xl bg-white dark:bg-growNavy-900/60 border border-slate-200 dark:border-slate-800/80 space-y-3 shadow-sm dark:shadow-none">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-growAmber-500 dark:text-growAmber-400" />
                  Lesson Overview & Notes
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeLesson.description || 'Welcome to this lesson. Follow along closely and write the code as demonstrated in the video player.'}
                </p>
                <div className="pt-2 flex items-center gap-2 text-[11px] text-growBlue-600 dark:text-growBlue-400">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Interactive coding exercises & resources available in repo</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-20 text-center text-slate-500 dark:text-slate-400">
              Select a lesson from the curriculum sidebar to begin watching.
            </div>
          )}
        </div>

        {/* Mobile Backdrop Overlay */}
        <div 
          className={`fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300 ease-in-out ${
            sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />

        {/* Right Sidebar: Curriculum Syllabus Navigation */}
        <aside
          className={`fixed inset-y-0 right-0 z-50 w-full max-w-xs sm:max-w-sm border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-growNavy-950 p-4 sm:p-5 overflow-y-auto space-y-5 shadow-2xl transition-transform duration-300 ease-in-out lg:static lg:z-auto lg:w-96 lg:shadow-none ${
            sidebarOpen
              ? 'translate-x-0'
              : 'translate-x-full pointer-events-none lg:hidden'
          }`}
        >
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800 lg:border-none lg:pb-0">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">Course Content</h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {course.modules?.length || 0} modules • {allLessons.length} lessons
                </span>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white lg:hidden"
                aria-label="Close Curriculum"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {(course.modules || []).map((module, mIdx) => (
                <div key={module.id || mIdx} className="space-y-2">
                  <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    {module.title}
                  </span>

                  <div className="space-y-1">
                    {(module.lessons || []).map((lesson, lIdx) => {
                      const isActive = activeLesson?.id === lesson.id;
                      const isCompleted = completedLessonIds.includes(lesson.id);

                      return (
                        <button
                          key={lesson.id || lIdx}
                          onClick={() => handleSelectLesson(lesson)}
                          className={`w-full p-3 rounded-xl flex items-center justify-between text-left transition-all ${
                            isActive
                              ? 'bg-growBlue-50 dark:bg-growBlue-600/20 text-growBlue-700 dark:text-white border border-growBlue-200 dark:border-growBlue-500/50'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-growNavy-900/80 border border-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 truncate pr-2">
                            {isCompleted ? (
                              <CheckCircle2 className="w-4 h-4 text-growGreen-600 dark:text-growGreen-400 flex-shrink-0" />
                            ) : isActive ? (
                              <PlayCircle className="w-4 h-4 text-growBlue-600 dark:text-growBlue-400 flex-shrink-0" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-400 dark:text-slate-600 flex-shrink-0" />
                            )}
                            <span className="text-xs font-medium truncate">
                              {lesson.title}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 flex-shrink-0 font-mono">
                            {Math.round((lesson.duration || 600) / 60)}m
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </aside>
      </div>
    </div>
  );
};

