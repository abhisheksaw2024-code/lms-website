import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/adminApi';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { 
  Users, 
  BookOpen, 
  CreditCard, 
  TrendingUp, 
  Plus, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  DollarSign, 
  Loader2, 
  RefreshCw, 
  X,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  Archive,
  Layers,
  Video,
  PlayCircle,
  Lock,
  ChevronDown,
  ChevronUp,
  Save,
  Clock
} from 'lucide-react';

export const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'courses' | 'users' | 'purchases'
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userSearch, setUserSearch] = useState('');
  const [purchaseSearch, setPurchaseSearch] = useState('');
  const [notification, setNotification] = useState('');
  const [errorNotification, setErrorNotification] = useState('');

  // Course Creation Modal State
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [newCourse, setNewCourse] = useState({
    title: '',
    description: '',
    price: '',
    discountedPrice: '',
    category: 'Web Development',
    duration: '20 Hours',
    thumbnail: '',
    status: 'PUBLISHED'
  });
  const [creatingCourse, setCreatingCourse] = useState(false);

  // Course Editing Modal State
  const [editingCourse, setEditingCourse] = useState(null); // course object or null
  const [savingCourse, setSavingCourse] = useState(false);

  // Course Deletion / Archival Confirmation Modal State
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [deletingCourse, setDeletingCourse] = useState(false);

  // Curriculum Management State
  const [selectedCourseForLesson, setSelectedCourseForLesson] = useState(null); // courseId or null
  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [newModuleDescription, setNewModuleDescription] = useState('');
  const [addingModule, setAddingModule] = useState(false);

  // Module Editing State
  const [editingModuleId, setEditingModuleId] = useState(null);
  const [moduleEditForm, setModuleEditForm] = useState({ title: '', description: '' });
  const [savingModule, setSavingModule] = useState(false);

  // Lesson Adding State
  const [activeModuleForAddLesson, setActiveModuleForAddLesson] = useState(null);
  const [newLesson, setNewLesson] = useState({
    title: '',
    description: '',
    duration: 600,
    isPreview: false,
    videoId: '',
    videoProvider: 'VIMEO'
  });
  const [addingLesson, setAddingLesson] = useState(false);

  // Lesson Editing State
  const [editingLessonId, setEditingLessonId] = useState(null);
  const [lessonEditForm, setLessonEditForm] = useState({
    title: '',
    description: '',
    duration: 600,
    isPreview: false,
    videoId: '',
    videoProvider: 'VIMEO'
  });
  const [savingLesson, setSavingLesson] = useState(false);

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 4500);
  };

  const showError = (msg) => {
    setErrorNotification(msg);
    setTimeout(() => setErrorNotification(''), 5000);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsData, usersData, coursesData, purchasesData] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.getUsers({ search: userSearch }),
        adminApi.getAllCourses(),
        adminApi.getPurchases({ search: purchaseSearch })
      ]);

      if (statsData.success) setStats(statsData.stats);
      if (usersData.success) setUsers(usersData.users);
      if (coursesData.success) setCourses(coursesData.courses);
      if (purchasesData.success) setPurchases(purchasesData.purchases);
    } catch (err) {
      console.error('Failed to load admin data:', err);
      showError('Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [userSearch, purchaseSearch]);

  // ── USER MANAGEMENT ──────────────────────────────────────────────
  const handleToggleUser = async (userId) => {
    try {
      const data = await adminApi.toggleUserStatus(userId);
      if (data.success) {
        showNotification(data.message);
        loadData();
      }
    } catch (err) {
      showError('Failed to update user status.');
    }
  };

  // ── COURSE MANAGEMENT ────────────────────────────────────────────
  const handleToggleCoursePublish = async (courseId) => {
    try {
      const data = await adminApi.toggleCoursePublish(courseId);
      if (data.success) {
        showNotification(data.message);
        loadData();
      }
    } catch (err) {
      showError('Failed to toggle course status.');
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setCreatingCourse(true);
    try {
      const data = await adminApi.createCourse(newCourse);
      if (data.success) {
        showNotification('Course created successfully!');
        setIsCourseModalOpen(false);
        setNewCourse({
          title: '',
          description: '',
          price: '',
          discountedPrice: '',
          category: 'Web Development',
          duration: '20 Hours',
          thumbnail: '',
          status: 'PUBLISHED'
        });
        loadData();
      }
    } catch (err) {
      showError(err.response?.data?.error?.message || 'Failed to create course.');
    } finally {
      setCreatingCourse(false);
    }
  };

  const handleOpenEditCourse = (course) => {
    setEditingCourse({
      id: course.id,
      title: course.title || '',
      description: course.description || '',
      price: course.price || '',
      discountedPrice: course.discountedPrice || '',
      category: course.category || 'Web Development',
      duration: course.duration || '20 Hours',
      thumbnail: course.thumbnail || '',
      status: course.status || 'DRAFT'
    });
  };

  const handleSaveEditCourse = async (e) => {
    e.preventDefault();
    if (!editingCourse) return;
    setSavingCourse(true);
    try {
      const data = await adminApi.updateCourse(editingCourse.id, editingCourse);
      if (data.success) {
        showNotification('Course details updated successfully!');
        setEditingCourse(null);
        loadData();
      }
    } catch (err) {
      showError(err.response?.data?.error?.message || 'Failed to update course.');
    } finally {
      setSavingCourse(false);
    }
  };

  const handleConfirmDeleteCourse = async () => {
    if (!courseToDelete) return;
    setDeletingCourse(true);
    try {
      const data = await adminApi.deleteCourse(courseToDelete.id);
      if (data.success) {
        showNotification(data.message);
        setCourseToDelete(null);
        if (selectedCourseForLesson === courseToDelete.id) {
          setSelectedCourseForLesson(null);
        }
        loadData();
      }
    } catch (err) {
      showError(err.response?.data?.error?.message || 'Failed to delete/archive course.');
    } finally {
      setDeletingCourse(false);
    }
  };

  // ── MODULE MANAGEMENT ────────────────────────────────────────────
  const handleAddModule = async (courseId) => {
    if (!newModuleTitle.trim()) return;
    setAddingModule(true);
    try {
      const data = await adminApi.addModule(courseId, { 
        title: newModuleTitle.trim(),
        description: newModuleDescription.trim()
      });
      if (data.success) {
        showNotification('Module added to course!');
        setNewModuleTitle('');
        setNewModuleDescription('');
        loadData();
      }
    } catch (err) {
      showError('Failed to add module.');
    } finally {
      setAddingModule(false);
    }
  };

  const handleStartEditModule = (mod) => {
    setEditingModuleId(mod.id);
    setModuleEditForm({
      title: mod.title || '',
      description: mod.description || ''
    });
  };

  const handleSaveEditModule = async (moduleId) => {
    if (!moduleEditForm.title.trim()) return;
    setSavingModule(true);
    try {
      const data = await adminApi.updateModule(moduleId, moduleEditForm);
      if (data.success) {
        showNotification('Module updated successfully!');
        setEditingModuleId(null);
        loadData();
      }
    } catch (err) {
      showError('Failed to update module.');
    } finally {
      setSavingModule(false);
    }
  };

  const handleDeleteModule = async (moduleId, title) => {
    if (!window.confirm(`Are you sure you want to delete module "${title}" and all its lessons?`)) {
      return;
    }
    try {
      const data = await adminApi.deleteModule(moduleId);
      if (data.success) {
        showNotification('Module deleted.');
        loadData();
      }
    } catch (err) {
      showError('Failed to delete module.');
    }
  };

  const handleMoveModule = async (course, moduleIndex, direction) => {
    const modules = [...(course.modules || [])];
    const targetIndex = direction === 'up' ? moduleIndex - 1 : moduleIndex + 1;
    if (targetIndex < 0 || targetIndex >= modules.length) return;

    // Swap positions
    const temp = modules[moduleIndex];
    modules[moduleIndex] = modules[targetIndex];
    modules[targetIndex] = temp;

    const moduleIds = modules.map(m => m.id);
    try {
      await adminApi.reorderModules(course.id, moduleIds);
      loadData();
    } catch (err) {
      showError('Failed to reorder modules.');
    }
  };

  // ── LESSON MANAGEMENT ────────────────────────────────────────────
  const handleAddLesson = async (e, moduleId) => {
    e.preventDefault();
    if (!newLesson.title.trim()) {
      showError('Please enter a lesson title.');
      return;
    }
    setAddingLesson(true);
    try {
      const data = await adminApi.addLesson(moduleId, newLesson);
      if (data.success) {
        showNotification('Lesson added successfully!');
        setNewLesson({
          title: '',
          description: '',
          duration: 600,
          isPreview: false,
          videoId: '',
          videoProvider: 'VIMEO'
        });
        setActiveModuleForAddLesson(null);
        loadData();
      }
    } catch (err) {
      showError('Failed to add lesson.');
    } finally {
      setAddingLesson(false);
    }
  };

  const handleStartEditLesson = (lesson) => {
    setEditingLessonId(lesson.id);
    setLessonEditForm({
      title: lesson.title || '',
      description: lesson.description || '',
      duration: Math.round((lesson.duration || 600) / 60), // in minutes for UI
      isPreview: Boolean(lesson.isPreview),
      videoId: lesson.videoId || '',
      videoProvider: lesson.videoProvider || 'VIMEO'
    });
  };

  const handleSaveEditLesson = async (lessonId) => {
    if (!lessonEditForm.title.trim()) return;
    setSavingLesson(true);
    try {
      const data = await adminApi.updateLesson(lessonId, {
        ...lessonEditForm,
        duration: parseInt(lessonEditForm.duration || 10, 10) * 60 // convert to seconds
      });
      if (data.success) {
        showNotification('Lesson updated successfully!');
        setEditingLessonId(null);
        loadData();
      }
    } catch (err) {
      showError('Failed to update lesson.');
    } finally {
      setSavingLesson(false);
    }
  };

  const handleDeleteLesson = async (lessonId, title) => {
    if (!window.confirm(`Are you sure you want to delete lesson "${title}"?`)) {
      return;
    }
    try {
      const data = await adminApi.deleteLesson(lessonId);
      if (data.success) {
        showNotification('Lesson deleted.');
        loadData();
      }
    } catch (err) {
      showError('Failed to delete lesson.');
    }
  };

  const handleMoveLesson = async (module, lessonIndex, direction) => {
    const lessons = [...(module.lessons || [])];
    const targetIndex = direction === 'up' ? lessonIndex - 1 : lessonIndex + 1;
    if (targetIndex < 0 || targetIndex >= lessons.length) return;

    // Swap positions
    const temp = lessons[lessonIndex];
    lessons[lessonIndex] = lessons[targetIndex];
    lessons[targetIndex] = temp;

    const lessonIds = lessons.map(l => l.id);
    try {
      await adminApi.reorderLessons(module.id, lessonIds);
      loadData();
    } catch (err) {
      showError('Failed to reorder lessons.');
    }
  };

  const selectedCourse = courses.find(c => c.id === selectedCourseForLesson);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-growGreen-400 animate-pulse" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-growGreen-400">
              Admin Control Center
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1">
            GrowFinity Administration
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={loadData}
            icon={RefreshCw}
          >
            Refresh Data
          </Button>
          <Button 
            variant="primary" 
            size="sm" 
            icon={Plus}
            onClick={() => setIsCourseModalOpen(true)}
          >
            Create Course
          </Button>
        </div>
      </div>

      {/* Success Notification Banner */}
      {notification && (
        <div className="p-4 rounded-xl bg-growGreen-500/15 border border-growGreen-500/30 text-growGreen-300 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Error Notification Banner */}
      {errorNotification && (
        <div className="p-4 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorNotification}</span>
        </div>
      )}

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === 'overview'
              ? 'bg-growBlue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Overview & KPIs</span>
        </button>

        <button
          onClick={() => setActiveTab('courses')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === 'courses'
              ? 'bg-growBlue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Course & Curriculum Studio ({courses.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === 'users'
              ? 'bg-growBlue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Directory ({users.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('purchases')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === 'purchases'
              ? 'bg-growBlue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Purchases & Revenue ({purchases.length})</span>
        </button>
      </div>

      {loading && (
        <div className="py-20 flex flex-col items-center justify-center gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-growBlue-400" />
          <span className="text-xs text-slate-400">Loading admin data...</span>
        </div>
      )}

      {/* 1. OVERVIEW TAB */}
      {!loading && activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-5 border-l-4 border-l-growBlue-500 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>Total Students</span>
                <Users className="w-4 h-4 text-growBlue-400" />
              </span>
              <div className="text-2xl sm:text-3xl font-black text-white">
                {stats?.totalStudents || users.length || 0}
              </div>
              <span className="text-[11px] text-growGreen-400 font-semibold">Active registrations</span>
            </Card>

            <Card className="p-5 border-l-4 border-l-growGreen-500 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>Published Courses</span>
                <BookOpen className="w-4 h-4 text-growGreen-400" />
              </span>
              <div className="text-2xl sm:text-3xl font-black text-white">
                {courses.filter(c => c.status === 'PUBLISHED').length}
              </div>
              <span className="text-[11px] text-slate-400">
                {courses.length} total ({courses.filter(c => c.status === 'DRAFT').length} drafts)
              </span>
            </Card>

            <Card className="p-5 border-l-4 border-l-growAmber-500 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>Verified Purchases</span>
                <CreditCard className="w-4 h-4 text-growAmber-400" />
              </span>
              <div className="text-2xl sm:text-3xl font-black text-white">
                {stats?.totalPurchases || purchases.length || 0}
              </div>
              <span className="text-[11px] text-growGreen-400 font-semibold">Completed transactions</span>
            </Card>

            <Card className="p-5 border-l-4 border-l-emerald-400 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>Total Revenue</span>
                <DollarSign className="w-4 h-4 text-emerald-400" />
              </span>
              <div className="text-2xl sm:text-3xl font-black text-white">
                ₹{(stats?.totalRevenue || 0).toLocaleString('en-IN')}
              </div>
              <span className="text-[11px] text-slate-400">Settled via Razorpay</span>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="font-bold text-white text-sm flex items-center gap-2">
                  <Users className="w-4 h-4 text-growBlue-400" />
                  Recent Student Registrations
                </h3>
                <button onClick={() => setActiveTab('users')} className="text-xs text-growBlue-400 hover:underline">
                  View all
                </button>
              </div>

              <div className="divide-y divide-slate-800/60 text-xs">
                {(stats?.recentUsers || users.slice(0, 5)).map((u) => (
                  <div key={u.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-slate-200">{u.name}</div>
                      <div className="text-slate-400 text-[11px]">{u.email}</div>
                    </div>
                    <Badge variant={u.accountStatus === 'ACTIVE' ? 'success' : 'danger'} size="xs">
                      {u.accountStatus}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="font-bold text-white text-sm flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-growGreen-400" />
                  Recent Course Purchases
                </h3>
                <button onClick={() => setActiveTab('purchases')} className="text-xs text-growBlue-400 hover:underline">
                  View all
                </button>
              </div>

              <div className="divide-y divide-slate-800/60 text-xs">
                {(stats?.recentPurchases || purchases.slice(0, 5)).map((p) => (
                  <div key={p.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-slate-200">{p.course?.title || 'Technical Course'}</div>
                      <div className="text-slate-400 text-[11px]">{p.user?.name} ({p.user?.email})</div>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-white">₹{p.amount?.toLocaleString('en-IN')}</div>
                      <span className="text-[10px] text-growGreen-400 font-bold uppercase">{p.payment?.gateway || 'Razorpay'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* 2. COURSE & CURRICULUM MANAGEMENT TAB */}
      {!loading && activeTab === 'courses' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-white text-lg">Course & Curriculum Studio</h3>
              <p className="text-xs text-slate-400">
                Manage metadata, edit syllabus, and reorder lessons for all Grofinity courses.
              </p>
            </div>
            <Button variant="primary" size="sm" icon={Plus} onClick={() => setIsCourseModalOpen(true)}>
              Add New Course
            </Button>
          </div>

          <div className="space-y-6">
            {courses.map((course) => {
              const isSelected = selectedCourseForLesson === course.id;
              const modulesCount = course.modules?.length || 0;
              const lessonsCount = (course.modules || []).reduce((acc, m) => acc + (m.lessons?.length || 0), 0);
              const purchasesCount = course.purchasesCount || course._count?.purchases || 0;

              return (
                <Card key={course.id} className="p-6 space-y-5 border border-slate-800 bg-growNavy-900/90 shadow-xl">
                  {/* Top Bar: Thumbnail + Course Info + Status + Action Controls */}
                  <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
                    <div className="flex items-start sm:items-center gap-4">
                      <div className="w-20 h-14 sm:w-24 sm:h-16 rounded-xl bg-growNavy-950 overflow-hidden flex-shrink-0 border border-slate-800">
                        {course.thumbnail ? (
                          <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-600">
                            <BookOpen className="w-6 h-6" />
                          </div>
                        )}
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-bold text-white text-base sm:text-lg">{course.title}</h4>
                          <Badge 
                            variant={
                              course.status === 'PUBLISHED' ? 'success' : 
                              course.status === 'ARCHIVED' ? 'danger' : 'warning'
                            } 
                            size="xs"
                          >
                            {course.status}
                          </Badge>
                          {purchasesCount > 0 && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-growBlue-500/10 text-growBlue-300 border border-growBlue-500/20">
                              {purchasesCount} {purchasesCount === 1 ? 'Purchase' : 'Purchases'}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 line-clamp-2 max-w-2xl">{course.description}</p>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1">
                          <span>Category: <strong className="text-slate-200">{course.category}</strong></span>
                          <span>•</span>
                          <span>Duration: <strong className="text-slate-200">{course.duration || 'Self-paced'}</strong></span>
                          <span>•</span>
                          <span className="font-black text-white">
                            ₹{(course.discountedPrice || course.price).toLocaleString('en-IN')}
                            {course.discountedPrice && (
                              <span className="text-[11px] text-slate-500 line-through ml-1.5 font-normal">
                                ₹{course.price.toLocaleString('en-IN')}
                              </span>
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action Controls for this course */}
                    <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-end pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-800">
                      <Button
                        variant="outline"
                        size="sm"
                        icon={Edit2}
                        onClick={() => handleOpenEditCourse(course)}
                      >
                        Edit Details
                      </Button>

                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleToggleCoursePublish(course.id)}
                      >
                        {course.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                      </Button>

                      <Button
                        variant="danger"
                        size="sm"
                        icon={purchasesCount > 0 ? Archive : Trash2}
                        onClick={() => setCourseToDelete(course)}
                        title={purchasesCount > 0 ? 'Safely archive course' : 'Delete course'}
                      >
                        {purchasesCount > 0 ? 'Archive' : 'Delete'}
                      </Button>
                    </div>
                  </div>

                  {/* Curriculum Toggle Bar */}
                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-medium">
                      Curriculum: <strong className="text-slate-200">{modulesCount}</strong> modules • <strong className="text-slate-200">{lessonsCount}</strong> lessons
                    </span>
                    <button 
                      onClick={() => setSelectedCourseForLesson(isSelected ? null : course.id)}
                      className="text-growBlue-400 hover:text-growBlue-300 font-bold flex items-center gap-1.5 py-1 px-2 rounded-lg hover:bg-slate-800/50 transition"
                    >
                      <span>{isSelected ? 'Close Curriculum Editor' : 'Manage Curriculum & Lessons'}</span>
                      {isSelected ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* ── EXPANDED CURRICULUM STUDIO ────────────────────────── */}
                  {isSelected && (
                    <div className="mt-4 p-5 sm:p-6 rounded-2xl bg-growNavy-950/90 border border-slate-800 space-y-6 animate-in fade-in duration-200">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                        <div>
                          <h5 className="font-bold text-white text-sm flex items-center gap-2">
                            <Layers className="w-4 h-4 text-growBlue-400" />
                            Curriculum Editor for "{course.title}"
                          </h5>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Add, reorder, edit, and delete modules and video lessons.
                          </p>
                        </div>
                      </div>

                      {/* List of Modules */}
                      <div className="space-y-4">
                        {(course.modules || []).map((mod, modIdx) => {
                          const isEditingMod = editingModuleId === mod.id;
                          const isAddLessonOpen = activeModuleForAddLesson === mod.id;
                          const lessons = mod.lessons || [];

                          return (
                            <div 
                              key={mod.id} 
                              className="rounded-xl border border-slate-800 bg-growNavy-900/80 overflow-hidden space-y-3 p-4 sm:p-5"
                            >
                              {/* Module Header & Actions */}
                              {isEditingMod ? (
                                <div className="space-y-3 p-2 bg-growNavy-950 rounded-xl border border-growBlue-500/40">
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                    <Input
                                      label="Module Title"
                                      value={moduleEditForm.title}
                                      onChange={(e) => setModuleEditForm({ ...moduleEditForm, title: e.target.value })}
                                      required
                                    />
                                    <Input
                                      label="Description (Optional)"
                                      value={moduleEditForm.description}
                                      onChange={(e) => setModuleEditForm({ ...moduleEditForm, description: e.target.value })}
                                    />
                                  </div>
                                  <div className="flex items-center justify-end gap-2 pt-2">
                                    <Button variant="outline" size="xs" onClick={() => setEditingModuleId(null)}>
                                      Cancel
                                    </Button>
                                    <Button 
                                      variant="primary" 
                                      size="xs" 
                                      icon={Save}
                                      onClick={() => handleSaveEditModule(mod.id)}
                                      isLoading={savingModule}
                                    >
                                      Save Module
                                    </Button>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
                                  <div className="space-y-0.5">
                                    <div className="flex items-center gap-2">
                                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-growBlue-500/10 text-growBlue-400 border border-growBlue-500/20">
                                        Module {modIdx + 1}
                                      </span>
                                      <h6 className="font-bold text-white text-sm">{mod.title}</h6>
                                    </div>
                                    {mod.description && (
                                      <p className="text-xs text-slate-400">{mod.description}</p>
                                    )}
                                  </div>

                                  {/* Module Reordering & Edit/Delete Controls */}
                                  <div className="flex items-center gap-1.5 self-end sm:self-auto">
                                    <button
                                      onClick={() => handleMoveModule(course, modIdx, 'up')}
                                      disabled={modIdx === 0}
                                      className="p-1.5 rounded-lg bg-growNavy-950 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition"
                                      title="Move module up"
                                    >
                                      <ArrowUp className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleMoveModule(course, modIdx, 'down')}
                                      disabled={modIdx === (course.modules?.length || 0) - 1}
                                      className="p-1.5 rounded-lg bg-growNavy-950 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition"
                                      title="Move module down"
                                    >
                                      <ArrowDown className="w-3.5 h-3.5" />
                                    </button>
                                    <Button
                                      variant="outline"
                                      size="xs"
                                      icon={Edit2}
                                      onClick={() => handleStartEditModule(mod)}
                                      title="Edit module title"
                                    >
                                      Edit
                                    </Button>
                                    <Button
                                      variant="danger"
                                      size="xs"
                                      icon={Trash2}
                                      onClick={() => handleDeleteModule(mod.id, mod.title)}
                                      title="Delete module"
                                    />
                                    <Button
                                      variant="secondary"
                                      size="xs"
                                      icon={Plus}
                                      onClick={() => setActiveModuleForAddLesson(isAddLessonOpen ? null : mod.id)}
                                    >
                                      Add Lesson
                                    </Button>
                                  </div>
                                </div>
                              )}

                              {/* Lessons List inside Module */}
                              <div className="space-y-2 pt-1">
                                {lessons.length > 0 ? (
                                  lessons.map((lesson, lesIdx) => {
                                    const isEditingLesson = editingLessonId === lesson.id;

                                    if (isEditingLesson) {
                                      return (
                                        <div key={lesson.id} className="p-3 bg-growNavy-950 rounded-xl border border-growGreen-500/40 space-y-3">
                                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                                            <Input
                                              label="Lesson Title"
                                              value={lessonEditForm.title}
                                              onChange={(e) => setLessonEditForm({ ...lessonEditForm, title: e.target.value })}
                                              required
                                            />
                                            <Input
                                              label="Duration (Minutes)"
                                              type="number"
                                              value={lessonEditForm.duration}
                                              onChange={(e) => setLessonEditForm({ ...lessonEditForm, duration: e.target.value })}
                                            />
                                            <Input
                                              label="Vimeo Video (URL or ID)"
                                              placeholder="e.g. 76979871 or https://vimeo.com/76979871"
                                              value={lessonEditForm.videoId}
                                              onChange={(e) => setLessonEditForm({ ...lessonEditForm, videoId: e.target.value })}
                                            />
                                          </div>
                                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2 text-xs">
                                            <label className="flex items-center gap-2 cursor-pointer">
                                              <input
                                                type="checkbox"
                                                checked={lessonEditForm.isPreview}
                                                onChange={(e) => setLessonEditForm({ ...lessonEditForm, isPreview: e.target.checked })}
                                                className="rounded bg-growNavy-900 border-slate-700 text-growBlue-500"
                                              />
                                              <span className="text-slate-300 font-semibold">Free Preview Lesson</span>
                                            </label>
                                            <div className="flex items-center gap-2">
                                              <Button variant="outline" size="xs" onClick={() => setEditingLessonId(null)}>
                                                Cancel
                                              </Button>
                                              <Button
                                                variant="primary"
                                                size="xs"
                                                icon={Save}
                                                onClick={() => handleSaveEditLesson(lesson.id)}
                                                isLoading={savingLesson}
                                              >
                                                Save Lesson
                                              </Button>
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    }

                                    return (
                                      <div 
                                        key={lesson.id}
                                        className="p-3 rounded-lg bg-growNavy-950/70 border border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs"
                                      >
                                        <div className="flex items-center gap-3">
                                          {lesson.isPreview ? (
                                            <PlayCircle className="w-4 h-4 text-growGreen-400 flex-shrink-0" />
                                          ) : (
                                            <Lock className="w-4 h-4 text-slate-500 flex-shrink-0" />
                                          )}
                                          <div>
                                            <span className="font-semibold text-slate-200">
                                              {lesIdx + 1}. {lesson.title}
                                            </span>
                                            <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                                              <span>~{Math.round((lesson.duration || 600) / 60)} mins</span>
                                              <span>•</span>
                                              <span className="font-mono text-slate-400 flex items-center gap-1">
                                                <Video className="w-3 h-3 text-growBlue-400 inline" />
                                                {lesson.videoId ? `Vimeo: ${lesson.videoId.replace(/https?:\/\/(www\.)?vimeo\.com\/?/, '')}` : 'No video set'}
                                              </span>
                                              {lesson.isPreview && (
                                                <Badge variant="success" size="xs">Preview</Badge>
                                              )}
                                            </div>
                                          </div>
                                        </div>

                                        {/* Lesson Actions: Move Up, Move Down, Edit, Delete */}
                                        <div className="flex items-center gap-1.5 self-end sm:self-auto">
                                          <button
                                            onClick={() => handleMoveLesson(mod, lesIdx, 'up')}
                                            disabled={lesIdx === 0}
                                            className="p-1 rounded bg-slate-900 text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition"
                                            title="Move lesson up"
                                          >
                                            <ArrowUp className="w-3 h-3" />
                                          </button>
                                          <button
                                            onClick={() => handleMoveLesson(mod, lesIdx, 'down')}
                                            disabled={lesIdx === lessons.length - 1}
                                            className="p-1 rounded bg-slate-900 text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition"
                                            title="Move lesson down"
                                          >
                                            <ArrowDown className="w-3 h-3" />
                                          </button>
                                          <button
                                            onClick={() => handleStartEditLesson(lesson)}
                                            className="p-1 rounded bg-slate-900 text-slate-400 hover:text-white transition"
                                            title="Edit lesson"
                                          >
                                            <Edit2 className="w-3 h-3" />
                                          </button>
                                          <button
                                            onClick={() => handleDeleteLesson(lesson.id, lesson.title)}
                                            className="p-1 rounded bg-slate-900 text-rose-400 hover:text-rose-300 transition"
                                            title="Delete lesson"
                                          >
                                            <Trash2 className="w-3 h-3" />
                                          </button>
                                        </div>
                                      </div>
                                    );
                                  })
                                ) : (
                                  <div className="py-3 text-center text-xs text-slate-500 italic">
                                    No lessons added to this module yet.
                                  </div>
                                )}
                              </div>

                              {/* Inline Form to Add a New Lesson */}
                              {isAddLessonOpen && (
                                <form 
                                  onSubmit={(e) => handleAddLesson(e, mod.id)} 
                                  className="mt-3 p-4 rounded-xl bg-growNavy-950 border border-slate-800 space-y-3 text-xs animate-in fade-in"
                                >
                                  <h6 className="font-bold text-white uppercase text-[10px] tracking-wider">
                                    Add New Lesson to "{mod.title}"
                                  </h6>
                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <Input
                                      label="Lesson Title"
                                      placeholder="e.g. Setting up Docker Compose"
                                      value={newLesson.title}
                                      onChange={(e) => setNewLesson({ ...newLesson, title: e.target.value })}
                                      required
                                    />
                                    <Input
                                      label="Duration (seconds)"
                                      type="number"
                                      placeholder="600"
                                      value={newLesson.duration}
                                      onChange={(e) => setNewLesson({ ...newLesson, duration: e.target.value })}
                                    />
                                    <Input
                                      label="Vimeo Video (URL or ID)"
                                      placeholder="e.g. 76979871 or https://vimeo.com/76979871"
                                      value={newLesson.videoId}
                                      onChange={(e) => setNewLesson({ ...newLesson, videoId: e.target.value })}
                                    />
                                  </div>
                                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                      <input
                                        type="checkbox"
                                        checked={newLesson.isPreview}
                                        onChange={(e) => setNewLesson({ ...newLesson, isPreview: e.target.checked })}
                                        className="rounded bg-growNavy-900 border-slate-700 text-growBlue-500"
                                      />
                                      <span className="text-slate-300 font-semibold">Mark as Free Preview Lesson</span>
                                    </label>
                                    <div className="flex items-center gap-2">
                                      <Button 
                                        variant="outline" 
                                        size="xs" 
                                        type="button" 
                                        onClick={() => setActiveModuleForAddLesson(null)}
                                      >
                                        Cancel
                                      </Button>
                                      <Button 
                                        variant="primary" 
                                        size="xs" 
                                        type="submit" 
                                        isLoading={addingLesson}
                                      >
                                        Save Lesson
                                      </Button>
                                    </div>
                                  </div>
                                </form>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Add Module Inline Form */}
                      <div className="pt-4 border-t border-slate-800 space-y-3">
                        <h6 className="font-bold text-white text-xs uppercase tracking-wider">
                          Add New Module to Course
                        </h6>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          <div className="sm:col-span-1">
                            <Input
                              placeholder="e.g. Module 4: Cloud CI/CD"
                              value={newModuleTitle}
                              onChange={(e) => setNewModuleTitle(e.target.value)}
                            />
                          </div>
                          <div className="sm:col-span-1">
                            <Input
                              placeholder="Description (optional)"
                              value={newModuleDescription}
                              onChange={(e) => setNewModuleDescription(e.target.value)}
                            />
                          </div>
                          <div className="sm:col-span-1 flex items-center">
                            <Button
                              variant="primary"
                              size="md"
                              className="w-full justify-center"
                              onClick={() => handleAddModule(course.id)}
                              isLoading={addingModule}
                              disabled={!newModuleTitle.trim()}
                            >
                              Add Module
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. USER MANAGEMENT TAB */}
      {!loading && activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <h3 className="font-bold text-white text-lg">Registered Students & Instructors</h3>
            <div className="w-full sm:w-72">
              <Input
                icon={Search}
                placeholder="Search by name or email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
            </div>
          </div>

          <Card className="p-0 overflow-hidden border border-slate-800">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-xs text-slate-300">
                <thead className="bg-growNavy-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">Student Name</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-4">Account Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4 font-bold text-white">{u.name}</td>
                      <td className="py-3.5 px-4">{u.email}</td>
                      <td className="py-3.5 px-4">
                        <Badge variant={u.role === 'ADMIN' ? 'warning' : 'primary'} size="xs">
                          {u.role}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={u.accountStatus === 'ACTIVE' ? 'success' : 'danger'} size="xs">
                          {u.accountStatus}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {u.role !== 'ADMIN' && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleToggleUser(u.id)}
                          >
                            {u.accountStatus === 'ACTIVE' ? 'Suspend' : 'Activate'}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* 4. PURCHASE MANAGEMENT TAB */}
      {!loading && activeTab === 'purchases' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <h3 className="font-bold text-white text-lg">Transaction & Payment Ledger</h3>
            <div className="w-full sm:w-72">
              <Input
                icon={Search}
                placeholder="Search transactions..."
                value={purchaseSearch}
                onChange={(e) => setPurchaseSearch(e.target.value)}
              />
            </div>
          </div>

          <Card className="p-0 overflow-hidden border border-slate-800">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-xs text-slate-300">
                <thead className="bg-growNavy-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">Student</th>
                    <th className="py-3.5 px-4">Course</th>
                    <th className="py-3.5 px-4">Amount</th>
                    <th className="py-3.5 px-4">Gateway</th>
                    <th className="py-3.5 px-4">Payment ID</th>
                    <th className="py-3.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {purchases.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white">{p.user?.name}</div>
                        <div className="text-[11px] text-slate-500">{p.user?.email}</div>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-200">
                        {p.course?.title}
                      </td>
                      <td className="py-3.5 px-4 font-black text-white">
                        ₹{p.amount?.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-growBlue-400 font-bold">
                        {p.payment?.gateway || 'RAZORPAY'}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-400">
                        {p.payment?.gatewayPaymentId || 'pay_test_verified'}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant="success" size="xs">
                          {p.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ── CREATE COURSE MODAL ────────────────────────────────────── */}
      {isCourseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-growNavy-900 border border-slate-700 max-w-xl w-full rounded-3xl overflow-hidden shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white">Create New Course</h3>
              <button 
                onClick={() => setIsCourseModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCourse} className="space-y-4 text-xs">
              <Input
                label="Course Title"
                placeholder="e.g. Next.js & TypeScript Mastery"
                value={newCourse.title}
                onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                required
              />

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Course Description
                </label>
                <textarea
                  className="w-full bg-growNavy-950/70 border border-slate-800 text-white text-sm rounded-xl p-3 focus:outline-none focus:border-growBlue-500"
                  rows={3}
                  placeholder="Comprehensive description of the curriculum..."
                  value={newCourse.description}
                  onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Original Price (₹)"
                  type="number"
                  placeholder="3999"
                  value={newCourse.price}
                  onChange={(e) => setNewCourse({ ...newCourse, price: e.target.value })}
                  required
                />
                <Input
                  label="Discounted Price (₹)"
                  type="number"
                  placeholder="1999"
                  value={newCourse.discountedPrice}
                  onChange={(e) => setNewCourse({ ...newCourse, discountedPrice: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Category
                  </label>
                  <select
                    className="w-full bg-growNavy-950 border border-slate-800 text-white text-xs font-semibold rounded-xl p-2.5"
                    value={newCourse.category}
                    onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })}
                  >
                    <option value="Web Development">Web Development</option>
                    <option value="Data Science & AI">Data Science & AI</option>
                    <option value="Cloud & DevOps">Cloud & DevOps</option>
                    <option value="Mobile Apps">Mobile Apps</option>
                    <option value="System Design">System Design</option>
                  </select>
                </div>
                <Input
                  label="Estimated Duration"
                  placeholder="35 Hours"
                  value={newCourse.duration}
                  onChange={(e) => setNewCourse({ ...newCourse, duration: e.target.value })}
                />
              </div>

              <Input
                label="Thumbnail Image URL"
                placeholder="https://images.unsplash.com/..."
                value={newCourse.thumbnail}
                onChange={(e) => setNewCourse({ ...newCourse, thumbnail: e.target.value })}
              />

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
                <Button variant="outline" size="sm" type="button" onClick={() => setIsCourseModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" isLoading={creatingCourse}>
                  Create Course
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── EDIT COURSE MODAL ──────────────────────────────────────── */}
      {editingCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-growNavy-900 border border-slate-700 max-w-xl w-full rounded-3xl overflow-hidden shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-growBlue-400" />
                Edit Course Details
              </h3>
              <button 
                onClick={() => setEditingCourse(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditCourse} className="space-y-4 text-xs">
              <Input
                label="Course Title"
                value={editingCourse.title}
                onChange={(e) => setEditingCourse({ ...editingCourse, title: e.target.value })}
                required
              />

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Course Description
                </label>
                <textarea
                  className="w-full bg-growNavy-950/70 border border-slate-800 text-white text-sm rounded-xl p-3 focus:outline-none focus:border-growBlue-500"
                  rows={3}
                  value={editingCourse.description}
                  onChange={(e) => setEditingCourse({ ...editingCourse, description: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Original Price (₹)"
                  type="number"
                  value={editingCourse.price}
                  onChange={(e) => setEditingCourse({ ...editingCourse, price: e.target.value })}
                  required
                />
                <Input
                  label="Discounted Price (₹)"
                  type="number"
                  value={editingCourse.discountedPrice || ''}
                  onChange={(e) => setEditingCourse({ ...editingCourse, discountedPrice: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Category
                  </label>
                  <select
                    className="w-full bg-growNavy-950 border border-slate-800 text-white text-xs font-semibold rounded-xl p-2.5"
                    value={editingCourse.category}
                    onChange={(e) => setEditingCourse({ ...editingCourse, category: e.target.value })}
                  >
                    <option value="Web Development">Web Development</option>
                    <option value="Data Science & AI">Data Science & AI</option>
                    <option value="Cloud & DevOps">Cloud & DevOps</option>
                    <option value="Mobile Apps">Mobile Apps</option>
                    <option value="System Design">System Design</option>
                  </select>
                </div>
                <Input
                  label="Duration"
                  value={editingCourse.duration}
                  onChange={(e) => setEditingCourse({ ...editingCourse, duration: e.target.value })}
                />
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Status
                  </label>
                  <select
                    className="w-full bg-growNavy-950 border border-slate-800 text-white text-xs font-semibold rounded-xl p-2.5"
                    value={editingCourse.status}
                    onChange={(e) => setEditingCourse({ ...editingCourse, status: e.target.value })}
                  >
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="DRAFT">DRAFT</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </div>
              </div>

              <Input
                label="Thumbnail Image URL"
                value={editingCourse.thumbnail || ''}
                onChange={(e) => setEditingCourse({ ...editingCourse, thumbnail: e.target.value })}
              />

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
                <Button variant="outline" size="sm" type="button" onClick={() => setEditingCourse(null)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" icon={Save} isLoading={savingCourse}>
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── DELETE / ARCHIVE CONFIRMATION MODAL ────────────────────── */}
      {courseToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-growNavy-900 border border-slate-700 max-w-md w-full rounded-3xl overflow-hidden shadow-2xl p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center">
                {courseToDelete.purchasesCount > 0 ? (
                  <Archive className="w-5 h-5 text-growAmber-400" />
                ) : (
                  <Trash2 className="w-5 h-5 text-rose-400" />
                )}
              </div>
              <div>
                <h3 className="font-bold text-white text-base">
                  {courseToDelete.purchasesCount > 0 ? 'Archive Course' : 'Delete Course'}
                </h3>
                <span className="text-xs text-slate-400">Confirmation Required</span>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to proceed with <strong className="text-white font-bold">"{courseToDelete.title}"</strong>?
            </p>

            {courseToDelete.purchasesCount > 0 ? (
              <div className="p-3 rounded-xl bg-growAmber-500/10 border border-growAmber-500/30 text-growAmber-300 text-xs space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <Archive className="w-4 h-4" />
                  Preserves Student Purchases
                </p>
                <p className="text-[11px] text-slate-300">
                  This course has <strong className="text-white">{courseToDelete.purchasesCount} verified purchase(s)</strong>. To ensure students continue to have lifetime access to their learning room, the course will be <strong>ARCHIVED</strong> (hidden from public catalog) instead of permanently deleted.
                </p>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                This course has 0 student purchases. It will be <strong>permanently removed</strong> along with all its modules and lessons.
              </div>
            )}

            <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-800">
              <Button variant="outline" size="sm" onClick={() => setCourseToDelete(null)}>
                Cancel
              </Button>
              <Button
                variant={courseToDelete.purchasesCount > 0 ? 'accent' : 'danger'}
                size="sm"
                icon={courseToDelete.purchasesCount > 0 ? Archive : Trash2}
                onClick={handleConfirmDeleteCourse}
                isLoading={deletingCourse}
              >
                {courseToDelete.purchasesCount > 0 ? 'Confirm Archive' : 'Confirm Delete'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
