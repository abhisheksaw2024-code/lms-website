import crypto from 'crypto';
import { prisma } from '../config/db.js';
import { isDatabaseAvailable, slugify } from '../utils/dbHelper.js';

const initialProducts = [
  {
    id: 'dp-1',
    slug: 'excel-mega-bundle',
    title: 'Excel Mega Bundle',
    category: 'templates',
    description: 'Complete Excel template pack with 50+ professional templates for business, finance, HR & more.',
    fileType: 'Templates (.xlsx)',
    thumbnail: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=600&auto=format&fit=crop&q=80',
    fileUrl: 'https://res.cloudinary.com/demo/raw/upload/growfinty-excel-mega-bundle.zip',
    price: 499,
    discountedPrice: 299,
    whatsIncluded: ['50+ Editable Excel Templates', 'Automated KPI Dashboards', 'Lifetime Updates'],
    isPublished: true,
    downloadsCount: 1200,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'dp-2',
    slug: 'python-cheatsheet',
    title: 'Python Complete Cheat Sheet',
    category: 'cheatsheets',
    description: 'All Python syntax, functions, libraries and best practices on 4 printable pages.',
    fileType: 'PDF',
    thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=80',
    fileUrl: 'https://res.cloudinary.com/demo/image/upload/sample.pdf',
    price: 99,
    discountedPrice: 49,
    whatsIncluded: ['4-Page High-Res PDF', 'Syntax & Data Structures Reference', 'Print-Ready Format'],
    isPublished: true,
    downloadsCount: 3400,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'dp-3',
    slug: 'digital-marketing-guide',
    title: 'Digital Marketing Mastery Guide',
    category: 'ebooks',
    description: 'Comprehensive 180-page guide covering SEO, social media, email marketing and paid ads.',
    fileType: 'E-Book (PDF)',
    thumbnail: 'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=600&auto=format&fit=crop&q=80',
    fileUrl: 'https://res.cloudinary.com/demo/image/upload/sample.pdf',
    price: 349,
    discountedPrice: 199,
    whatsIncluded: ['180-Page Digital E-Book', 'Campaign Checklists', 'SEO Audit Worksheet'],
    isPublished: true,
    downloadsCount: 850,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'dp-4',
    slug: 'data-analytics-notes',
    title: 'Data Analytics Study Notes',
    category: 'notes',
    description: 'Condensed study material covering SQL, Excel, Power BI, and Python for data analysis.',
    fileType: 'PDF Notes',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=80',
    fileUrl: 'https://res.cloudinary.com/demo/image/upload/sample.pdf',
    price: 199,
    discountedPrice: 129,
    whatsIncluded: ['Structured Study Notes', 'SQL & DAX Formula Guide', 'Interview Q&A'],
    isPublished: true,
    downloadsCount: 620,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'dp-5',
    slug: 'resume-templates-pack',
    title: 'Professional Resume Templates',
    category: 'templates',
    description: '25 ATS-friendly resume templates for tech, finance, marketing and design roles.',
    fileType: 'DOCX & PDF',
    thumbnail: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=600&auto=format&fit=crop&q=80',
    fileUrl: 'https://res.cloudinary.com/demo/image/upload/sample.pdf',
    price: 299,
    discountedPrice: 149,
    whatsIncluded: ['25 ATS-Friendly Templates', 'Cover Letter Pack', 'Action Verbs Guide'],
    isPublished: true,
    downloadsCount: 2100,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

let memoryProducts = JSON.parse(JSON.stringify(initialProducts));
let memoryPurchases = [];

const sanitizePublicProduct = (product) => {
  if (!product) return null;
  const { fileUrl, ...rest } = product;
  return rest;
};

export const digitalStoreService = {
  async getPublished({ category = 'all', search = '', sort = 'popular' } = {}) {
    if (await isDatabaseAvailable()) {
      const where = {
        isPublished: true,
        ...(category && category !== 'all' ? { category } : {}),
        ...(search ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ]
        } : {})
      };
      let orderBy = { downloadsCount: 'desc' };
      if (sort === 'newest') orderBy = { createdAt: 'desc' };
      if (sort === 'price-low') orderBy = { discountedPrice: 'asc' };
      if (sort === 'price-high') orderBy = { discountedPrice: 'desc' };

      const items = await prisma.digitalProduct.findMany({ where, orderBy });
      return items.map(sanitizePublicProduct);
    }

    const q = search.toLowerCase();
    return memoryProducts
      .filter((p) => {
        if (!p.isPublished) return false;
        if (category && category !== 'all' && p.category !== category) return false;
        if (q && !p.title.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        const pa = a.discountedPrice ?? a.price;
        const pb = b.discountedPrice ?? b.price;
        if (sort === 'price-low') return pa - pb;
        if (sort === 'price-high') return pb - pa;
        if (sort === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
        return (b.downloadsCount || 0) - (a.downloadsCount || 0);
      })
      .map(sanitizePublicProduct);
  },

  async getBySlug(slug) {
    if (await isDatabaseAvailable()) {
      const item = await prisma.digitalProduct.findUnique({ where: { slug } });
      return sanitizePublicProduct(item);
    }
    const found = memoryProducts.find((p) => p.slug === slug);
    return sanitizePublicProduct(found);
  },

  async getByIdInternal(id) {
    if (await isDatabaseAvailable()) {
      return prisma.digitalProduct.findUnique({ where: { id } });
    }
    return memoryProducts.find((p) => p.id === id) || null;
  },

  async hasUserPurchased(userId, productId) {
    if (await isDatabaseAvailable()) {
      const purchase = await prisma.digitalProductPurchase.findUnique({
        where: { userId_productId: { userId, productId } }
      });
      return purchase && purchase.status === 'COMPLETED';
    }
    return memoryPurchases.some((p) => p.userId === userId && p.productId === productId && p.status === 'COMPLETED');
  },

  async recordPurchase({ userId, productId, amount, gatewayOrderId, gatewayPaymentId }) {
    if (await isDatabaseAvailable()) {
      const existing = await prisma.digitalProductPurchase.findUnique({
        where: { userId_productId: { userId, productId } }
      });
      if (existing) return existing;
      const [purchase] = await prisma.$transaction([
        prisma.digitalProductPurchase.create({
          data: { userId, productId, amount, gatewayOrderId, gatewayPaymentId, status: 'COMPLETED' }
        }),
        prisma.digitalProduct.update({
          where: { id: productId },
          data: { downloadsCount: { increment: 1 } }
        })
      ]);
      return purchase;
    }
    const existing = memoryPurchases.find((p) => p.userId === userId && p.productId === productId);
    if (existing) return existing;
    const purchase = {
      id: crypto.randomUUID(),
      userId,
      productId,
      amount,
      gatewayOrderId,
      gatewayPaymentId,
      status: 'COMPLETED',
      purchasedAt: new Date()
    };
    memoryPurchases.push(purchase);
    const prod = memoryProducts.find((p) => p.id === productId);
    if (prod) prod.downloadsCount = (prod.downloadsCount || 0) + 1;
    return purchase;
  },

  async getUserPurchases(userId) {
    if (await isDatabaseAvailable()) {
      return prisma.digitalProductPurchase.findMany({
        where: { userId, status: 'COMPLETED' },
        include: { product: true },
        orderBy: { purchasedAt: 'desc' }
      });
    }
    return memoryPurchases
      .filter((p) => p.userId === userId && p.status === 'COMPLETED')
      .map((p) => ({
        ...p,
        product: memoryProducts.find((prod) => prod.id === p.productId) || null
      }));
  },

  // Admin methods
  async getAllAdmin() {
    if (await isDatabaseAvailable()) {
      return prisma.digitalProduct.findMany({ orderBy: { createdAt: 'desc' } });
    }
    return memoryProducts;
  },

  async create(data) {
    const slug = data.slug || slugify(data.title);
    if (await isDatabaseAvailable()) {
      return prisma.digitalProduct.create({
        data: {
          title: data.title,
          slug,
          description: data.description,
          category: data.category,
          fileType: data.fileType || 'PDF',
          thumbnail: data.thumbnail || null,
          fileUrl: data.fileUrl || null,
          price: parseFloat(data.price),
          discountedPrice: data.discountedPrice ? parseFloat(data.discountedPrice) : null,
          whatsIncluded: Array.isArray(data.whatsIncluded) ? data.whatsIncluded : [],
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
      thumbnail: data.thumbnail || null,
      fileUrl: data.fileUrl || null,
      price: parseFloat(data.price),
      discountedPrice: data.discountedPrice ? parseFloat(data.discountedPrice) : null,
      whatsIncluded: Array.isArray(data.whatsIncluded) ? data.whatsIncluded : [],
      isPublished: data.isPublished !== false,
      downloadsCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    memoryProducts.unshift(item);
    return item;
  },

  async update(id, data) {
    const payload = {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.slug !== undefined && data.slug && { slug: slugify(data.slug) }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.category !== undefined && { category: data.category }),
      ...(data.fileType !== undefined && { fileType: data.fileType }),
      ...(data.thumbnail !== undefined && { thumbnail: data.thumbnail || null }),
      ...(data.fileUrl !== undefined && { fileUrl: data.fileUrl || null }),
      ...(data.price !== undefined && { price: parseFloat(data.price) }),
      ...(data.discountedPrice !== undefined && { discountedPrice: data.discountedPrice !== '' && data.discountedPrice !== null ? parseFloat(data.discountedPrice) : null }),
      ...(data.whatsIncluded !== undefined && { whatsIncluded: Array.isArray(data.whatsIncluded) ? data.whatsIncluded : [] }),
      ...(data.isPublished !== undefined && { isPublished: Boolean(data.isPublished) }),
    };

    if (await isDatabaseAvailable()) {
      return prisma.digitalProduct.update({
        where: { id },
        data: payload
      });
    }
    const idx = memoryProducts.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    memoryProducts[idx] = { ...memoryProducts[idx], ...payload, updatedAt: new Date() };
    return memoryProducts[idx];
  },

  async remove(id) {
    if (await isDatabaseAvailable()) {
      return prisma.digitalProduct.delete({ where: { id } });
    }
    memoryProducts = memoryProducts.filter((p) => p.id !== id);
    return { id };
  }
};
