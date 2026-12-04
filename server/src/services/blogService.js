import crypto from 'crypto';
import { prisma } from '../config/db.js';
import { isDatabaseAvailable, slugify } from '../utils/dbHelper.js';

const initialPosts = [
  {
    id: 'blog-1',
    slug: 'top-ai-tools-for-students-2024',
    title: 'Top 10 AI Tools Every Student Should Use',
    excerpt: 'Discover the most powerful AI tools that can help you study smarter, write better, and ace your assignments.',
    content: `## Why AI Tools Matter for Students\n\nModern AI assistants help you summarize dense readings, debug code faster, and organize study plans.\n\n### 1. ChatGPT\nGreat for brainstorming, explaining complex concepts step-by-step, and practicing interview questions.\n\n### 2. Notion AI\nHelps structure lecture notes, create flashcards, and keep project timelines on track.\n\n### 3. Grammarly\nEnsures your reports, emails, and essays are clear and error-free.`,
    category: 'AI & ML',
    tags: ['AI', 'Students', 'Productivity'],
    author: 'Growfinty Team',
    coverImage: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&auto=format&fit=crop&q=80',
    readTime: '7 min read',
    seoTitle: 'Top 10 AI Tools Every Student Should Use | Growfinty',
    metaDescription: 'Explore the best AI tools for students to boost study productivity, coding, and writing.',
    isFeatured: true,
    isPublished: true,
    viewsCount: 0,
    publishedAt: new Date('2024-11-20'),
    createdAt: new Date('2024-11-20'),
    updatedAt: new Date('2024-11-20'),
  },
  {
    id: 'blog-2',
    slug: 'python-for-data-analysis-beginners',
    title: "Python for Data Analysis: A Beginner's Complete Guide",
    excerpt: 'Learn how to use Python, Pandas, and Matplotlib to analyze real-world datasets and create visualizations.',
    content: `## Getting Started with Python for Data\n\nPython is the go-to language for data analysis because of its readable syntax and rich ecosystem.\n\n### Core Libraries\n- **Pandas**: DataFrames for cleaning and transforming tabular data.\n- **NumPy**: Fast numerical arrays and matrix operations.\n- **Matplotlib**: Charts and visual storytelling.`,
    category: 'Programming',
    tags: ['Python', 'Data Analysis', 'Pandas'],
    author: 'Growfinty Team',
    coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
    readTime: '12 min read',
    seoTitle: 'Python for Data Analysis Guide | Growfinty',
    metaDescription: 'A complete beginner guide to Python, Pandas, and data visualization.',
    isFeatured: false,
    isPublished: true,
    viewsCount: 0,
    publishedAt: new Date('2024-11-15'),
    createdAt: new Date('2024-11-15'),
    updatedAt: new Date('2024-11-15'),
  },
  {
    id: 'blog-3',
    slug: 'excel-skills-for-finance-careers',
    title: 'Excel Skills That Will Get You Hired in Finance',
    excerpt: 'Master the Excel formulas, pivot tables, and financial modeling skills that finance employers look for.',
    content: `## Essential Excel Skills for Finance\n\nFrom XLOOKUP and INDEX/MATCH to dynamic Pivot Tables and sensitivity analysis, Excel remains indispensable in finance.`,
    category: 'Career',
    tags: ['Excel', 'Finance', 'Career'],
    author: 'Growfinty Team',
    coverImage: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=800&auto=format&fit=crop&q=80',
    readTime: '9 min read',
    seoTitle: 'Excel Skills for Finance Careers | Growfinty',
    metaDescription: 'Learn the top Excel formulas and modeling techniques for finance interviews.',
    isFeatured: false,
    isPublished: true,
    viewsCount: 0,
    publishedAt: new Date('2024-11-10'),
    createdAt: new Date('2024-11-10'),
    updatedAt: new Date('2024-11-10'),
  },
];

let memoryPosts = JSON.parse(JSON.stringify(initialPosts));

