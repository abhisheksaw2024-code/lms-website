import crypto from 'crypto';
import { prisma } from '../config/db.js';
import { isDatabaseAvailable, slugify } from '../utils/dbHelper.js';

const initialResources = [
  {
    id: 'res-1',
    slug: 'sql-quick-reference-cheat-sheet',
    title: 'SQL Quick Reference Cheat Sheet',
    category: 'Cheat Sheets',
    description: 'Essential SQL commands, joins, aggregations, and window functions on a single printable reference.',
    fileType: 'PDF',
    downloadUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    isPublished: true,
    downloadsCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'res-2',
    slug: 'excel-keyboard-shortcuts-formulas-guide',
    title: 'Excel Keyboard Shortcuts & Formulas Guide',
    category: 'Study Notes',
    description: 'Boost your productivity with the 60 most useful Excel shortcuts and business formulas.',
    fileType: 'PDF',
    downloadUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    isPublished: true,
    downloadsCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'res-3',
    slug: 'student-study-project-planner-template',
    title: 'Student Study & Project Planner Template',
    category: 'Templates',
    description: 'Organize your weekly study schedule, milestones, and assignment deadlines.',
    fileType: 'PDF',
    downloadUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    isPublished: true,
    downloadsCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'res-4',
    slug: 'tech-interview-preparation-checklist',
    title: 'Tech Interview Preparation Checklist',
    category: 'Career Guides',
    description: 'Step-by-step preparation roadmap covering resume polish, DSA, and behavioral questions.',
    fileType: 'PDF',
    downloadUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    isPublished: true,
    downloadsCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

let memoryResources = JSON.parse(JSON.stringify(initialResources));

export const resourceService = {
  async getPublished({ category = 'All', search = '' } = {}) {
    if (await isDatabaseAvailable()) {
      return prisma.resource.findMany({
        where: {
          isPublished: true,
          ...(category && category !== 'All' ? { category } : {}),
          ...(search ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ]
          } : {})
        },
        orderBy: { createdAt: 'desc' }
      });
    }
    const q = search.toLowerCase();
    return memoryResources.filter((r) => {
      if (!r.isPublished) return false;
      if (category && category !== 'All' && r.category !== category) return false;
      if (q && !r.title.toLowerCase().includes(q) && !r.description.toLowerCase().includes(q)) return false;
      return true;
    });
  },

  async recordDownload(id) {
    if (await isDatabaseAvailable()) {
      const res = await prisma.resource.update({
        where: { id },
        data: { downloadsCount: { increment: 1 } }
      });
      return res;
    }
    const res = memoryResources.find((r) => r.id === id);
    if (!res) return null;
    res.downloadsCount = (res.downloadsCount || 0) + 1;
    return res;
  },

  async getAllAdmin() {
    if (await isDatabaseAvailable()) {
      return prisma.resource.findMany({ orderBy: { createdAt: 'desc' } });
    }
    return memoryResources;
  },

  async create(data) {
    const slug = data.slug || slugify(data.title);
    if (await isDatabaseAvailable()) {
      return prisma.resource.create({
        data: {
          title: data.title,
          slug,
          description: data.description,
          category: data.category,
          fileType: data.fileType || 'PDF',
          downloadUrl: data.downloadUrl,
          isPublished: data.isPublished !== false,
        }
      });
    }
    const item = {
      id: crypto.randomUUID(),
      title: data.title,
      slug,
      description: data.description,
      category: data.category,
      fileType: data.fileType || 'PDF',
      downloadUrl: data.downloadUrl,
      isPublished: data.isPublished !== false,
      downloadsCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    memoryResources.unshift(item);
    return item;
  },

  async update(id, data) {
    const payload = {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.slug !== undefined && data.slug && { slug: slugify(data.slug) }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.category !== undefined && { category: data.category }),
      ...(data.fileType !== undefined && { fileType: data.fileType || 'PDF' }),
      ...(data.downloadUrl !== undefined && { downloadUrl: data.downloadUrl }),
      ...(data.isPublished !== undefined && { isPublished: Boolean(data.isPublished) }),
    };

    if (await isDatabaseAvailable()) {
      return prisma.resource.update({ where: { id }, data: payload });
    }
    const idx = memoryResources.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    memoryResources[idx] = { ...memoryResources[idx], ...payload, updatedAt: new Date() };
    return memoryResources[idx];
  },

  async remove(id) {
    if (await isDatabaseAvailable()) {
      return prisma.resource.delete({ where: { id } });
    }
    memoryResources = memoryResources.filter((r) => r.id !== id);
    return { id };
  }
};
