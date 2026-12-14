import { courseService } from '../services/courseService.js';

export const courseController = {
  /**
   * Get all published courses
   * GET /api/courses
   */
  async getAll(req, res, next) {
    try {
      const { search, category, sort, maxPrice, minPrice, level, filter } = req.query;
      const courses = await courseService.getPublishedCourses({ 
        search, 
        category, 
        sort, 
        maxPrice, 
        minPrice,
        level,
        filter
      });

      const formattedCourses = courses.map((course) => ({
        ...course,
        modulesCount: course._count?.modules ?? course.modulesCount ?? (Array.isArray(course.modules) ? course.modules.length : 0)
      }));

      res.set?.('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
      res.status(200).json({
        success: true,
        count: formattedCourses.length,
        courses: formattedCourses
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Get individual course details by slug with syllabus
   * GET /api/courses/:slug
   */
  async getBySlug(req, res, next) {
    try {
      const { slug } = req.params;
      const course = await courseService.getBySlug(slug);

      if (!course) {
        return res.status(404).json({
          success: false,
          error: { message: `Course with slug '${slug}' not found.` }
        });
      }

      // If user is guest or not entitled, sanitize non-preview lessons (omit raw videoId)
      const sanitizedModules = (course.modules || []).map((module) => ({
        ...module,
        lessons: (module.lessons || []).map((lesson) => ({
          id: lesson.id,
          title: lesson.title,
          description: lesson.description,
          duration: lesson.duration,
          isPreview: lesson.isPreview,
          order: lesson.order,
          // Only expose videoId if lesson is a free preview
          videoId: lesson.isPreview ? lesson.videoId : undefined,
          videoProvider: lesson.isPreview ? lesson.videoProvider : undefined
        }))
      }));

      res.status(200).json({
        success: true,
        course: {
          ...course,
          modules: sanitizedModules
        }
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Create a new course (Admin only)
   * POST /api/courses
   */
  async create(req, res, next) {
    try {
      const { title, description, price, category } = req.body;

      if (!title || !description || price === undefined || !category) {
        return res.status(400).json({
          success: false,
          error: { message: 'Title, description, price, and category are required.' }
        });
      }

      const course = await courseService.create(req.body);

      res.status(201).json({
        success: true,
        message: 'Course created successfully.',
        course
      });
    } catch (error) {
      next(error);
    }
  }
};
