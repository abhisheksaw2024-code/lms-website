import { prisma } from '../config/db.js';
import crypto from 'crypto';

// Initial default courses seed for in-memory dev/testing fallback
const initialCourses = [
  {
    id: 'course-1',
    title: 'Full-Stack Web Development Bootcamp (React, Node, Postgres)',
    slug: 'fullstack-web-development-bootcamp',
    description: 'Master frontend and backend development from ground zero. Build and deploy production-grade SaaS platforms with React, Node.js, Express, and PostgreSQL.',
    thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80',
    price: 3999,
    discountedPrice: 1999,
    category: 'Web Development',
    duration: '45 Hours',
    status: 'PUBLISHED',
    createdAt: new Date(),
    updatedAt: new Date(),
    modules: [
      {
        id: 'mod-1',
        title: 'Module 1: Modern Web Foundations & Architecture',
        description: 'Understand the client-server model, HTTP protocols, and full-stack system boundaries.',
        order: 1,
        lessons: [
          {
            id: 'les-1',
            title: 'Welcome to Growfinty & Course Roadmap',
            description: 'Introduction to what we will build throughout this bootcamp.',
            duration: 480,
            isPreview: true,
            videoProvider: 'VIMEO',
            videoId: '',
            order: 1
          },
          {
            id: 'les-2',
            title: 'Modern Client-Server System Architecture',
            description: 'How modern SPAs talk to REST APIs, manage sessions, and handle CORS.',
            duration: 1200,
            isPreview: true,
            videoProvider: 'VIMEO',
            videoId: '',
            order: 2
          },
          {
            id: 'les-3',
            title: 'Development Environment & Monorepo Setup',
            description: 'Setting up Node.js, Vite, Git version control, and workspace configurations.',
            duration: 900,
            isPreview: false,
            videoProvider: 'VIMEO',
            videoId: '',
            order: 3
          }
        ]
      },
      {
        id: 'mod-2',
        title: 'Module 2: Relational Databases with PostgreSQL & Prisma',
        description: 'Data modeling, foreign keys, migrations, and ACID transactions.',
        order: 2,
        lessons: [
          {
            id: 'les-4',
            title: 'Relational Database Principles & Normalization',
            description: 'Designing clean relational entities, one-to-many, and many-to-many tables.',
            duration: 1500,
            isPreview: false,
            videoProvider: 'VIMEO',
            videoId: '',
            order: 1
          },
          {
            id: 'les-5',
            title: 'Type-Safe ORM with Prisma',
            description: 'Schema modeling, migrations, seeding, and building custom query services.',
            duration: 1800,
            isPreview: false,
            videoProvider: 'VIMEO',
            videoId: '',
            order: 2
          }
        ]
      }
    ]
  },
  {
    id: 'course-2',
    title: 'Python for Data Science & Machine Learning Masterclass',
    slug: 'python-data-science-machine-learning',
    description: 'Dive deep into NumPy, Pandas, Scikit-Learn, and Neural Networks with real financial and business datasets.',
    thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
    price: 4499,
    discountedPrice: 2499,
    category: 'Data Science & AI',
    duration: '38 Hours',
    status: 'PUBLISHED',
    createdAt: new Date(),
    updatedAt: new Date(),
    modules: [
      {
        id: 'mod-3',
        title: 'Module 1: Python Data Foundations (NumPy & Pandas)',
        description: 'Matrix operations, vectorized computation, and structured dataframes.',
        order: 1,
        lessons: [
          {
            id: 'les-6',
            title: 'Overview of the Modern AI / ML Landscape',
            description: 'Understanding data engineering vs model training vs LLM inference.',
            duration: 600,
            isPreview: true,
            videoProvider: 'VIMEO',
            videoId: '',
            order: 1
          }
        ]
      }
    ]
  },
  {
    id: 'course-3',
    title: 'Cloud DevOps Engineering: Docker, Kubernetes & AWS Pipelines',
    slug: 'cloud-devops-docker-kubernetes-aws',
    description: 'Learn modern infrastructure automation, CI/CD pipelines, container orchestration, and cloud architecture.',
    thumbnail: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800&auto=format&fit=crop&q=80',
    price: 4999,
    discountedPrice: 2799,
    category: 'Cloud & DevOps',
    duration: '32 Hours',
    status: 'PUBLISHED',
    createdAt: new Date(),
    updatedAt: new Date(),
    modules: []
  }
];

// In-memory courses store
let memoryCourses = JSON.parse(JSON.stringify(initialCourses));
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