export const blogService = {
  async getPublished({ category = 'All', search = '', tag = '' } = {}) {
    if (await isDatabaseAvailable()) {
      return prisma.blogPost.findMany({
        where: {
          isPublished: true,
          ...(category && category !== 'All' ? { category } : {}),
          ...(tag ? { tags: { has: tag } } : {}),
          ...(search ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { excerpt: { contains: search, mode: 'insensitive' } },
            ]
          } : {})
        },
        orderBy: [{ isFeatured: 'desc' }, { publishedAt: 'desc' }]
      });
    }
    const q = search.toLowerCase();
    return memoryPosts.filter((p) => {
      if (!p.isPublished) return false;
      if (category && category !== 'All' && p.category !== category) return false;
      if (tag && !(p.tags || []).includes(tag)) return false;
      if (q && !p.title.toLowerCase().includes(q) && !p.excerpt.toLowerCase().includes(q)) return false;
      return true;
    });
  },

  async getBySlug(slug) {
    if (await isDatabaseAvailable()) {
      const post = await prisma.blogPost.findUnique({ where: { slug } });
      if (post) {
        await prisma.blogPost.update({ where: { id: post.id }, data: { viewsCount: { increment: 1 } } }).catch(() => {});
      }
      return post;
    }
    const post = memoryPosts.find((p) => p.slug === slug) || null;
    if (post) post.viewsCount = (post.viewsCount || 0) + 1;
    return post;
  },

  async getAllAdmin() {
    if (await isDatabaseAvailable()) {
      return prisma.blogPost.findMany({ orderBy: { createdAt: 'desc' } });
    }
    return memoryPosts;
  },

  async create(data) {
    const slug = data.slug || slugify(data.title);
    if (await isDatabaseAvailable()) {
      return prisma.blogPost.create({
        data: {
          title: data.title,
          slug,
          excerpt: data.excerpt,
          content: data.content,
          category: data.category,
          tags: Array.isArray(data.tags) ? data.tags : [],
          author: data.author || 'Growfinty Team',
          coverImage: data.coverImage || null,
          readTime: data.readTime || '5 min read',
          seoTitle: data.seoTitle || data.title,
          metaDescription: data.metaDescription || data.excerpt,
          isFeatured: Boolean(data.isFeatured),
          isPublished: data.isPublished !== false,
        }
      });
    }
    const post = {
      id: crypto.randomUUID(),
      title: data.title,
      slug,
      excerpt: data.excerpt,
      content: data.content,
      category: data.category,
      tags: Array.isArray(data.tags) ? data.tags : [],
      author: data.author || 'Growfinty Team',
      coverImage: data.coverImage || null,
      readTime: data.readTime || '5 min read',
      seoTitle: data.seoTitle || data.title,
      metaDescription: data.metaDescription || data.excerpt,
      isFeatured: Boolean(data.isFeatured),
      isPublished: data.isPublished !== false,
      viewsCount: 0,
      publishedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    memoryPosts.unshift(post);
    return post;
  },

  async update(id, data) {
    const payload = {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.slug !== undefined && data.slug && { slug: slugify(data.slug) }),
      ...(data.excerpt !== undefined && { excerpt: data.excerpt }),
      ...(data.content !== undefined && { content: data.content }),
      ...(data.category !== undefined && { category: data.category }),
      ...(data.tags !== undefined && { tags: Array.isArray(data.tags) ? data.tags : [] }),
      ...(data.author !== undefined && { author: data.author || 'Growfinty Team' }),
      ...(data.coverImage !== undefined && { coverImage: data.coverImage || null }),
      ...(data.readTime !== undefined && { readTime: data.readTime || '5 min read' }),
      ...(data.seoTitle !== undefined && { seoTitle: data.seoTitle || null }),
      ...(data.metaDescription !== undefined && { metaDescription: data.metaDescription || null }),
      ...(data.isFeatured !== undefined && { isFeatured: Boolean(data.isFeatured) }),
      ...(data.isPublished !== undefined && { isPublished: Boolean(data.isPublished) }),
    };

    if (await isDatabaseAvailable()) {
      return prisma.blogPost.update({ where: { id }, data: payload });
    }
    const idx = memoryPosts.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    memoryPosts[idx] = { ...memoryPosts[idx], ...payload, updatedAt: new Date() };
    return memoryPosts[idx];
  },

  async remove(id) {
    if (await isDatabaseAvailable()) {
      return prisma.blogPost.delete({ where: { id } });
    }
    memoryPosts = memoryPosts.filter((p) => p.id !== id);
    return { id };
  }
};
