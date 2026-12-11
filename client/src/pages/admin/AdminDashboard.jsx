import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { adminApi } from '../../services/adminApi';
import { AdminCmsPanel } from '../../components/admin/AdminCmsPanel';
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
  Clock,
  Image as ImageIcon,
  Sliders,
  Eye,
  EyeOff,
  ExternalLink,
  Link as LinkIcon,
  UploadCloud,
  Store,
  Newspaper,
  Gift,
  Mail
} from 'lucide-react';

const COURSE_CATEGORIES = [
  'Web Development',
  'Data Science & AI',
  'Cloud & DevOps',
  'Mobile Apps',
  'System Design',
  'Accounting & Finance',
  'Taxation & GST',
  'SAP & ERP',
  'Microsoft Excel',
  'Microsoft Office',
  'Google Workspace',
  'Data Analytics',
  'SQL & Databases',
  'Artificial Intelligence',
  'Prompt Engineering',
  'AI & Business Automation',
  'Business Management',
  'Project & Operations Management',
  'Inventory & Supply Chain',
  'Sales & Marketing',
  'HR & Payroll',
  'Banking & Financial Services',
  'Investment & Stock Market',
  'Digital Marketing',
  'E-Commerce & Online Business',
  'Video Editing & Animation',
  'Communication & Soft Skills',
  'Career & Job Preparation',
  'Competitive Exams',
  'Industry-Specific Courses',
  'E-Books & Digital Books',
  'Projects & Practical Training',
  'Templates & Resources',
  'Study Materials & Notes',
  'Tests & Assessments',
  'Free Learning & Tutorials',
  'Live Training & Workshops',
  'Certifications'
];

