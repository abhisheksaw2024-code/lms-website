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
  if (isPrismaAvailable !== null) return isPrismaAvailable;
  try {
    await prisma.$queryRaw`SELECT 1`;
    isPrismaAvailable = true;
  } catch (err) {
    isPrismaAvailable = false;
  }
  return isPrismaAvailable;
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
      { id: 'user-admin-1', name: 'System Administrator', email: 'admin@grofinity.com', role: 'ADMIN', accountStatus: 'ACTIVE', createdAt: new Date(), purchasesCount: 0 }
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
      if (!user) throw new Error('User not found.');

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
   * Add a lesson to a module
   */
  async addLesson(moduleId, { title, description = '', duration = 0, isPreview = false, videoId = null, videoProvider = 'BUNNY_STREAM', order = 0 }) {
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

    return {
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
  }
};

