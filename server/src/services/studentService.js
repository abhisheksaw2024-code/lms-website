import { prisma } from '../config/db.js';
import { courseService } from './courseService.js';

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

// In-memory fallback tracking store for local testing
const memoryLessonProgress = new Map(); // key: `${userId}_${lessonId}` -> boolean

export const studentService = {
  /**
   * Get all courses purchased by the student with completion progress
   */
  async getMyCourses(userId) {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      const purchases = await prisma.purchase.findMany({
        where: {
          userId,
          status: 'COMPLETED'
        },
        include: {
          course: {
            include: {
              modules: {
                include: {
                  lessons: {
                    select: { id: true }
                  }
                }
              }
            }
          }
        },
        orderBy: { purchasedAt: 'desc' }
      });

      // Calculate progress percentage for each enrolled course
      const coursesWithProgress = await Promise.all(
        purchases.map(async (purchase) => {
          const course = purchase.course;
          const allLessonIds = (course.modules || []).flatMap(m => (m.lessons || []).map(l => l.id));
          const totalLessons = allLessonIds.length;

          let completedCount = 0;
          if (totalLessons > 0) {
            completedCount = await prisma.lessonProgress.count({
              where: {
                userId,
                lessonId: { in: allLessonIds },
                completed: true
              }
            });
          }

          const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

          return {
            purchaseId: purchase.id,
            purchasedAt: purchase.purchasedAt,
            amount: purchase.amount,
            course: {
              id: course.id,
              title: course.title,
              slug: course.slug,
              thumbnail: course.thumbnail,
              category: course.category,
              duration: course.duration,
              totalLessons,
              completedLessons: completedCount,
              progressPercent
            }
          };
        })
      );

      return coursesWithProgress;
    }

    // In-memory fallback: sample enrolled course for testing
    const defaultCourse = (await courseService.getPublishedCourses())[0];
    const totalLessons = 5;
    let completedCount = 0;
    for (let i = 1; i <= totalLessons; i++) {
      if (memoryLessonProgress.get(`${userId}_les-${i}`)) {
        completedCount++;
      }
    }
    const progressPercent = Math.round((completedCount / totalLessons) * 100);

    return [
      {
        purchaseId: 'pur-sample-dev',
        purchasedAt: new Date(Date.now() - 3600000 * 24),
        amount: defaultCourse?.price || 1999,
        course: {
          id: defaultCourse?.id || 'course-1',
          title: defaultCourse?.title || 'Full-Stack Web Development Bootcamp',
          slug: defaultCourse?.slug || 'fullstack-web-development-bootcamp',
          thumbnail: defaultCourse?.thumbnail,
          category: defaultCourse?.category || 'Web Development',
          duration: defaultCourse?.duration || '45 Hours',
          totalLessons,
          completedLessons: completedCount,
          progressPercent
        }
      }
    ];
  },

  /**
   * Get full course learning room data for an entitled student
   */
  async getCourseLearningData(userId, courseId, userRole = 'STUDENT') {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      // Check entitlement
      if (userRole !== 'ADMIN') {
        const purchase = await prisma.purchase.findUnique({
          where: {
            userId_courseId: {
              userId,
              courseId
            }
          }
        });

        if (!purchase || purchase.status !== 'COMPLETED') {
          const error = new Error('You have not enrolled in this course.');
          error.statusCode = 403;
          throw error;
        }
      }

      // Fetch course structure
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
          }
        }
      });

      if (!course) {
        const error = new Error('Course not found.');
        error.statusCode = 404;
        throw error;
      }

      // Fetch all completed lessons for this student
      const allLessonIds = (course.modules || []).flatMap(m => (m.lessons || []).map(l => l.id));
      const completedProgress = await prisma.lessonProgress.findMany({
        where: {
          userId,
          lessonId: { in: allLessonIds },
          completed: true
        },
        select: { lessonId: true }
      });

      const completedLessonIds = completedProgress.map(p => p.lessonId);

      return {
        course,
        completedLessonIds
      };
    }

    // In-memory fallback
    const course = await courseService.getById(courseId);
    if (!course) {
      const error = new Error('Course not found.');
      error.statusCode = 404;
      throw error;
    }

    const completedLessonIds = [];
    (course.modules || []).forEach(m => {
      (m.lessons || []).forEach(l => {
        if (memoryLessonProgress.get(`${userId}_${l.id}`)) {
          completedLessonIds.push(l.id);
        }
      });
    });

    return {
      course,
      completedLessonIds
    };
  },

  /**
   * Toggle or update lesson completion status
   */
  async toggleLessonProgress(userId, lessonId, completed = true) {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      const progress = await prisma.lessonProgress.upsert({
        where: {
          userId_lessonId: {
            userId,
            lessonId
          }
        },
        update: {
          completed: Boolean(completed),
          lastWatchedAt: new Date()
        },
        create: {
          userId,
          lessonId,
          completed: Boolean(completed),
          lastWatchedAt: new Date()
        }
      });

      return progress;
    }

    // In-memory fallback
    memoryLessonProgress.set(`${userId}_${lessonId}`, Boolean(completed));
    return {
      userId,
      lessonId,
      completed: Boolean(completed),
      lastWatchedAt: new Date()
    };
  },

  /**
   * Update student profile information
   */
  async updateProfile(userId, { name }) {
    if (!name || !name.trim()) {
      const error = new Error('Name cannot be empty.');
      error.statusCode = 400;
      throw error;
    }

    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      return await prisma.user.update({
        where: { id: userId },
        data: { name: name.trim() },
        select: { id: true, name: true, email: true, role: true, accountStatus: true, createdAt: true }
      });
    }

    // In-memory fallback
    return {
      id: userId,
      name: name.trim(),
      email: 'student@example.com',
      role: 'STUDENT',
      accountStatus: 'ACTIVE'
    };
  }
};

