import { prisma } from '../config/db.js';
import { courseService } from './courseService.js';
import crypto from 'crypto';

// In-memory fallback purchases for dev/testing when PostgreSQL is not yet running
let memoryPurchases = [
  {
    id: 'pur-1',
    userId: 'user-sample-1',
    courseId: 'course-1',
    amount: 1999,
    status: 'COMPLETED',
    purchasedAt: new Date(Date.now() - 3600000 * 24 * 2),
    user: {
      name: 'Rohan Sharma',
      email: 'rohan@example.com'
    },
    course: {
      title: 'Full-Stack Web Development Bootcamp (React, Node, Postgres)',
      slug: 'fullstack-web-development-bootcamp'
    },
    payment: {
      gateway: 'RAZORPAY',
      gatewayOrderId: 'order_N827fgh92384',
      gatewayPaymentId: 'pay_N82898sdjh23',
      amount: 1999,
      status: 'SUCCESS'
    }
  },
  {
    id: 'pur-2',
    userId: 'user-sample-2',
    courseId: 'course-2',
    amount: 2499,
    status: 'COMPLETED',
    purchasedAt: new Date(Date.now() - 3600000 * 12),
    user: {
      name: 'Priya Patel',
      email: 'priya@example.com'
    },
    course: {
      title: 'Python for Data Science & Machine Learning Masterclass',
      slug: 'python-data-science-machine-learning'
    },
    payment: {
      gateway: 'RAZORPAY',
      gatewayOrderId: 'order_M937fgh92384',
      gatewayPaymentId: 'pay_M93898sdjh23',
      amount: 2499,
      status: 'SUCCESS'
    }
  }
];

let isPrismaAvailable = null;

async function checkDatabaseAvailability() {
  if (process.env.USE_IN_MEMORY_TESTS === 'true') return false;
  if (isPrismaAvailable === true) return true;
  try {
    await prisma.$queryRaw`SELECT 1 FROM "courses" LIMIT 1`;
    isPrismaAvailable = true;
    return true;
  } catch (err) {
    isPrismaAvailable = null;
    return false;
  }
}

