/**
 * Idempotent Database Seed Script for Growfinty 2.0
 *
 * Safely seeds initial content for:
 *  - Digital Store Products (digital_products)
 *  - Affiliate Hub Tools (affiliate_products)
 *  - Blog Posts (blog_posts)
 *  - Free Resources (resources)
 *
 * Uses `upsert` on unique `slug` with `update: {}` so:
 *  - Re-running never creates duplicates
 *  - Existing records / admin edits are never overwritten
 *  - Existing users, courses, and purchases are untouched
 *
 * Usage:
 *   cd server && npm run prisma:seed
 */

import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const digitalProducts = [
  {
    title: 'Complete Advanced Excel & VBA Automation Handbook',
    slug: 'complete-advanced-excel-vba-handbook',
    description: 'Comprehensive 180-page digital guide covering XLOOKUP, Power Query, dynamic arrays, and practical VBA macros for business automation.',
    category: 'ebooks',
    fileType: 'PDF',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80',
    fileUrl: 'https://www.growfinty.com/free-resources',
    price: 499,
    discountedPrice: 299,
    whatsIncluded: ['180-page illustrated PDF', '25 ready-to-use VBA snippets', 'Practice workbook exercises', 'Lifetime updates'],
    isPublished: true,
  },
  {
    title: 'MIS Reporting & KPI Dashboard Excel Template Pack',
    slug: 'mis-reporting-kpi-dashboard-template-pack',
    description: '10 plug-and-play executive MIS, sales, inventory, and finance dashboard templates built in Microsoft Excel.',
    category: 'templates',
    fileType: 'XLSX',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
    fileUrl: 'https://www.growfinty.com/free-resources',
    price: 799,
    discountedPrice: 449,
    whatsIncluded: ['10 dynamic Excel dashboard files', 'Automated charts & slicers', 'Setup walkthrough PDF'],
    isPublished: true,
  },
  {
    title: 'GST, TDS & Practical Accounting Concise Study Notes',
    slug: 'gst-tds-practical-accounting-study-notes',
    description: 'Exam- and interview-ready study notes summarizing GST return filing, TDS sections, and tally reconciliation workflows.',
    category: 'notes',
    fileType: 'PDF',
    thumbnail: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&auto=format&fit=crop&q=80',
    fileUrl: 'https://www.growfinty.com/free-resources',
    price: 299,
    discountedPrice: 149,
    whatsIncluded: ['90-page structured PDF notes', 'TDS rate quick-reference table', 'GST reconciliation checklist'],
    isPublished: true,
  },
  {
    title: 'SQL & Power BI Analyst Interview Cheat Sheet',
    slug: 'sql-power-bi-analyst-cheat-sheet',
    description: 'High-density visual cheat sheet covering SQL joins, window functions, CTEs, and essential DAX formulas.',
    category: 'cheatsheets',
    fileType: 'PDF',
    thumbnail: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=800&auto=format&fit=crop&q=80',
    fileUrl: 'https://www.growfinty.com/free-resources',
    price: 0,
    discountedPrice: null,
    whatsIncluded: ['6-page printable PDF', '30+ SQL & DAX examples'],
    isPublished: true,
  },
];