export const AdminDashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const validTabs = ['overview', 'courses', 'slides', 'users', 'purchases', 'digital-store', 'affiliate', 'blog', 'resources', 'newsletter'];
  const tabFromUrl = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(
    validTabs.includes(tabFromUrl) ? tabFromUrl : 'overview'
  );

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && validTabs.includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'overview' ? {} : { tab });
  };
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userSearch, setUserSearch] = useState('');
  const [purchaseSearch, setPurchaseSearch] = useState('');
  const [notification, setNotification] = useState('');
  const [errorNotification, setErrorNotification] = useState('');
  const [dataLoadError, setDataLoadError] = useState('');
  const notifTimerRef = useRef(null);
  const errorTimerRef = useRef(null);

  // Course Creation Modal State
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [newCourse, setNewCourse] = useState({
    title: '',
    description: '',
    price: '',
    discountedPrice: '',
    category: 'Web Development',
    level: 'Beginner',
    instructor: 'Growfinty Team',
    duration: '20 Hours',
    whatYouLearn: '',
    requirements: '',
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

  // ── HERO SLIDER (HOMEPAGE CAROUSEL) STATE ────────────────────────
  const [slides, setSlides] = useState([]);
  const [loadingSlides, setLoadingSlides] = useState(false);
  const [isSlideModalOpen, setIsSlideModalOpen] = useState(false);
  const [editingSlide, setEditingSlide] = useState(null); // slide object or null
  const [slideToDelete, setSlideToDelete] = useState(null);
  const [deletingSlide, setDeletingSlide] = useState(false);
  const [savingSlide, setSavingSlide] = useState(false);
  const [reorderingSlideId, setReorderingSlideId] = useState(null);

  const initialSlideForm = {
    title: '',
    linkUrl: '',
    isActive: true,
    imageFile: null,
    imageUrl: '',
    imagePreview: ''
  };
  const [slideForm, setSlideForm] = useState(initialSlideForm);
  const [slideFormErrors, setSlideFormErrors] = useState({});

  const showNotification = (msg) => {
    if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
    setNotification(msg);
    notifTimerRef.current = setTimeout(() => setNotification(''), 4500);
  };

  const showError = (msg) => {
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    setErrorNotification(msg);
    errorTimerRef.current = setTimeout(() => setErrorNotification(''), 6000);
  };

  const loadData = async () => {
    setLoading(true);
    setDataLoadError('');
    try {
      const results = await Promise.allSettled([
        adminApi.getDashboard(),
        adminApi.getUsers({ search: userSearch }),
        adminApi.getAllCourses(),
        adminApi.getPurchases({ search: purchaseSearch }),
        adminApi.getSlides()
      ]);

      const [statsRes, usersRes, coursesRes, purchasesRes, slidesRes] = results;
      const errors = [];

      if (statsRes.status === 'fulfilled' && statsRes.value?.success) {
        setStats(statsRes.value.stats);
      } else {
        const err = statsRes.reason;
        errors.push(`Overview: ${err?.response?.data?.error?.message || err?.message || 'Failed to load'}`);
      }

      if (usersRes.status === 'fulfilled' && usersRes.value?.success) {
        setUsers(usersRes.value.users || []);
      } else {
        const err = usersRes.reason;
        errors.push(`Users: ${err?.response?.data?.error?.message || err?.message || 'Failed to load'}`);
      }

      if (coursesRes.status === 'fulfilled' && coursesRes.value?.success) {
        setCourses(coursesRes.value.courses || []);
      } else {
        const err = coursesRes.reason;
        errors.push(`Courses: ${err?.response?.data?.error?.message || err?.message || 'Failed to load'}`);
      }

      if (purchasesRes.status === 'fulfilled' && purchasesRes.value?.success) {
        setPurchases(purchasesRes.value.purchases || []);
      } else {
        const err = purchasesRes.reason;
        errors.push(`Purchases: ${err?.response?.data?.error?.message || err?.message || 'Failed to load'}`);
      }

      if (slidesRes.status === 'fulfilled' && slidesRes.value?.success && Array.isArray(slidesRes.value.slides)) {
        setSlides(slidesRes.value.slides);
      } else if (slidesRes.status === 'rejected') {
        const err = slidesRes.reason;
        errors.push(`Hero Slides: ${err?.response?.data?.error?.message || err?.message || 'Failed to load'}`);
      }

      if (errors.length > 0) {
        const msg = errors.length === 5
          ? `Failed to load admin data (${errors[0]}).`
          : `Some admin sections failed to load — ${errors.join(' | ')}`;
        setDataLoadError(msg);
        showError(msg);
      }
    } catch (err) {
      const msg = err?.response?.data?.error?.message || err?.message || 'Failed to load admin data.';
      console.error('Failed to load admin data:', err);
      setDataLoadError(msg);
      showError(msg);
    } finally {
      setLoading(false);
    }
  };

  const loadSlides = async () => {
    setLoadingSlides(true);
    try {
      const data = await adminApi.getSlides();
      if (data.success && Array.isArray(data.slides)) {
        setSlides(data.slides);
      }
    } catch (err) {
      console.error('Failed to load slides:', err);
      showError('Failed to refresh hero slides.');
    } finally {
      setLoadingSlides(false);
    }
  };

  const openAddSlideModal = () => {
    setEditingSlide(null);
    setSlideForm(initialSlideForm);
    setSlideFormErrors({});
    setIsSlideModalOpen(true);
  };

  const openEditSlideModal = (slide) => {
    setEditingSlide(slide);
    setSlideForm({
      title: slide.title || '',
      linkUrl: slide.linkUrl || '',
      isActive: slide.isActive !== false,
      imageFile: null,
      imageUrl: slide.imageUrl || '',
      imagePreview: slide.imageUrl || ''
    });
    setSlideFormErrors({});
    setIsSlideModalOpen(true);
  };

  const closeSlideModal = () => {
    setIsSlideModalOpen(false);
    setEditingSlide(null);
    setSlideForm(initialSlideForm);
    setSlideFormErrors({});
  };

  const validateSlideForm = () => {
    const errs = {};
    if (!slideForm.imageFile && !slideForm.imageUrl.trim() && !editingSlide) {
      errs.image = 'An image file or valid image URL is required.';
    }
    if (slideForm.title.trim().length > 150) {
      errs.title = 'Title cannot exceed 150 characters.';
    }
    if (slideForm.linkUrl.trim()) {
      const url = slideForm.linkUrl.trim();
      const isRelative = url.startsWith('/') && !url.startsWith('//');
      let isAbsolute = false;
      try {
        const parsed = new URL(url);
        isAbsolute = parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {}

      if (!isRelative && !isAbsolute) {
        errs.linkUrl = 'Invalid link URL. Must be an internal path starting with "/" or an external http:// / https:// URL.';
      }
    }
    setSlideFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSlideFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setSlideFormErrors(prev => ({
        ...prev,
        image: 'Invalid file type. Only JPEG, PNG, and WebP images are supported.'
      }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setSlideFormErrors(prev => ({
        ...prev,
        image: 'Image exceeds the 5 MB size limit. Please select a smaller file.'
      }));
      return;
    }

    setSlideFormErrors(prev => {
      const copy = { ...prev };
      delete copy.image;
      return copy;
    });

    const previewUrl = URL.createObjectURL(file);
    setSlideForm(prev => ({
      ...prev,
      imageFile: file,
      imagePreview: previewUrl
    }));
  };

  const handleSaveSlide = async (e) => {
    e.preventDefault();
    if (!validateSlideForm()) return;

    setSavingSlide(true);
    setSlideFormErrors({});
    try {
      const formData = new FormData();
      if (slideForm.imageFile) {
        formData.append('image', slideForm.imageFile);
      } else if (slideForm.imageUrl.trim()) {
        formData.append('imageUrl', slideForm.imageUrl.trim());
      }

      if (slideForm.title.trim()) {
        formData.append('title', slideForm.title.trim());
      }
      if (slideForm.linkUrl.trim()) {
        formData.append('linkUrl', slideForm.linkUrl.trim());
      }
      formData.append('isActive', slideForm.isActive ? 'true' : 'false');

      if (editingSlide) {
        const res = await adminApi.updateSlide(editingSlide.id, formData);
        if (res.success) {
          showNotification('Hero slide updated successfully!');
          closeSlideModal();
          loadSlides();
        }
      } else {
        const res = await adminApi.createSlide(formData);
        if (res.success) {
          showNotification('Hero slide created successfully!');
          closeSlideModal();
          loadSlides();
        }
      }
    } catch (err) {
      // Surface the real server error message; fall back to a helpful prompt
      const serverMsg = err.response?.data?.error?.message;
      const httpStatus = err.response?.status;
      let msg;
      if (serverMsg && serverMsg !== 'An unexpected internal error occurred. Please try again later.') {
        msg = serverMsg;
      } else if (httpStatus === 503) {
        msg = 'Image upload service is not configured on the server. Please add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to your Render environment variables.';
      } else if (httpStatus === 502) {
        msg = 'Cloudinary rejected the upload. Please verify your Cloudinary credentials in Render.';
      } else {
        msg = serverMsg || 'Failed to save hero slide. Check server logs for details.';
      }
      console.error('[SlideUpload] Error:', httpStatus, err.response?.data);
      setSlideFormErrors(prev => ({ ...prev, general: msg }));
    } finally {
      setSavingSlide(false);
    }
  };

  const handleToggleSlideStatus = async (slide) => {
    try {
      const res = await adminApi.toggleSlideStatus(slide.id);
      if (res.success) {
        showNotification(`Slide "${slide.title || 'Untitled'}" is now ${res.slide?.isActive ? 'active' : 'inactive'}.`);
        setSlides(prev => prev.map(s => s.id === slide.id ? { ...s, isActive: !s.isActive } : s));
      }
    } catch (err) {
      showError(err.response?.data?.error?.message || 'Failed to toggle slide status.');
    }
  };

  const handleMoveSlide = async (index, direction) => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= slides.length) return;

    const newSlides = [...slides];
    const temp = newSlides[index];
    newSlides[index] = newSlides[targetIndex];
    newSlides[targetIndex] = temp;

    const updatedWithOrder = newSlides.map((s, idx) => ({ ...s, order: idx + 1 }));
    setSlides(updatedWithOrder);
    setReorderingSlideId(temp.id);

    try {
      const slideIds = updatedWithOrder.map(s => s.id);
      const res = await adminApi.reorderSlides(slideIds);
      if (res.success) {
        showNotification('Hero slides reordered successfully!');
      }
    } catch (err) {
      showError('Failed to save slide order. Reverting...');
      loadSlides();
    } finally {
      setReorderingSlideId(null);
    }
  };

  const handleConfirmDeleteSlide = async () => {
    if (!slideToDelete) return;
    setDeletingSlide(true);
    try {
      const res = await adminApi.deleteSlide(slideToDelete.id);
      if (res.success) {
        showNotification(res.message || 'Hero slide deleted successfully.');
        setSlideToDelete(null);
        loadSlides();
      }
    } catch (err) {
      showError(err.response?.data?.error?.message || 'Failed to delete hero slide.');
    } finally {
      setDeletingSlide(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, userSearch || purchaseSearch ? 300 : 0);
    return () => clearTimeout(timer);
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

  const splitLines = (val) =>
    Array.isArray(val)
      ? val.map((s) => String(s).trim()).filter(Boolean)
      : String(val || '')
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setCreatingCourse(true);
    try {
      const payload = {
        ...newCourse,
        whatYouLearn: splitLines(newCourse.whatYouLearn),
        requirements: splitLines(newCourse.requirements)
      };
      const data = await adminApi.createCourse(payload);
      if (data.success) {
        showNotification('Course created successfully!');
        setIsCourseModalOpen(false);
        setNewCourse({
          title: '',
          description: '',
          price: '',
          discountedPrice: '',
          category: 'Web Development',
          level: 'Beginner',
          instructor: 'Growfinty Team',
          duration: '20 Hours',
          whatYouLearn: '',
          requirements: '',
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
      price: course.price ?? '',
      discountedPrice: course.discountedPrice ?? '',
      category: course.category || 'Web Development',
      level: course.level || 'Beginner',
      instructor: course.instructor || 'Growfinty Team',
      duration: course.duration || '20 Hours',
      whatYouLearn: Array.isArray(course.whatYouLearn) ? course.whatYouLearn.join('\n') : '',
      requirements: Array.isArray(course.requirements) ? course.requirements.join('\n') : '',
      thumbnail: course.thumbnail || '',
      status: course.status || 'DRAFT'
    });
  };

  const handleSaveEditCourse = async (e) => {
    e.preventDefault();
    if (!editingCourse) return;
    setSavingCourse(true);
    try {
      const payload = {
        ...editingCourse,
        whatYouLearn: splitLines(editingCourse.whatYouLearn),
        requirements: splitLines(editingCourse.requirements)
      };
      const data = await adminApi.updateCourse(editingCourse.id, payload);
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
            Growfinty Administration
          </h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={loadData}
            icon={RefreshCw}
          >
            Refresh Data
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            icon={ImageIcon}
            onClick={() => handleTabChange('slides')}
            className={activeTab === 'slides' ? 'border-growBlue-500 text-growBlue-400 bg-growBlue-500/10' : ''}
          >
            Hero Slider ({slides.length})
          </Button>
          <Button 
            variant="secondary" 
            size="sm" 
            icon={Plus}
            onClick={openAddSlideModal}
          >
            Upload Slide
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
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 overflow-x-auto scrollbar-none">
        <button
          onClick={() => handleTabChange('overview')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap border ${
            activeTab === 'overview'
              ? 'bg-growBlue-600 text-white shadow-md border-growBlue-500'
              : 'text-slate-600 dark:text-slate-400 bg-slate-100/80 dark:bg-growNavy-900/60 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/80'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Overview & KPIs</span>
        </button>

        <button
          onClick={() => handleTabChange('courses')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap border ${
            activeTab === 'courses'
              ? 'bg-growBlue-600 text-white shadow-md border-growBlue-500'
              : 'text-slate-600 dark:text-slate-400 bg-slate-100/80 dark:bg-growNavy-900/60 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/80'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Course Studio ({courses.length})</span>
        </button>

        <button
          onClick={() => handleTabChange('slides')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap border ${
            activeTab === 'slides'
              ? 'bg-growBlue-600 text-white shadow-md border-growBlue-500 ring-2 ring-growBlue-500/20'
              : 'text-slate-700 dark:text-slate-300 bg-growBlue-50/60 dark:bg-growNavy-900/60 border-growBlue-200 dark:border-slate-800 hover:text-growBlue-600 dark:hover:text-white hover:bg-growBlue-100/80 dark:hover:bg-slate-800/80'
          }`}
        >
          <ImageIcon className="w-4 h-4 text-growBlue-500 dark:text-growBlue-400" />
          <span className="font-extrabold">Hero Slider Studio</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
            activeTab === 'slides'
              ? 'bg-white text-growBlue-700'
              : 'bg-growBlue-500/15 text-growBlue-700 dark:text-growBlue-300 border border-growBlue-500/30'
          }`}>
            {slides.length}
          </span>
        </button>

        <button
          onClick={() => handleTabChange('users')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap border ${
            activeTab === 'users'
              ? 'bg-growBlue-600 text-white shadow-md border-growBlue-500'
              : 'text-slate-600 dark:text-slate-400 bg-slate-100/80 dark:bg-growNavy-900/60 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/80'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Directory ({users.length})</span>
        </button>

        <button
          onClick={() => handleTabChange('purchases')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap border ${
            activeTab === 'purchases'
              ? 'bg-growBlue-600 text-white shadow-md border-growBlue-500'
              : 'text-slate-600 dark:text-slate-400 bg-slate-100/80 dark:bg-growNavy-900/60 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/80'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Purchases & Revenue ({purchases.length})</span>
        </button>

        {[
          { id: 'digital-store', label: 'Digital Store', icon: Store },
          { id: 'affiliate', label: 'Affiliate Hub', icon: LinkIcon },
          { id: 'blog', label: 'Blog CMS', icon: Newspaper },
          { id: 'resources', label: 'Free Resources', icon: Gift },
          { id: 'newsletter', label: 'Newsletter', icon: Mail },
        ].map((t) => {
          const TabIcon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => handleTabChange(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap border ${
                activeTab === t.id
                  ? 'bg-growBlue-600 text-white shadow-md border-growBlue-500'
                  : 'text-slate-600 dark:text-slate-400 bg-slate-100/80 dark:bg-growNavy-900/60 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/80'
              }`}
            >
              <TabIcon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {loading && (
        <div className="py-20 flex flex-col items-center justify-center gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-growBlue-400" />
          <span className="text-xs text-slate-400">Loading admin data...</span>
        </div>
      )}

      {/* 1. OVERVIEW TAB */}
      {!loading && activeTab === 'overview' && dataLoadError && !stats && (
        <Card className="p-8 text-center space-y-3 border border-rose-500/30 bg-rose-500/5">
          <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
          <h3 className="text-base font-bold text-white">Unable to Load Admin Statistics</h3>
          <p className="text-xs text-rose-300 max-w-md mx-auto">{dataLoadError}</p>
          <Button variant="outline" size="sm" icon={RefreshCw} onClick={loadData}>
            Retry Loading Data
          </Button>
        </Card>
      )}
      {!loading && activeTab === 'overview' && stats && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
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

            <Card 
              className="p-5 border-l-4 border-l-cyan-400 space-y-2 cursor-pointer hover:border-cyan-300 transition group"
              onClick={() => handleTabChange('slides')}
            >
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>Hero Slider</span>
                <ImageIcon className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
              </span>
              <div className="text-2xl sm:text-3xl font-black text-white">
                {slides.length}
              </div>
              <span className="text-[11px] text-cyan-400 font-semibold flex items-center justify-between">
                <span>{slides.filter(s => s.isActive).length} active</span>
                <span className="text-slate-400 group-hover:text-cyan-300">Manage →</span>
              </span>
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

          {/* Quick Hero Slider Studio Preview on Overview */}
          <Card className="p-6 space-y-4 border border-slate-200 dark:border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-growBlue-500/10 border border-growBlue-500/20 flex items-center justify-center text-growBlue-500 dark:text-growBlue-400">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                    Homepage Hero Slider ({slides.length} slides)
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {slides.filter(s => s.isActive).length} active on the public homepage carousel
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="xs" 
                  icon={Plus} 
                  onClick={openAddSlideModal}
                >
                  Upload Slide
                </Button>
                <Button 
                  variant="secondary" 
                  size="xs" 
                  onClick={() => handleTabChange('slides')}
                >
                  Open Studio →
                </Button>
              </div>
            </div>

            {slides.length === 0 ? (
              <div className="text-center py-8 px-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No promotional slides uploaded yet. The homepage will display its default banner.
                </p>
                <Button variant="primary" size="xs" icon={Plus} onClick={openAddSlideModal}>
                  Upload First Slide
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {slides.map((s, idx) => (
                  <div
                    key={s.id}
                    onClick={() => handleTabChange('slides')}
                    className="group relative aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-slate-800 cursor-pointer hover:border-growBlue-500 transition shadow-sm"
                    title={s.title || `Slide #${idx + 1}`}
                  >
                    <img 
                      src={s.imageUrl} 
                      alt={s.title || `Slide #${idx + 1}`} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform" 
                      loading="lazy"
                    />
                    <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 backdrop-blur-sm text-[9px] font-black text-white border border-white/10">
                      #{idx + 1}
                    </div>
                    <div className="absolute bottom-1.5 right-1.5">
                      <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold backdrop-blur-sm ${
                        s.isActive ? 'bg-emerald-500/80 text-white' : 'bg-slate-700/80 text-slate-300'
                      }`}>
                        {s.isActive ? 'Active' : 'Off'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* 2. COURSE & CURRICULUM MANAGEMENT TAB */}
      {!loading && activeTab === 'courses' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-white text-lg">Course & Curriculum Studio</h3>
              <p className="text-xs text-slate-400">
                Manage metadata, edit syllabus, and reorder lessons for all Growfinty courses.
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

      {/* 2.5 HERO SLIDER MANAGEMENT TAB */}
      {!loading && activeTab === 'slides' && (
        <div className="space-y-6">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 dark:text-white text-lg">Homepage Hero Slider Studio</h3>
                <Badge variant="primary" size="xs">
                  Public Banner Carousel
                </Badge>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Upload, edit, reorder, link, and toggle promotional slides and banners displayed on the public homepage.
              </p>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <Button
                variant="outline"
                size="sm"
                icon={RefreshCw}
                onClick={loadSlides}
                isLoading={loadingSlides}
                className="w-full sm:w-auto"
              >
                Refresh
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={openAddSlideModal}
                className="w-full sm:w-auto shadow-md shadow-growBlue-600/20"
              >
                Add New Slide
              </Button>
            </div>
          </div>

          {/* Info / Specifications Banner */}
          <div className="p-4 rounded-2xl bg-slate-100 dark:bg-growNavy-900/90 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-growBlue-500/10 border border-growBlue-500/30 flex items-center justify-center text-growBlue-500 dark:text-growBlue-400 flex-shrink-0 mt-0.5">
                <Sliders className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <p className="font-semibold text-slate-900 dark:text-white">Recommended Banner Specifications</p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Optimal aspect ratios: <strong className="text-slate-800 dark:text-slate-200">16:9</strong> (1920×1080) or <strong className="text-slate-800 dark:text-slate-200">21:9</strong> (2560×1080). Supported formats: <strong className="text-slate-800 dark:text-slate-200">JPEG, PNG, WebP</strong> up to <strong className="text-slate-800 dark:text-slate-200">5 MB</strong>. Images are automatically optimized and served via Cloudinary.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0 text-[11px] text-slate-500 font-mono">
              <span className="w-2 h-2 rounded-full bg-growGreen-500 animate-pulse" />
              <span>{slides.filter(s => s.isActive).length} Active / {slides.length} Total</span>
            </div>
          </div>

          {/* Slide List */}
          {slides.length === 0 ? (
            <Card className="p-12 text-center space-y-4 border border-dashed border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-growNavy-900/40">
              <div className="w-16 h-16 rounded-3xl bg-growBlue-500/10 border border-growBlue-500/20 flex items-center justify-center text-growBlue-500 dark:text-growBlue-400 mx-auto">
                <ImageIcon className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-bold text-slate-900 dark:text-white">No Hero Slides Yet</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
                  Get started by adding your first slide banner. It will automatically rotate on the public Growfinty homepage.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={openAddSlideModal}
              >
                Upload First Slide
              </Button>
            </Card>
          ) : (
            <div className="space-y-4">
              {slides.map((slide, index) => {
                const isFirst = index === 0;
                const isLast = index === slides.length - 1;
                const isReorderingThis = reorderingSlideId === slide.id;

                return (
                  <Card
                    key={slide.id}
                    className={`p-4 sm:p-5 border transition-all duration-200 ${
                      slide.isActive
                        ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-growNavy-900/90 shadow-lg'
                        : 'border-slate-200/80 dark:border-slate-800/60 bg-slate-50/70 dark:bg-growNavy-950/70 opacity-75'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
                      {/* Left: Image Preview + Metadata */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full lg:w-auto">
                        {/* Thumbnail */}
                        <div className="relative w-full sm:w-52 aspect-video rounded-xl overflow-hidden bg-slate-100 dark:bg-growNavy-950 border border-slate-200 dark:border-slate-800 flex-shrink-0 group">
                          {slide.imageUrl ? (
                            <img
                              src={slide.imageUrl}
                              alt={slide.title || `Slide ${index + 1}`}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400">
                              <ImageIcon className="w-8 h-8" />
                            </div>
                          )}

                          {/* Order Badge Overlay */}
                          <div className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-black/75 backdrop-blur-md text-[10px] font-extrabold text-white border border-white/10 shadow">
                            #{index + 1}
                          </div>

                          {/* Active Indicator Overlay */}
                          <div className="absolute top-2 right-2">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold backdrop-blur-md ${
                                slide.isActive
                                  ? 'bg-emerald-500/90 text-white shadow-sm'
                                  : 'bg-slate-800/85 text-slate-300'
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${slide.isActive ? 'bg-white animate-pulse' : 'bg-slate-400'}`} />
                              {slide.isActive ? 'Active' : 'Disabled'}
                            </span>
                          </div>
                        </div>

                        {/* Slide Details */}
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold text-slate-900 dark:text-white text-sm line-clamp-1">
                              {slide.title ? slide.title : <span className="text-slate-500 italic">Untitled Slide</span>}
                            </h4>
                          </div>

                          {/* Link URL Display */}
                          <div className="flex items-center gap-1.5 text-xs">
                            {slide.linkUrl ? (
                              <a
                                href={slide.linkUrl}
                                target={slide.linkUrl.startsWith('http') ? '_blank' : '_self'}
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-growBlue-600 dark:text-growBlue-400 hover:underline max-w-md truncate font-mono text-[11px]"
                              >
                                <LinkIcon className="w-3.5 h-3.5 flex-shrink-0" />
                                <span className="truncate">{slide.linkUrl}</span>
                                {slide.linkUrl.startsWith('http') && <ExternalLink className="w-3 h-3 flex-shrink-0" />}
                              </a>
                            ) : (
                              <span className="text-[11px] text-slate-500 flex items-center gap-1">
                                <LinkIcon className="w-3 h-3 text-slate-400" />
                                <span>No clickable link (Visual only)</span>
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                            <span>Order position: <strong className="text-slate-700 dark:text-slate-300">{slide.order ?? (index + 1)}</strong></span>
                            {slide.createdAt && (
                              <span>Created: {new Date(slide.createdAt).toLocaleDateString()}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right: Controls & Actions */}
                      <div className="flex items-center gap-2 w-full lg:w-auto justify-end border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-200 dark:border-slate-800/60">
                        {/* Reorder Buttons */}
                        <div className="flex items-center bg-slate-100 dark:bg-growNavy-950 border border-slate-200 dark:border-slate-800 rounded-xl p-1 gap-1">
                          <button
                            type="button"
                            onClick={() => handleMoveSlide(index, 'up')}
                            disabled={isFirst || isReorderingThis}
                            title="Move slide up"
                            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveSlide(index, 'down')}
                            disabled={isLast || isReorderingThis}
                            title="Move slide down"
                            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent transition"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Toggle Active / Inactive Button */}
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={slide.isActive ? EyeOff : Eye}
                          onClick={() => handleToggleSlideStatus(slide)}
                          className={slide.isActive ? 'text-slate-600 dark:text-slate-400 hover:text-growAmber-600 dark:hover:text-growAmber-400' : 'text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400'}
                          title={slide.isActive ? 'Hide from homepage' : 'Show on homepage'}
                        >
                          <span className="hidden sm:inline">{slide.isActive ? 'Disable' : 'Enable'}</span>
                        </Button>

                        {/* Edit Button */}
                        <Button
                          variant="outline"
                          size="sm"
                          icon={Edit2}
                          onClick={() => openEditSlideModal(slide)}
                          title="Edit slide"
                        >
                          <span className="hidden sm:inline">Edit</span>
                        </Button>

                        {/* Delete Button */}
                        <Button
                          variant="danger"
                          size="sm"
                          icon={Trash2}
                          onClick={() => setSlideToDelete(slide)}
                          title="Delete slide"
                        />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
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

      {/* ── NEW CMS TABS ────────────────────────────────────────────── */}
      {!loading && ['digital-store', 'affiliate', 'blog', 'resources', 'newsletter'].includes(activeTab) && (
        <AdminCmsPanel activeTab={activeTab} />
      )}

      {/* ── CREATE COURSE MODAL ────────────────────────────────────── */}
      {isCourseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-growNavy-900 border border-slate-700 max-w-xl w-full rounded-3xl overflow-hidden shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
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
                    {COURSE_CATEGORIES.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
                <Input
                  label="Estimated Duration"
                  placeholder="35 Hours"
                  value={newCourse.duration}
                  onChange={(e) => setNewCourse({ ...newCourse, duration: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Level
                  </label>
                  <select
                    className="w-full bg-growNavy-950 border border-slate-800 text-white text-xs font-semibold rounded-xl p-2.5"
                    value={newCourse.level}
                    onChange={(e) => setNewCourse({ ...newCourse, level: e.target.value })}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <Input
                  label="Instructor"
                  placeholder="Growfinty Team"
                  value={newCourse.instructor}
                  onChange={(e) => setNewCourse({ ...newCourse, instructor: e.target.value })}
                />
              </div>

              <Input
                label="Thumbnail Image URL"
                placeholder="https://images.unsplash.com/..."
                value={newCourse.thumbnail}
                onChange={(e) => setNewCourse({ ...newCourse, thumbnail: e.target.value })}
              />

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  What You Will Learn (one per line)
                </label>
                <textarea
                  className="w-full bg-growNavy-950/70 border border-slate-800 text-white text-xs rounded-xl p-3 focus:outline-none focus:border-growBlue-500"
                  rows={3}
                  placeholder="Build automated MIS dashboards&#10;Master Power Query & Pivot Tables"
                  value={newCourse.whatYouLearn}
                  onChange={(e) => setNewCourse({ ...newCourse, whatYouLearn: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Requirements (one per line)
                </label>
                <textarea
                  className="w-full bg-growNavy-950/70 border border-slate-800 text-white text-xs rounded-xl p-3 focus:outline-none focus:border-growBlue-500"
                  rows={2}
                  placeholder="Basic computer knowledge&#10;Microsoft Excel 2016 or later"
                  value={newCourse.requirements}
                  onChange={(e) => setNewCourse({ ...newCourse, requirements: e.target.value })}
                />
              </div>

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
          <div className="bg-growNavy-900 border border-slate-700 max-w-xl w-full rounded-3xl overflow-hidden shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Category
                  </label>
                  <select
                    className="w-full bg-growNavy-950 border border-slate-800 text-white text-xs font-semibold rounded-xl p-2.5"
                    value={editingCourse.category}
                    onChange={(e) => setEditingCourse({ ...editingCourse, category: e.target.value })}
                  >
                    {!COURSE_CATEGORIES.includes(editingCourse.category) && (
                      <option value={editingCourse.category}>{editingCourse.category}</option>
                    )}
                    {COURSE_CATEGORIES.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Level
                  </label>
                  <select
                    className="w-full bg-growNavy-950 border border-slate-800 text-white text-xs font-semibold rounded-xl p-2.5"
                    value={editingCourse.level || 'Beginner'}
                    onChange={(e) => setEditingCourse({ ...editingCourse, level: e.target.value })}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <Input
                  label="Instructor"
                  value={editingCourse.instructor || ''}
                  onChange={(e) => setEditingCourse({ ...editingCourse, instructor: e.target.value })}
                />
              </div>

              <Input
                label="Thumbnail Image URL"
                value={editingCourse.thumbnail || ''}
                onChange={(e) => setEditingCourse({ ...editingCourse, thumbnail: e.target.value })}
              />

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  What You Will Learn (one per line)
                </label>
                <textarea
                  className="w-full bg-growNavy-950/70 border border-slate-800 text-white text-xs rounded-xl p-3 focus:outline-none focus:border-growBlue-500"
                  rows={3}
                  placeholder="One learning outcome per line"
                  value={editingCourse.whatYouLearn || ''}
                  onChange={(e) => setEditingCourse({ ...editingCourse, whatYouLearn: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Requirements (one per line)
                </label>
                <textarea
                  className="w-full bg-growNavy-950/70 border border-slate-800 text-white text-xs rounded-xl p-3 focus:outline-none focus:border-growBlue-500"
                  rows={2}
                  placeholder="One prerequisite per line"
                  value={editingCourse.requirements || ''}
                  onChange={(e) => setEditingCourse({ ...editingCourse, requirements: e.target.value })}
                />
              </div>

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

      {/* ── ADD / EDIT HERO SLIDE MODAL ────────────────────────────── */}
      {isSlideModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-growNavy-900 border border-slate-200 dark:border-slate-700 max-w-xl w-full rounded-3xl overflow-hidden shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-growBlue-500 dark:text-growBlue-400" />
                {editingSlide ? 'Edit Hero Slide' : 'Add New Hero Slide'}
              </h3>
              <button
                type="button"
                onClick={closeSlideModal}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Error Message Alert */}
            {slideFormErrors.general && (
              <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{slideFormErrors.general}</span>
              </div>
            )}

            <form onSubmit={handleSaveSlide} className="space-y-4 text-xs">
              {/* Image Upload Zone */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Slide Banner Image <span className="text-rose-500">*</span>
                </label>

                {/* Live Preview Box if image exists */}
                {slideForm.imagePreview ? (
                  <div className="relative rounded-2xl overflow-hidden aspect-video bg-slate-900 border border-slate-300 dark:border-slate-700 group">
                    <img
                      src={slideForm.imagePreview}
                      alt="Banner Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-growBlue-600 hover:bg-growBlue-500 text-white font-bold text-xs transition shadow-lg flex items-center gap-1.5">
                        <UploadCloud className="w-4 h-4" />
                        Change File
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleSlideFileChange}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setSlideForm(prev => ({ ...prev, imageFile: null, imageUrl: '', imagePreview: '' }))}
                        className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition shadow-lg flex items-center gap-1.5"
                      >
                        <Trash2 className="w-4 h-4" />
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-growBlue-500/60 rounded-2xl bg-slate-50 dark:bg-growNavy-950/60 hover:bg-slate-100 dark:hover:bg-growNavy-950 cursor-pointer transition text-center group">
                    <div className="w-12 h-12 rounded-2xl bg-growBlue-500/10 border border-growBlue-500/20 flex items-center justify-center text-growBlue-500 dark:text-growBlue-400 group-hover:scale-110 transition-transform mb-2">
                      <UploadCloud className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-semibold text-slate-800 dark:text-white">
                      Click to upload banner image
                    </span>
                    <span className="text-[11px] text-slate-500 mt-1">
                      JPEG, PNG, or WebP up to 5 MB (Recommended: 1920×1080)
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleSlideFileChange}
                      className="hidden"
                    />
                  </label>
                )}

                {slideFormErrors.image && (
                  <p className="text-rose-500 text-xs flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {slideFormErrors.image}
                  </p>
                )}

                {/* Alternative URL Input */}
                <div className="pt-2">
                  <Input
                    label="Or Provide Image URL (Optional)"
                    placeholder="https://images.unsplash.com/... or https://res.cloudinary.com/..."
                    value={slideForm.imageUrl}
                    onChange={(e) => {
                      const url = e.target.value;
                      setSlideForm(prev => ({
                        ...prev,
                        imageUrl: url,
                        imagePreview: prev.imageFile ? prev.imagePreview : url
                      }));
                    }}
                  />
                </div>
              </div>

              {/* Title Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Slide Headline / Title <span className="text-slate-500 font-normal">(optional)</span>
                  </label>
                  <span className={`text-[10px] ${slideForm.title.length > 150 ? 'text-rose-500 font-bold' : 'text-slate-400'}`}>
                    {slideForm.title.length}/150
                  </span>
                </div>
                <input
                  type="text"
                  placeholder="e.g. Master In-Demand Technical Skills Through Action"
                  value={slideForm.title}
                  maxLength={150}
                  onChange={(e) => setSlideForm({ ...slideForm, title: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-growNavy-950/70 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-growBlue-500 placeholder:text-slate-400 dark:placeholder:text-slate-600 transition"
                />
                {slideFormErrors.title && (
                  <p className="text-rose-500 text-xs flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {slideFormErrors.title}
                  </p>
                )}
              </div>

              {/* Destination Link Input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Clickable Destination Link <span className="text-slate-500 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. /courses/fullstack-web-development-bootcamp or https://..."
                  value={slideForm.linkUrl}
                  onChange={(e) => setSlideForm({ ...slideForm, linkUrl: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-growNavy-950/70 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-growBlue-500 placeholder:text-slate-400 dark:placeholder:text-slate-600 transition font-mono text-xs"
                />
                <p className="text-[11px] text-slate-500">
                  Use internal paths starting with <code className="text-growBlue-600 dark:text-growBlue-300">/courses/...</code> or external URLs starting with <code className="text-growBlue-600 dark:text-growBlue-300">https://...</code>.
                </p>
                {slideFormErrors.linkUrl && (
                  <p className="text-rose-500 text-xs flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {slideFormErrors.linkUrl}
                  </p>
                )}
              </div>

              {/* Active Toggle Checkbox */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-growNavy-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white text-xs block">Active Status</span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Display this slide in the public homepage carousel immediately upon saving.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={slideForm.isActive}
                  onChange={(e) => setSlideForm({ ...slideForm, isActive: e.target.checked })}
                  className="w-4 h-4 rounded text-growBlue-600 bg-white dark:bg-growNavy-900 border-slate-300 dark:border-slate-700 focus:ring-growBlue-500 cursor-pointer"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-200 dark:border-slate-800">
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={closeSlideModal}
                  disabled={savingSlide}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  isLoading={savingSlide}
                >
                  {editingSlide ? 'Save Changes' : 'Upload & Create Slide'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── DELETE HERO SLIDE CONFIRMATION MODAL ───────────────────── */}
      {slideToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-growNavy-900 border border-slate-200 dark:border-slate-700 max-w-md w-full rounded-3xl overflow-hidden shadow-2xl p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-500">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-rose-500" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">Delete Hero Slide</h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">Permanent Action</span>
              </div>
            </div>

            {/* Thumbnail Preview in confirmation */}
            {slideToDelete.imageUrl && (
              <div className="rounded-xl overflow-hidden aspect-video border border-slate-200 dark:border-slate-800 bg-slate-900">
                <img
                  src={slideToDelete.imageUrl}
                  alt={slideToDelete.title || 'Slide to delete'}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              Are you sure you want to permanently delete this slide?
              {slideToDelete.title && (
                <span className="block mt-1 font-semibold text-slate-900 dark:text-white">"{slideToDelete.title}"</span>
              )}
            </p>

            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs">
              This slide will be removed from the homepage carousel and its image will be safely deleted from Cloudinary.
            </div>

            <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-200 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSlideToDelete(null)}
                disabled={deletingSlide}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                icon={Trash2}
                onClick={handleConfirmDeleteSlide}
                isLoading={deletingSlide}
              >
                Confirm Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