export const adminService = {
  /**
   * Calculate dashboard overview KPI metrics
   * Total Students, Published Courses, Total Purchases, Total Verified Revenue
   */
  async getDashboardStats() {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      const [totalStudents, totalCourses, totalPurchases, revenueAggregation, recentUsers, recentPurchases] = await Promise.all([
        prisma.user.count({ where: { role: 'STUDENT' } }),
        prisma.course.count({ where: { status: 'PUBLISHED' } }),
        prisma.purchase.count({ where: { status: 'COMPLETED' } }),
        prisma.purchase.aggregate({
          _sum: { amount: true },
          where: { status: 'COMPLETED' }
        }),
        prisma.user.findMany({
          take: 5,
          orderBy: { createdAt: 'desc' },
          select: { id: true, name: true, email: true, role: true, accountStatus: true, createdAt: true }
        }),
        prisma.purchase.findMany({
          take: 5,
          orderBy: { purchasedAt: 'desc' },
          where: { status: 'COMPLETED' },
          include: {
            user: { select: { name: true, email: true } },
            course: { select: { title: true, slug: true } },
            payment: true
          }
        })
      ]);

      return {
        totalStudents,
        totalCourses,
        totalPurchases,
        totalRevenue: revenueAggregation._sum.amount || 0,
        recentUsers,
        recentPurchases
      };
    }

    // In-memory fallback
    const courses = await courseService.getPublishedCourses();
    const totalPurchases = memoryPurchases.filter(p => p.status === 'COMPLETED').length;
    const totalRevenue = memoryPurchases
      .filter(p => p.status === 'COMPLETED')
      .reduce((sum, p) => sum + p.amount, 0);

    return {
      totalStudents: 12, // demo metric for local dev
      totalCourses: courses.length,
      totalPurchases,
      totalRevenue,
      recentUsers: [
        { id: '1', name: 'Rohan Sharma', email: 'rohan@example.com', role: 'STUDENT', accountStatus: 'ACTIVE', createdAt: new Date() },
        { id: '2', name: 'Priya Patel', email: 'priya@example.com', role: 'STUDENT', accountStatus: 'ACTIVE', createdAt: new Date() },
        { id: '3', name: 'Ananya Gupta', email: 'ananya@example.com', role: 'STUDENT', accountStatus: 'ACTIVE', createdAt: new Date() }
      ],
      recentPurchases: memoryPurchases.slice(0, 5)
    };
  },

  /**
   * Get all registered users with search and filter
   */
  async getUsers({ search = '' } = {}) {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      const where = search ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } }
        ]
      } : {};

      return await prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          accountStatus: true,
          createdAt: true,
          _count: {
            select: { purchases: true }
          }
        }
      });
    }

    // In-memory fallback
    const sampleUsers = [
      { id: 'user-sample-1', name: 'Rohan Sharma', email: 'rohan@example.com', role: 'STUDENT', accountStatus: 'ACTIVE', createdAt: new Date(), purchasesCount: 1 },
      { id: 'user-sample-2', name: 'Priya Patel', email: 'priya@example.com', role: 'STUDENT', accountStatus: 'ACTIVE', createdAt: new Date(), purchasesCount: 1 },
      { id: 'user-sample-3', name: 'Vikram Singh', email: 'vikram@example.com', role: 'STUDENT', accountStatus: 'SUSPENDED', createdAt: new Date(), purchasesCount: 0 },
      { id: 'user-admin-1', name: 'System Administrator', email: 'admin@growfinty.com', role: 'ADMIN', accountStatus: 'ACTIVE', createdAt: new Date(), purchasesCount: 0 }
    ];

    if (!search) return sampleUsers;
    const q = search.toLowerCase();
    return sampleUsers.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  },

  /**
   * Toggle user account status between ACTIVE and SUSPENDED
   */
  async toggleUserStatus(userId) {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        const error = new Error('User not found.');
        error.statusCode = 404;
        throw error;
      }

      if (user.role === 'ADMIN') {
        const error = new Error('Cannot suspend an administrator account.');
        error.statusCode = 400;
        throw error;
      }

      const newStatus = user.accountStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
      return await prisma.user.update({
        where: { id: userId },
        data: { accountStatus: newStatus },
        select: { id: true, name: true, email: true, role: true, accountStatus: true }
      });
    }

    // In-memory fallback
    return {
      id: userId,
      name: 'Sample User',
      email: 'user@example.com',
      accountStatus: 'SUSPENDED',
      role: 'STUDENT'
    };
  },

  /**
   * Get all purchases and transaction records
   */
  async getPurchases({ search = '' } = {}) {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      const where = search ? {
        OR: [
          { user: { name: { contains: search, mode: 'insensitive' } } },
          { user: { email: { contains: search, mode: 'insensitive' } } },
          { course: { title: { contains: search, mode: 'insensitive' } } }
        ]
      } : {};

      return await prisma.purchase.findMany({
        where,
        orderBy: { purchasedAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, email: true } },
          course: { select: { id: true, title: true, slug: true } },
          payment: true
        }
      });
    }

    // In-memory fallback
    if (!search) return memoryPurchases;
    const q = search.toLowerCase();
    return memoryPurchases.filter(p => 
      p.user.name.toLowerCase().includes(q) || 
      p.user.email.toLowerCase().includes(q) || 
      p.course.title.toLowerCase().includes(q)
    );
  },

  /**
   * Get all courses for Admin management (DRAFT, PUBLISHED, ARCHIVED)
   * with modules count and purchases count
   */
  async getAllCourses() {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      const courses = await prisma.course.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          modules: {
            orderBy: { order: 'asc' },
            include: {
              lessons: {
                orderBy: { order: 'asc' }
              }
            }
          },
          _count: {
            select: { purchases: true }
          }
        }
      });

      return courses.map(c => ({
        ...c,
        purchasesCount: c._count?.purchases || 0
      }));
    }

    // In-memory fallback
    const courses = courseService.getMemoryStore();
    return courses.map(c => {
      const purchasesCount = memoryPurchases.filter(p => p.courseId === c.id).length;
      return {
        ...c,
        purchasesCount,
        _count: { purchases: purchasesCount }
      };
    });
  },

  /**
   * Get a single course by ID with full modules and lessons curriculum
   */
  async getCourseById(courseId) {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      const course = await prisma.course.findUnique({
        where: { id: courseId },
        include: {
          modules: {
            orderBy: { order: 'asc' },
            include: {
              lessons: {
                orderBy: { order: 'asc' }
              }
            }
          },
          _count: {
            select: { purchases: true }
          }
        }
      });

      if (!course) {
        const err = new Error('Course not found.');
        err.statusCode = 404;
        throw err;
      }

      return {
        ...course,
        purchasesCount: course._count?.purchases || 0
      };
    }

    // In-memory fallback
    const courses = courseService.getMemoryStore();
    const course = courses.find(c => c.id === courseId);
    if (!course) {
      const err = new Error('Course not found.');
      err.statusCode = 404;
      throw err;
    }
    const purchasesCount = memoryPurchases.filter(p => p.courseId === courseId).length;
    return {
      ...course,
      purchasesCount,
      _count: { purchases: purchasesCount }
    };
  },

  /**
   * Update course details (title, description, price, discountedPrice, category, duration, thumbnail, status)
   */
  async updateCourse(courseId, data) {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      const updateData = {};
      if (data.title !== undefined) updateData.title = data.title;
      if (data.description !== undefined) updateData.description = data.description;
      if (data.price !== undefined) updateData.price = parseFloat(data.price);
      if (data.discountedPrice !== undefined) {
        updateData.discountedPrice = data.discountedPrice ? parseFloat(data.discountedPrice) : null;
      }
      if (data.category !== undefined) updateData.category = data.category;
      if (data.level !== undefined) updateData.level = data.level || 'Beginner';
      if (data.instructor !== undefined) updateData.instructor = data.instructor || 'Growfinty Team';
      if (data.duration !== undefined) updateData.duration = data.duration;
      if (data.whatYouLearn !== undefined) {
        updateData.whatYouLearn = Array.isArray(data.whatYouLearn)
          ? data.whatYouLearn.map((s) => String(s).trim()).filter(Boolean)
          : [];
      }
      if (data.requirements !== undefined) {
        updateData.requirements = Array.isArray(data.requirements)
          ? data.requirements.map((s) => String(s).trim()).filter(Boolean)
          : [];
      }
      if (data.thumbnail !== undefined) updateData.thumbnail = data.thumbnail;
      if (data.status !== undefined) updateData.status = data.status;

      return await prisma.course.update({
        where: { id: courseId },
        data: updateData,
        include: {
          modules: {
            orderBy: { order: 'asc' },
            include: {
              lessons: {
                orderBy: { order: 'asc' }
              }
            }
          }
        }
      });
    }

    // In-memory fallback
    const courses = courseService.getMemoryStore();
    const course = courses.find(c => c.id === courseId);
    if (!course) {
      const err = new Error('Course not found.');
      err.statusCode = 404;
      throw err;
    }

    if (data.title !== undefined) course.title = data.title;
    if (data.description !== undefined) course.description = data.description;
    if (data.price !== undefined) course.price = parseFloat(data.price);
    if (data.discountedPrice !== undefined) {
      course.discountedPrice = data.discountedPrice ? parseFloat(data.discountedPrice) : null;
    }
    if (data.category !== undefined) course.category = data.category;
    if (data.level !== undefined) course.level = data.level || 'Beginner';
    if (data.instructor !== undefined) course.instructor = data.instructor || 'Growfinty Team';
    if (data.duration !== undefined) course.duration = data.duration;
    if (data.whatYouLearn !== undefined) {
      course.whatYouLearn = Array.isArray(data.whatYouLearn)
        ? data.whatYouLearn.map((s) => String(s).trim()).filter(Boolean)
        : [];
    }
    if (data.requirements !== undefined) {
      course.requirements = Array.isArray(data.requirements)
        ? data.requirements.map((s) => String(s).trim()).filter(Boolean)
        : [];
    }
    if (data.thumbnail !== undefined) course.thumbnail = data.thumbnail;
    if (data.status !== undefined) course.status = data.status;
    course.updatedAt = new Date();

    return course;
  },

  /**
   * Delete or archive course.
   * If course has existing purchases, it is safely ARCHIVED to preserve student access.
   * If course has 0 purchases, it is permanently deleted.
   */
  async deleteOrArchiveCourse(courseId) {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      const course = await prisma.course.findUnique({
        where: { id: courseId },
        include: {
          _count: {
            select: { purchases: true }
          }
        }
      });

      if (!course) {
        const err = new Error('Course not found.');
        err.statusCode = 404;
        throw err;
      }

      const purchasesCount = course._count?.purchases || 0;

      if (purchasesCount > 0) {
        // Safe archival to preserve student purchase access
        const updated = await prisma.course.update({
          where: { id: courseId },
          data: { status: 'ARCHIVED' }
        });
        return {
          action: 'ARCHIVED',
          message: `Course has ${purchasesCount} verified student purchase(s). It has been archived instead of deleted to protect student access.`,
          course: updated
        };
      }

      // 0 purchases - safe to hard delete
      await prisma.course.delete({ where: { id: courseId } });
      return {
        action: 'DELETED',
        message: 'Course and its curriculum were successfully deleted.'
      };
    }

    // In-memory fallback
    const courses = courseService.getMemoryStore();
    const idx = courses.findIndex(c => c.id === courseId);
    if (idx === -1) {
      const err = new Error('Course not found.');
      err.statusCode = 404;
      throw err;
    }

    const course = courses[idx];
    const purchasesCount = memoryPurchases.filter(p => p.courseId === courseId).length;

    if (purchasesCount > 0) {
      course.status = 'ARCHIVED';
      course.updatedAt = new Date();
      return {
        action: 'ARCHIVED',
        message: `Course has ${purchasesCount} verified student purchase(s). It has been archived instead of deleted to protect student access.`,
        course
      };
    }

    courses.splice(idx, 1);
    return {
      action: 'DELETED',
      message: 'Course and its curriculum were successfully deleted.'
    };
  },

  /**
   * Toggle course publish status (DRAFT vs PUBLISHED)
   */
  async toggleCoursePublish(courseId) {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      const course = await prisma.course.findUnique({ where: { id: courseId } });
      if (!course) throw new Error('Course not found.');

      const newStatus = course.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
      return await prisma.course.update({
        where: { id: courseId },
        data: { status: newStatus }
      });
    }

    // In-memory fallback
    const course = await courseService.getById(courseId);
    if (!course) throw new Error('Course not found.');
    course.status = course.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    return course;
  },

  /**
   * Add a module to a course
   */
  async addModule(courseId, { title, description = '', order = 0 }) {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      return await prisma.module.create({
        data: {
          courseId,
          title,
          description,
          order: parseInt(order)
        }
      });
    }

    const newModule = {
      id: crypto.randomUUID(),
      courseId,
      title,
      description,
      order: parseInt(order),
      createdAt: new Date(),
      lessons: []
    };

    const course = await courseService.getById(courseId);
    if (course) {
      course.modules = course.modules || [];
      course.modules.push(newModule);
    }
    return newModule;
  },

  /**
   * Update an existing module
   */
  async updateModule(moduleId, { title, description, order }) {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      const data = {};
      if (title !== undefined) data.title = title;
      if (description !== undefined) data.description = description;
      if (order !== undefined) data.order = parseInt(order);

      return await prisma.module.update({
        where: { id: moduleId },
        data
      });
    }

    // In-memory fallback
    const courses = courseService.getMemoryStore();
    for (const c of courses) {
      for (const m of (c.modules || [])) {
        if (m.id === moduleId) {
          if (title !== undefined) m.title = title;
          if (description !== undefined) m.description = description;
          if (order !== undefined) m.order = parseInt(order);
          return m;
        }
      }
    }

    const err = new Error('Module not found.');
    err.statusCode = 404;
    throw err;
  },

  /**
   * Delete an existing module and its lessons
   */
  async deleteModule(moduleId) {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      return await prisma.module.delete({
        where: { id: moduleId }
      });
    }

    // In-memory fallback
    const courses = courseService.getMemoryStore();
    for (const c of courses) {
      const idx = (c.modules || []).findIndex(m => m.id === moduleId);
      if (idx !== -1) {
        const deleted = c.modules.splice(idx, 1)[0];
        return deleted;
      }
    }

    const err = new Error('Module not found.');
    err.statusCode = 404;
    throw err;
  },

  /**
   * Reorder modules within a course
   */
  async reorderModules(courseId, moduleIds) {
    if (!Array.isArray(moduleIds)) {
      throw new Error('moduleIds array is required.');
    }

    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      const updates = moduleIds.map((id, index) =>
        prisma.module.update({
          where: { id },
          data: { order: index + 1 }
        })
      );
      await prisma.$transaction(updates);
      return { success: true, count: moduleIds.length };
    }

    // In-memory fallback
    const course = await courseService.getById(courseId);
    if (!course || !course.modules) {
      throw new Error('Course not found.');
    }

    const moduleMap = new Map(course.modules.map(m => [m.id, m]));
    const reordered = [];
    moduleIds.forEach((id, index) => {
      const m = moduleMap.get(id);
      if (m) {
        m.order = index + 1;
        reordered.push(m);
      }
    });

    course.modules = reordered;
    return { success: true, count: reordered.length };
  },

  /**
   * Add a lesson to a module
   */
  async addLesson(moduleId, { title, description = '', duration = 0, isPreview = false, videoId = null, videoProvider = 'VIMEO', order = 0 }) {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      return await prisma.lesson.create({
        data: {
          moduleId,
          title,
          description,
          duration: parseInt(duration),
          isPreview: Boolean(isPreview),
          videoId,
          videoProvider,
          order: parseInt(order)
        }
      });
    }

    const newLesson = {
      id: crypto.randomUUID(),
      moduleId,
      title,
      description,
      duration: parseInt(duration),
      isPreview: Boolean(isPreview),
      videoId,
      videoProvider,
      order: parseInt(order),
      createdAt: new Date()
    };

    // Attach to module in memory
    const courses = courseService.getMemoryStore();
    for (const c of courses) {
      for (const m of (c.modules || [])) {
        if (m.id === moduleId) {
          m.lessons = m.lessons || [];
          m.lessons.push(newLesson);
          return newLesson;
        }
      }
    }

    return newLesson;
  },

  /**
   * Update an existing lesson
   */
  async updateLesson(lessonId, data) {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      const updateData = {};
      if (data.title !== undefined) updateData.title = data.title;
      if (data.description !== undefined) updateData.description = data.description;
      if (data.duration !== undefined) updateData.duration = parseInt(data.duration);
      if (data.isPreview !== undefined) updateData.isPreview = Boolean(data.isPreview);
      if (data.videoId !== undefined) updateData.videoId = data.videoId;
      if (data.videoProvider !== undefined) updateData.videoProvider = data.videoProvider;
      if (data.order !== undefined) updateData.order = parseInt(data.order);

      return await prisma.lesson.update({
        where: { id: lessonId },
        data: updateData
      });
    }

    // In-memory fallback
    const courses = courseService.getMemoryStore();
    for (const c of courses) {
      for (const m of (c.modules || [])) {
        for (const l of (m.lessons || [])) {
          if (l.id === lessonId) {
            if (data.title !== undefined) l.title = data.title;
            if (data.description !== undefined) l.description = data.description;
            if (data.duration !== undefined) l.duration = parseInt(data.duration);
            if (data.isPreview !== undefined) l.isPreview = Boolean(data.isPreview);
            if (data.videoId !== undefined) l.videoId = data.videoId;
            if (data.videoProvider !== undefined) l.videoProvider = data.videoProvider;
            if (data.order !== undefined) l.order = parseInt(data.order);
            return l;
          }
        }
      }
    }

    const err = new Error('Lesson not found.');
    err.statusCode = 404;
    throw err;
  },

  /**
   * Delete an existing lesson
   */
  async deleteLesson(lessonId) {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      return await prisma.lesson.delete({
        where: { id: lessonId }
      });
    }

    // In-memory fallback
    const courses = courseService.getMemoryStore();
    for (const c of courses) {
      for (const m of (c.modules || [])) {
        const idx = (m.lessons || []).findIndex(l => l.id === lessonId);
        if (idx !== -1) {
          const deleted = m.lessons.splice(idx, 1)[0];
          return deleted;
        }
      }
    }

    const err = new Error('Lesson not found.');
    err.statusCode = 404;
    throw err;
  },

  /**
   * Reorder lessons within a module
   */
  async reorderLessons(moduleId, lessonIds) {
    if (!Array.isArray(lessonIds)) {
      throw new Error('lessonIds array is required.');
    }

    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      const updates = lessonIds.map((id, index) =>
        prisma.lesson.update({
          where: { id },
          data: { order: index + 1 }
        })
      );
      await prisma.$transaction(updates);
      return { success: true, count: lessonIds.length };
    }

    // In-memory fallback
    const courses = courseService.getMemoryStore();
    for (const c of courses) {
      for (const m of (c.modules || [])) {
        if (m.id === moduleId) {
          const lessonMap = new Map((m.lessons || []).map(l => [l.id, l]));
          const reordered = [];
          lessonIds.forEach((id, index) => {
            const l = lessonMap.get(id);
            if (l) {
              l.order = index + 1;
              reordered.push(l);
            }
          });
          m.lessons = reordered;
          return { success: true, count: reordered.length };
        }
      }
    }

    throw new Error('Module not found.');
  }
};