const affiliateProducts = [
  {
    name: 'Notion Workspace',
    slug: 'notion-workspace',
    category: 'productivity',
    description: 'All-in-one workspace for notes, project trackers, SOP documentation, and team wikis.',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png',
    bestFor: 'Students, solo creators, and operations teams',
    pricing: 'Free tier / Plus from $10/mo',
    pros: ['Flexible databases and templates', 'Generous free plan', 'Fast cross-device sync'],
    cons: ['Steep learning curve for complex relations', 'Limited offline editing'],
    badge: "Editor's Choice",
    ctaText: 'Try Notion Free',
    affiliateUrl: 'https://www.notion.so/',
    isPublished: true,
  },
  {
    name: 'Hostinger Cloud & Web Hosting',
    slug: 'hostinger-web-hosting',
    category: 'hosting',
    description: 'Affordable, high-speed web hosting with free SSL, automated backups, and beginner-friendly control panel.',
    logo: null,
    bestFor: 'Portfolio sites, blogs, and small business websites',
    pricing: 'Plans starting around ₹149/mo',
    pros: ['Fast LiteSpeed servers', '24/7 live chat support', 'Free domain on annual plans'],
    cons: ['Renewal pricing is higher than intro rate'],
    badge: 'Best Value',
    ctaText: 'Explore Hosting',
    affiliateUrl: 'https://www.hostinger.com/',
    isPublished: true,
  },
  {
    name: 'ChatGPT Plus & AI Productivity',
    slug: 'chatgpt-plus-ai',
    category: 'ai',
    description: 'AI assistant for drafting formulas, writing Python/VBA scripts, summarizing reports, and accelerating research.',
    logo: null,
    bestFor: 'Analysts, developers, and business professionals',
    pricing: 'Free tier / Plus $20/mo',
    pros: ['Strong code & formula generation', 'Data analysis file uploads', 'Custom GPT workflows'],
    cons: ['Requires human verification for financial numbers'],
    badge: 'Most Popular',
    ctaText: 'Visit ChatGPT',
    affiliateUrl: 'https://chat.openai.com/',
    isPublished: true,
  },
  {
    name: 'Canva Pro Design Suite',
    slug: 'canva-pro-design',
    category: 'software',
    description: 'Drag-and-drop visual design platform for presentations, social media graphics, resumes, and PDF e-books.',
    logo: null,
    bestFor: 'Educators, marketers, and digital product creators',
    pricing: 'Free tier / Pro ₹499/mo',
    pros: ['Thousands of ready templates', 'Brand kit & background remover', 'Easy PDF & presentation export'],
    cons: ['Less granular control than Adobe Illustrator'],
    badge: 'Creator Pick',
    ctaText: 'Start Designing',
    affiliateUrl: 'https://www.canva.com/',
    isPublished: true,
  },
];

const blogPosts = [
  {
    title: '10 Excel Formulas Every Finance & Operations Analyst Must Master in 2026',
    slug: '10-excel-formulas-every-analyst-must-master',
    excerpt: 'Move beyond basic VLOOKUP. Learn XLOOKUP, SUMIFS, INDEX-MATCH, FILTER, and LET to cut spreadsheet reporting time in half.',
    content: `Modern finance and operations teams rely on clean, fast spreadsheets.\n\n1. XLOOKUP: Replaces VLOOKUP and HLOOKUP with flexible left-or-right lookups and built-in error handling.\n2. SUMIFS & COUNTIFS: Aggregate multi-criteria business metrics in seconds.\n3. FILTER & UNIQUE: Build dynamic reporting tables without manual copy-paste.\n4. LET & LAMBDA: Name intermediate calculations inside formulas for cleaner auditing.\n\nPractice each formula on real monthly MIS datasets to build speed and accuracy.`,
    category: 'Data Analytics',
    tags: ['Excel', 'MIS', 'Formulas', 'Productivity'],
    author: 'Growfinty Editorial Team',
    coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&auto=format&fit=crop&q=80',
    readTime: '6 min read',
    seoTitle: '10 Essential Excel Formulas for Analysts (2026 Guide)',
    metaDescription: 'Master XLOOKUP, SUMIFS, FILTER, and dynamic arrays to automate Excel reports and accelerate your analytics career.',
    isFeatured: true,
    isPublished: true,
  },
  {
    title: 'How to Automate Repetitive Office Reports Using Excel VBA & Power Query',
    slug: 'automate-office-reports-excel-vba-power-query',
    excerpt: 'A practical roadmap for combining Power Query data cleaning with one-click VBA macros to eliminate manual weekly reporting.',
    content: `If you spend hours cleaning CSV exports every Monday morning, Power Query and VBA can turn that 2-hour chore into a 10-second refresh.\n\nStart with Power Query to import, unpivot, trim, and merge files from a folder. Then add a lightweight VBA macro to refresh all connections, format summary sheets, and export PDFs automatically.`,
    category: 'Productivity',
    tags: ['VBA', 'Power Query', 'Automation', 'Excel'],
    author: 'Mr. Abhishek Kumar',
    coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&auto=format&fit=crop&q=80',
    readTime: '5 min read',
    seoTitle: 'Automate Office Reports with Power Query & VBA',
    metaDescription: 'Step-by-step guide to automating repetitive Excel and MIS reports using Power Query and VBA macros.',
    isFeatured: false,
    isPublished: true,
  },
  {
    title: 'Building a Job-Ready Portfolio in Accounting, MIS & Data Analytics',
    slug: 'job-ready-portfolio-accounting-mis-analytics',
    excerpt: 'Stand out to hiring managers by showcasing real dashboards, reconciliation trackers, and documented case studies instead of just certificates.',
    content: `Employers hire problem solvers. Instead of listing tool names on your resume, build 3 concrete portfolio artifacts:\n\n- A dynamic Sales & Profit MIS Dashboard\n- An Automated Inventory Reorder & Aging Tracker\n- A clean SQL + Power BI KPI case study with business insights\n\nDocument the problem, your approach, and the hours saved.`,
    category: 'Career',
    tags: ['Career', 'Portfolio', 'MIS', 'Analytics'],
    author: 'Growfinty Editorial Team',
    coverImage: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&auto=format&fit=crop&q=80',
    readTime: '4 min read',
    seoTitle: 'Build a Job-Ready Portfolio in MIS & Data Analytics',
    metaDescription: 'Learn what projects to include in your Excel, MIS, and Data Analytics portfolio to land better roles.',
    isFeatured: false,
    isPublished: true,
  },
];

