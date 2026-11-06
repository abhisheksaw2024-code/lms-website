import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/adminApi';
import { courseApi } from '../../services/courseApi';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { 
  Users, 
  BookOpen, 
  CreditCard, 
  TrendingUp, 
  ShieldAlert, 
  Plus, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  Eye, 
  EyeOff, 
  ToggleLeft, 
  ToggleRight,
  Layers,
  Video,
  FileText,
  DollarSign,
  Loader2,
  RefreshCw,
  X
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

  // Lesson Creation State
  const [selectedCourseForLesson, setSelectedCourseForLesson] = useState(null);
  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [newLesson, setNewLesson] = useState({
    moduleId: '',
    title: '',
    description: '',
    duration: 600,
    isPreview: false,
    videoId: 'sample-video-id',
    videoProvider: 'BUNNY_STREAM'
  });

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 4000);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsData, usersData, coursesData, purchasesData] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.getUsers({ search: userSearch }),
        courseApi.getCourses(),
        adminApi.getPurchases({ search: purchaseSearch })
      ]);

      if (statsData.success) setStats(statsData.stats);
      if (usersData.success) setUsers(usersData.users);
      if (coursesData.success) setCourses(coursesData.courses);
      if (purchasesData.success) setPurchases(purchasesData.purchases);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [userSearch, purchaseSearch]);

  const handleToggleUser = async (userId) => {
    try {
      const data = await adminApi.toggleUserStatus(userId);
      if (data.success) {
        showNotification(data.message);
        loadData();
      }
    } catch (err) {
      alert('Failed to update user status.');
    }
  };

  const handleToggleCoursePublish = async (courseId) => {
    try {
      const data = await adminApi.toggleCoursePublish(courseId);
      if (data.success) {
        showNotification(data.message);
        loadData();
      }
    } catch (err) {
      alert('Failed to toggle course status.');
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
      alert(err.response?.data?.error?.message || 'Failed to create course');
    } finally {
      setCreatingCourse(false);
    }
  };

  const handleAddModule = async (courseId) => {
    if (!newModuleTitle) return;
    try {
      const data = await adminApi.addModule(courseId, { title: newModuleTitle });
      if (data.success) {
        showNotification('Module added to course!');
        setNewModuleTitle('');
        loadData();
      }
    } catch (err) {
      alert('Failed to add module.');
    }
  };

  const handleAddLesson = async (e) => {
    e.preventDefault();
    if (!newLesson.moduleId || !newLesson.title) {
      alert('Please select a module and enter a lesson title.');
      return;
    }
    try {
      const data = await adminApi.addLesson(newLesson.moduleId, newLesson);
      if (data.success) {
        showNotification('Lesson added successfully!');
        setNewLesson({
          moduleId: '',
          title: '',
          description: '',
          duration: 600,
          isPreview: false,
          videoId: 'sample-video-id',
          videoProvider: 'BUNNY_STREAM'
        });
        loadData();
      }
    } catch (err) {
      alert('Failed to add lesson.');
    }
  };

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

      {/* Notification Banner */}
      {notification && (
        <div className="p-4 rounded-xl bg-growGreen-500/15 border border-growGreen-500/30 text-growGreen-300 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4" />
          <span>{notification}</span>
        </div>
      )}

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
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
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'courses'
              ? 'bg-growBlue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Course Management ({courses.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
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
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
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
          {/* KPI Metrics Grid */}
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
                {stats?.totalCourses || courses.length || 0}
              </div>
              <span className="text-[11px] text-slate-400">Visible on public catalog</span>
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

          {/* Recent Registrations & Recent Purchases Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Students */}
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

            {/* Recent Purchases */}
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

      {/* 2. COURSE MANAGEMENT TAB */}
      {!loading && activeTab === 'courses' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-lg">Curriculum & Course Studio</h3>
            <Button variant="primary" size="sm" icon={Plus} onClick={() => setIsCourseModalOpen(true)}>
              Add New Course
            </Button>
          </div>

          <div className="space-y-4">
            {courses.map((course) => (
              <Card key={course.id} className="p-5 space-y-4 border border-slate-800 bg-growNavy-900/90">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-12 rounded-lg bg-growNavy-950 overflow-hidden flex-shrink-0">
                      {course.thumbnail ? (
                        <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-600">
                          <BookOpen className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-white text-base">{course.title}</h4>
                        <Badge variant={course.status === 'PUBLISHED' ? 'success' : 'warning'} size="xs">
                          {course.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-1">{course.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                    <span className="font-black text-white text-base">
                      ₹{(course.discountedPrice || course.price).toLocaleString('en-IN')}
                    </span>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleToggleCoursePublish(course.id)}
                    >
                      {course.status === 'PUBLISHED' ? 'Unpublish' : 'Publish Course'}
                    </Button>
                  </div>
                </div>

                {/* Modules & Lessons Management Toggle */}
                <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">
                    Category: <strong className="text-slate-200">{course.category}</strong> • Duration: <strong className="text-slate-200">{course.duration || 'Self-paced'}</strong>
                  </span>
                  <button 
                    onClick={() => setSelectedCourseForLesson(selectedCourseForLesson === course.id ? null : course.id)}
                    className="text-growBlue-400 hover:underline font-bold"
                  >
                    {selectedCourseForLesson === course.id ? 'Close Curriculum Editor' : 'Manage Modules & Lessons'}
                  </button>
                </div>

                {/* Inline Curriculum Editor */}
                {selectedCourseForLesson === course.id && (
                  <div className="mt-4 p-5 rounded-xl bg-growNavy-950/80 border border-slate-800 space-y-4">
                    <h5 className="font-bold text-white text-xs uppercase tracking-wider">
                      Add Curriculum Module to "{course.title}"
                    </h5>

                    <div className="flex items-center gap-2">
                      <Input
                        placeholder="e.g. Module 3: Docker & Production Setup"
                        value={newModuleTitle}
                        onChange={(e) => setNewModuleTitle(e.target.value)}
                      />
                      <Button variant="primary" size="sm" onClick={() => handleAddModule(course.id)}>
                        Add Module
                      </Button>
                    </div>

                    <div className="pt-4 border-t border-slate-800/80">
                      <h5 className="font-bold text-white text-xs uppercase tracking-wider mb-3">
                        Attach Lesson Video
                      </h5>
                      <form onSubmit={handleAddLesson} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <Input
                          label="Module ID"
                          placeholder="mod-1"
                          value={newLesson.moduleId}
                          onChange={(e) => setNewLesson({ ...newLesson, moduleId: e.target.value })}
                          required
                        />
                        <Input
                          label="Lesson Title"
                          placeholder="e.g. Setting up Docker Compose"
                          value={newLesson.title}
                          onChange={(e) => setNewLesson({ ...newLesson, title: e.target.value })}
                          required
                        />
                        <Input
                          label="Video ID / GUID"
                          placeholder="e.g. b-stream-123456"
                          value={newLesson.videoId}
                          onChange={(e) => setNewLesson({ ...newLesson, videoId: e.target.value })}
                        />
                        <div className="flex items-center gap-2 pt-6">
                          <input
                            type="checkbox"
                            id="isPreview"
                            checked={newLesson.isPreview}
                            onChange={(e) => setNewLesson({ ...newLesson, isPreview: e.target.checked })}
                            className="rounded bg-growNavy-950 border-slate-700 text-growBlue-500"
                          />
                          <label htmlFor="isPreview" className="text-slate-300 font-semibold">
                            Mark as Free Preview Lesson
                          </label>
                        </div>
                        <div className="sm:col-span-2 pt-2">
                          <Button type="submit" variant="secondary" size="sm">
                            Save Lesson
                          </Button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </Card>
            ))}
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
              <table className="w-full text-left text-xs text-slate-300">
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
              <table className="w-full text-left text-xs text-slate-300">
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

      {/* CREATE COURSE MODAL */}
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
    </div>
  );
};

