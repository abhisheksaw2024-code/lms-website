import crypto from 'crypto';
import { prisma } from '../config/db.js';
import { isDatabaseAvailable, slugify } from '../utils/dbHelper.js';

const initialAffiliateProducts = [
  {
    id: 'aff-1',
    slug: 'chatgpt-plus',
    name: 'ChatGPT Plus',
    category: 'ai',
    description: 'The most powerful AI assistant for writing, coding, research, and problem-solving.',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/ChatGPT_logo.svg/120px-ChatGPT_logo.svg.png',
    bestFor: 'Students, writers, developers',
    pricing: 'From $20/month',
    pros: ['Incredibly versatile', 'Latest multimodal models', 'Code interpreter & plugins'],
    cons: ['Subscription cost', 'Requires internet'],
    badge: 'Most Popular',
    ctaText: 'Try ChatGPT Plus',
    affiliateUrl: 'https://chat.openai.com',
    isPublished: true,
    clicksCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'aff-2',
    slug: 'hostinger',
    name: 'Hostinger',
    category: 'hosting',
    description: 'Affordable, fast web hosting with excellent uptime and beginner-friendly tools.',
    logo: 'https://www.hostinger.com/logos/hostinger-logo-purple.svg',
    bestFor: 'Bloggers, small businesses, students',
    pricing: 'From ₹79/month',
    pros: ['Very affordable', 'Fast loading speed', '24/7 support'],
    cons: ['Renewal prices higher', 'Limited free email'],
    badge: 'Best Value',
    ctaText: 'Get Hostinger',
    affiliateUrl: 'https://hostinger.com',
    isPublished: true,
    clicksCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'aff-3',
    slug: 'notion',
    name: 'Notion',
    category: 'productivity',
    description: 'All-in-one workspace for notes, tasks, databases, wikis and project management.',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png',
    bestFor: 'Teams, students, freelancers',
    pricing: 'Free / $8 per month',
    pros: ['Incredibly flexible', 'Generous free tier', 'Great templates'],
    cons: ['Learning curve', 'Offline mode limited'],
    badge: "Editor's Choice",
    ctaText: 'Try Notion Free',
    affiliateUrl: 'https://notion.so',
    isPublished: true,
    clicksCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'aff-4',
    slug: 'canva',
    name: 'Canva Pro',
    category: 'software',
    description: 'Professional graphic design platform with 1M+ templates and AI-powered tools.',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bb/Canva_Logo.svg/200px-Canva_Logo.svg.png',
    bestFor: 'Designers, marketers, educators',
    pricing: 'Free / Pro ₹499/month',
    pros: ['Huge template library', 'AI features', 'Team collaboration'],
    cons: ['Advanced vector design limitations'],
    badge: 'Recommended',
    ctaText: 'Try Canva',
    affiliateUrl: 'https://canva.com',
    isPublished: true,
    clicksCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

let memoryAffiliate = JSON.parse(JSON.stringify(initialAffiliateProducts));

export const affiliateService = {
  async getPublished({ category = 'all', search = '' } = {}) {
    if (await isDatabaseAvailable()) {
      return prisma.affiliateProduct.findMany({
        where: {
          isPublished: true,
          ...(category && category !== 'all' ? { category } : {}),
          ...(search ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ]
          } : {})
        },
        orderBy: { clicksCount: 'desc' }
      });
    }
    const q = search.toLowerCase();
    return memoryAffiliate.filter((p) => {
      if (!p.isPublished) return false;
      if (category && category !== 'all' && p.category !== category) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) return false;
      return true;
    });
  },

  async getBySlug(slug) {
    if (await isDatabaseAvailable()) {
      return prisma.affiliateProduct.findUnique({ where: { slug } });
    }
    return memoryAffiliate.find((p) => p.slug === slug) || null;
  },

  async trackClick(id, { ipAddress = null, userAgent = null } = {}) {
    if (await isDatabaseAvailable()) {
      const product = await prisma.affiliateProduct.findUnique({ where: { id } });
      if (!product) return null;
      await prisma.$transaction([
        prisma.affiliateClick.create({ data: { productId: id, ipAddress, userAgent } }),
        prisma.affiliateProduct.update({ where: { id }, data: { clicksCount: { increment: 1 } } })
      ]);
      return product.affiliateUrl;
    }
    const product = memoryAffiliate.find((p) => p.id === id);
    if (!product) return null;
    product.clicksCount = (product.clicksCount || 0) + 1;
    return product.affiliateUrl;
  },

  async getAllAdmin() {
    if (await isDatabaseAvailable()) {
      return prisma.affiliateProduct.findMany({ orderBy: { createdAt: 'desc' } });
    }
    return memoryAffiliate;
  },

  async create(data) {
    const slug = data.slug || slugify(data.name);
    if (await isDatabaseAvailable()) {
      return prisma.affiliateProduct.create({
        data: {
          name: data.name,
          slug,
          category: data.category,
          description: data.description,
          logo: data.logo || null,
          bestFor: data.bestFor || null,
          pricing: data.pricing || null,
          pros: Array.isArray(data.pros) ? data.pros : [],
          cons: Array.isArray(data.cons) ? data.cons : [],
          badge: data.badge || null,
          ctaText: data.ctaText || 'Visit Website',
          affiliateUrl: data.affiliateUrl,
          isPublished: data.isPublished !== false,
        }
      });
    }
    const item = {
      id: crypto.randomUUID(),
      name: data.name,
      slug,
      category: data.category,
      description: data.description,
      logo: data.logo || null,
      bestFor: data.bestFor || null,
      pricing: data.pricing || null,
      pros: Array.isArray(data.pros) ? data.pros : [],
      cons: Array.isArray(data.cons) ? data.cons : [],
      badge: data.badge || null,
      ctaText: data.ctaText || 'Visit Website',
      affiliateUrl: data.affiliateUrl,
      isPublished: data.isPublished !== false,
      clicksCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    memoryAffiliate.unshift(item);
    return item;
  },

  async update(id, data) {
    const payload = {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.slug !== undefined && data.slug && { slug: slugify(data.slug) }),
      ...(data.category !== undefined && { category: data.category }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.logo !== undefined && { logo: data.logo || null }),
      ...(data.bestFor !== undefined && { bestFor: data.bestFor || null }),
      ...(data.pricing !== undefined && { pricing: data.pricing || null }),
      ...(data.pros !== undefined && { pros: Array.isArray(data.pros) ? data.pros : [] }),
      ...(data.cons !== undefined && { cons: Array.isArray(data.cons) ? data.cons : [] }),
      ...(data.badge !== undefined && { badge: data.badge || null }),
      ...(data.ctaText !== undefined && { ctaText: data.ctaText || 'Visit Website' }),
      ...(data.affiliateUrl !== undefined && { affiliateUrl: data.affiliateUrl }),
      ...(data.isPublished !== undefined && { isPublished: Boolean(data.isPublished) }),
    };

    if (await isDatabaseAvailable()) {
      return prisma.affiliateProduct.update({ where: { id }, data: payload });
    }
    const idx = memoryAffiliate.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    memoryAffiliate[idx] = { ...memoryAffiliate[idx], ...payload, updatedAt: new Date() };
    return memoryAffiliate[idx];
  },

  async remove(id) {
    if (await isDatabaseAvailable()) {
      return prisma.affiliateProduct.delete({ where: { id } });
    }
    memoryAffiliate = memoryAffiliate.filter((p) => p.id !== id);
    return { id };
  }
};