const resources = [
  {
    title: '50+ Essential Excel Keyboard Shortcuts Cheat Sheet',
    slug: '50-essential-excel-keyboard-shortcuts',
    description: 'Printable 2-page PDF with navigation, formatting, formula auditing, and Pivot Table shortcuts for Windows & Mac.',
    category: 'Cheat Sheets',
    fileType: 'PDF',
    downloadUrl: 'https://www.growfinty.com/courses',
    isPublished: true,
  },
  {
    title: 'Monthly Business Expense & Cashflow Tracker',
    slug: 'monthly-business-expense-cashflow-tracker',
    description: 'Clean, ready-to-use spreadsheet template for tracking income, GST input/output, and monthly operating expenses.',
    category: 'Templates',
    fileType: 'XLSX',
    downloadUrl: 'https://www.growfinty.com/courses',
    isPublished: true,
  },
  {
    title: 'Data Analyst & MIS Executive Interview Preparation Guide',
    slug: 'data-analyst-mis-interview-prep-guide',
    description: 'Top 40 practical Excel, SQL, and scenario-based MIS interview questions with concise model answers.',
    category: 'Career Guides',
    fileType: 'PDF',
    downloadUrl: 'https://www.growfinty.com/courses',
    isPublished: true,
  },
  {
    title: 'Python & SQL Quick Syntax Reference Notes',
    slug: 'python-sql-quick-syntax-notes',
    description: 'Condensed study notes for pandas DataFrames, joins, aggregations, and data cleaning patterns.',
    category: 'Study Notes',
    fileType: 'PDF',
    downloadUrl: 'https://www.growfinty.com/courses',
    isPublished: true,
  },
];

async function main() {
  console.log('Starting idempotent Growfinty 2.0 seed...');

  for (const item of digitalProducts) {
    await prisma.digitalProduct.upsert({
      where: { slug: item.slug },
      update: {},
      create: item,
    });
  }
  console.log(`Seeded/verified ${digitalProducts.length} digital products.`);

  for (const item of affiliateProducts) {
    await prisma.affiliateProduct.upsert({
      where: { slug: item.slug },
      update: {},
      create: item,
    });
  }
  console.log(`Seeded/verified ${affiliateProducts.length} affiliate products.`);

  for (const item of blogPosts) {
    await prisma.blogPost.upsert({
      where: { slug: item.slug },
      update: {},
      create: item,
    });
  }
  console.log(`Seeded/verified ${blogPosts.length} blog posts.`);

  for (const item of resources) {
    await prisma.resource.upsert({
      where: { slug: item.slug },
      update: {},
      create: item,
    });
  }
  console.log(`Seeded/verified ${resources.length} free resources.`);

  console.log('Seed completed cleanly.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