export const courseService = {
  /**
   * Get all published courses with search, category filtering and sorting
   */
  async getPublishedCourses({ search = '', category = '', sort = 'featured', maxPrice, minPrice, level = '', filter = '' } = {}) {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      const where = {
        status: 'PUBLISHED',
        ...(category && category !== 'All' ? { category } : {}),
        ...(level && level !== 'All' ? { level } : {}),
        ...(filter === 'free' ? { price: 0 } : {}),
        ...(filter === 'premium' ? { price: { gt: 0 } } : {}),
        ...(search ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } }
          ]
        } : {})
      };

      if (maxPrice !== undefined && maxPrice !== null && maxPrice !== '') {
        const parsedMax = Number(maxPrice);
        if (!isNaN(parsedMax)) {
          where.discountedPrice = { ...(where.discountedPrice || {}), lte: parsedMax };
        }
      }

      if (minPrice !== undefined && minPrice !== null && minPrice !== '') {
        const parsedMin = Number(minPrice);
        if (!isNaN(parsedMin)) {
          where.discountedPrice = { ...(where.discountedPrice || {}), gte: parsedMin };
        }
      }

      let orderBy = { createdAt: 'desc' };
      if (sort === 'newest') orderBy = { createdAt: 'desc' };
      if (sort === 'price-low') orderBy = { discountedPrice: 'asc' };
      if (sort === 'price-high') orderBy = { discountedPrice: 'desc' };
      if (sort === 'featured') orderBy = { createdAt: 'asc' };

      return await prisma.course.findMany({
        where,
        orderBy,
        include: {
          _count: {
            select: { modules: true }
          }
        }
      });
    }

    // In-memory fallback
    return memoryCourses
      .filter((c) => {
        if (c.status !== 'PUBLISHED') return false;
        if (category && category !== 'All' && c.category !== category) return false;
        if (level && level !== 'All' && (c.level || 'Beginner') !== level) return false;
        const effectivePrice = c.discountedPrice ?? c.price;
        if (filter === 'free' && effectivePrice > 0) return false;
        if (filter === 'premium' && effectivePrice <= 0) return false;
        if (search) {
          const q = search.toLowerCase();
          const matchTitle = c.title.toLowerCase().includes(q);
          const matchDesc = c.description.toLowerCase().includes(q);
          if (!matchTitle && !matchDesc) return false;
        }

        if (maxPrice !== undefined && maxPrice !== null && maxPrice !== '') {
          const parsedMax = Number(maxPrice);
          if (!isNaN(parsedMax) && effectivePrice > parsedMax) return false;
        }
        if (minPrice !== undefined && minPrice !== null && minPrice !== '') {
          const parsedMin = Number(minPrice);
          if (!isNaN(parsedMin) && effectivePrice < parsedMin) return false;
        }

        return true;
      })
      .sort((a, b) => {
        const priceA = a.discountedPrice || a.price;
        const priceB = b.discountedPrice || b.price;
        if (sort === 'price-low') return priceA - priceB;
        if (sort === 'price-high') return priceB - priceA;
        if (sort === 'newest') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        return 0;
      });
  },

  /**
   * Find single course by its unique slug, including full curriculum
   */
  async getBySlug(slug) {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      return await prisma.course.findUnique({
        where: { slug },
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
    return memoryCourses.find((c) => c.slug === slug) || null;
  },

  /**
   * Find course by ID
   */
  async getById(id) {
    const usePrisma = await checkDatabaseAvailability();
    if (usePrisma) {
      return await prisma.course.findUnique({ where: { id } });
    }
    return memoryCourses.find((c) => c.id === id) || null;
  },

  /**
   * Create a new course (Admin only)
   */
  async create(data) {
    const slug = data.slug || data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const usePrisma = await checkDatabaseAvailability();

    const whatYouLearn = Array.isArray(data.whatYouLearn)
      ? data.whatYouLearn.map((s) => String(s).trim()).filter(Boolean)
      : [];
    const requirements = Array.isArray(data.requirements)
      ? data.requirements.map((s) => String(s).trim()).filter(Boolean)
      : [];

    if (usePrisma) {
      return await prisma.course.create({
        data: {
          title: data.title,
          slug,
          description: data.description,
          thumbnail: data.thumbnail,
          price: parseFloat(data.price),
          discountedPrice: data.discountedPrice ? parseFloat(data.discountedPrice) : null,
          category: data.category,
          level: data.level || 'Beginner',
          instructor: data.instructor || 'Growfinty Team',
          duration: data.duration,
          whatYouLearn,
          requirements,
          status: data.status || 'DRAFT'
        }
      });
    }

    const newCourse = {
      id: crypto.randomUUID(),
      title: data.title,
      slug,
      description: data.description,
      thumbnail: data.thumbnail,
      price: parseFloat(data.price),
      discountedPrice: data.discountedPrice ? parseFloat(data.discountedPrice) : null,
      category: data.category,
      level: data.level || 'Beginner',
      instructor: data.instructor || 'Growfinty Team',
      duration: data.duration,
      whatYouLearn,
      requirements,
      status: data.status || 'DRAFT',
      createdAt: new Date(),
      updatedAt: new Date(),
      modules: []
    };
    memoryCourses.unshift(newCourse);
    return newCourse;
  },

  /**
   * Get raw memory store reference (for in-memory admin management)
   */
  getMemoryStore() {
    return memoryCourses;
  },

  /**
   * Reset in-memory courses to initial seed (for clean testing)
   */
  resetMemoryStore() {
    memoryCourses = JSON.parse(JSON.stringify(initialCourses));
  }
};
