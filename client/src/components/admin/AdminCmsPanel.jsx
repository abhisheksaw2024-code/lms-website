import React, { useState, useEffect, useCallback, useRef } from 'react';
import { adminApi } from '../../services/adminApi';
import { useToast } from '../../context/ToastContext';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { Input } from '../common/Input';
import {
  Plus, Trash2, Loader2, Store, Link as LinkIcon, Newspaper, Gift, Mail,
  ExternalLink, CheckCircle2, EyeOff, Edit2, X, Save, AlertCircle, RefreshCw
} from 'lucide-react';

const splitCsv = (val) =>
  String(val || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

const mapItemToForm = (activeTab, item) => {
  if (activeTab === 'digital-store') {
    return {
      title: item.title || '',
      slug: item.slug || '',
      category: item.category || '',
      price: item.price ?? '',
      discountedPrice: item.discountedPrice ?? '',
      fileType: item.fileType || 'PDF',
      fileUrl: item.fileUrl || '',
      thumbnail: item.thumbnail || '',
      whatsIncluded: Array.isArray(item.whatsIncluded) ? item.whatsIncluded.join(', ') : '',
      description: item.description || '',
      isPublished: item.isPublished !== false,
    };
  }
  if (activeTab === 'affiliate') {
    return {
      name: item.name || '',
      slug: item.slug || '',
      category: item.category || '',
      affiliateUrl: item.affiliateUrl || '',
      pricing: item.pricing || '',
      bestFor: item.bestFor || '',
      badge: item.badge || '',
      logo: item.logo || '',
      ctaText: item.ctaText || 'Visit Website',
      pros: Array.isArray(item.pros) ? item.pros.join(', ') : '',
      cons: Array.isArray(item.cons) ? item.cons.join(', ') : '',
      description: item.description || '',
      isPublished: item.isPublished !== false,
    };
  }
  if (activeTab === 'blog') {
    return {
      title: item.title || '',
      slug: item.slug || '',
      category: item.category || '',
      author: item.author || 'Growfinty Team',
      readTime: item.readTime || '5 min read',
      coverImage: item.coverImage || '',
      tags: Array.isArray(item.tags) ? item.tags.join(', ') : '',
      excerpt: item.excerpt || '',
      content: item.content || '',
      seoTitle: item.seoTitle || '',
      metaDescription: item.metaDescription || '',
      isFeatured: Boolean(item.isFeatured),
      isPublished: item.isPublished !== false,
    };
  }
  return {
    title: item.title || '',
    slug: item.slug || '',
    category: item.category || '',
    fileType: item.fileType || 'PDF',
    downloadUrl: item.downloadUrl || '',
    description: item.description || '',
    isPublished: item.isPublished !== false,
  };
};

export const AdminCmsPanel = ({ activeTab }) => {
  const toast = useToast();
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({});

  const loadItems = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      let data;
      if (activeTab === 'digital-store') data = await adminApi.getDigitalProducts();
      else if (activeTab === 'affiliate') data = await adminApi.getAffiliateProducts();
      else if (activeTab === 'blog') data = await adminApi.getBlogPosts();
      else if (activeTab === 'resources') data = await adminApi.getResources();
      else if (activeTab === 'newsletter') data = await adminApi.getNewsletterSubscribers();

      if (data?.success) {
        setItems(data.products || data.posts || data.resources || data.subscribers || []);
      } else {
        const msg = data?.error?.message || 'Failed to load CMS items';
        setLoadError(msg);
        toastRef.current.error(msg);
      }
    } catch (err) {
      const msg = err?.response?.data?.error?.message || err?.message || 'Failed to load CMS items';
      setLoadError(msg);
      toastRef.current.error(msg);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    setShowForm(false);
    setEditingId(null);
    setForm({});
    setItems([]);
    loadItems();
  }, [activeTab, loadItems]);

  const openCreate = () => {
    if (showForm && !editingId) {
      setShowForm(false);
      setForm({});
      return;
    }
    setEditingId(null);
    setForm({});
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm(mapItemToForm(activeTab, item));
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({});
  };

  const buildPayload = () => {
    if (activeTab === 'digital-store') {
      return {
        ...form,
        price: Number(form.price || 0),
        discountedPrice: form.discountedPrice !== '' && form.discountedPrice !== undefined ? Number(form.discountedPrice) : null,
        whatsIncluded: splitCsv(form.whatsIncluded),
      };
    }
    if (activeTab === 'affiliate') {
      return {
        ...form,
        pros: splitCsv(form.pros),
        cons: splitCsv(form.cons),
      };
    }
    if (activeTab === 'blog') {
      return {
        ...form,
        tags: splitCsv(form.tags),
        isFeatured: Boolean(form.isFeatured),
      };
    }
    return { ...form };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = buildPayload();

    try {
      if (editingId) {
        if (activeTab === 'digital-store') await adminApi.updateDigitalProduct(editingId, payload);
        else if (activeTab === 'affiliate') await adminApi.updateAffiliateProduct(editingId, payload);
        else if (activeTab === 'blog') await adminApi.updateBlogPost(editingId, payload);
        else if (activeTab === 'resources') await adminApi.updateResource(editingId, payload);
        toast.success('Updated successfully!');
      } else {
        if (activeTab === 'digital-store') await adminApi.createDigitalProduct(payload);
        else if (activeTab === 'affiliate') await adminApi.createAffiliateProduct(payload);
        else if (activeTab === 'blog') await adminApi.createBlogPost(payload);
        else if (activeTab === 'resources') await adminApi.createResource(payload);
        toast.success('Created successfully!');
      }
      closeForm();
      loadItems();
    } catch (err) {
      toast.error(err?.response?.data?.error?.message || `Failed to ${editingId ? 'update' : 'create'} item`);
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (item) => {
    try {
      const next = !item.isPublished;
      if (activeTab === 'digital-store') await adminApi.updateDigitalProduct(item.id, { isPublished: next });
      else if (activeTab === 'affiliate') await adminApi.updateAffiliateProduct(item.id, { isPublished: next });
      else if (activeTab === 'blog') await adminApi.updateBlogPost(item.id, { isPublished: next });
      else if (activeTab === 'resources') await adminApi.updateResource(item.id, { isPublished: next });
      toast.success(next ? 'Published' : 'Unpublished');
      loadItems();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      if (activeTab === 'digital-store') await adminApi.deleteDigitalProduct(id);
      else if (activeTab === 'affiliate') await adminApi.deleteAffiliateProduct(id);
      else if (activeTab === 'blog') await adminApi.deleteBlogPost(id);
      else if (activeTab === 'resources') await adminApi.deleteResource(id);
      toast.success('Deleted');
      if (editingId === id) closeForm();
      loadItems();
    } catch {
      toast.error('Failed to delete item');
    }
  };

  const meta = {
    'digital-store': { title: 'Digital Store Products', icon: Store, addLabel: 'Add Digital Product' },
    'affiliate': { title: 'Affiliate Hub Products', icon: LinkIcon, addLabel: 'Add Affiliate Tool' },
    'blog': { title: 'Blog Articles', icon: Newspaper, addLabel: 'Write Blog Post' },
    'resources': { title: 'Free Resources Library', icon: Gift, addLabel: 'Add Free Resource' },
    'newsletter': { title: 'Newsletter Subscribers', icon: Mail, addLabel: null },
  }[activeTab];

  if (!meta) return null;
  const HeaderIcon = meta.icon;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <HeaderIcon className="w-5 h-5 text-growBlue-400" />
          <h2 className="text-lg font-bold text-white">{meta.title} ({items.length})</h2>
        </div>
        {meta.addLabel && (
          <Button variant="primary" size="sm" icon={showForm && !editingId ? X : Plus} onClick={openCreate}>
            {showForm && !editingId ? 'Cancel' : meta.addLabel}
          </Button>
        )}
      </div>

      {/* Create / Edit Form */}
      {showForm && (
        <Card className="p-4 sm:p-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white">
              {editingId ? `Edit ${meta.title.replace(/s$/, '')}` : meta.addLabel}
            </h3>
            <button type="button" onClick={closeForm} className="p-1 text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeTab === 'digital-store' && (
              <>
                <Input label="Title" required value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                <Input label="SEO Slug (optional)" placeholder="auto-generated-from-title" value={form.slug || ''} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
                <Input label="Category (ebooks, notes, templates, cheatsheets)" required value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })} />
                <Input label="File Type (e.g. PDF, XLSX)" value={form.fileType || ''} onChange={(e) => setForm({ ...form, fileType: e.target.value })} />
                <Input label="Price (INR)" type="number" min="0" required value={form.price ?? ''} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                <Input label="Discounted Price (optional)" type="number" min="0" value={form.discountedPrice ?? ''} onChange={(e) => setForm({ ...form, discountedPrice: e.target.value })} />
                <Input label="Protected File URL" value={form.fileUrl || ''} onChange={(e) => setForm({ ...form, fileUrl: e.target.value })} />
                <Input label="Thumbnail URL" value={form.thumbnail || ''} onChange={(e) => setForm({ ...form, thumbnail: e.target.value })} />
                <div className="md:col-span-2">
                  <Input label="What's Included (comma-separated)" placeholder="PDF Guide, Source Templates, Lifetime Updates" value={form.whatsIncluded || ''} onChange={(e) => setForm({ ...form, whatsIncluded: e.target.value })} />
                </div>
                <div className="md:col-span-2">
                  <Input label="Description" required value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
              </>
            )}

            {activeTab === 'affiliate' && (
              <>
                <Input label="Product Name" required value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <Input label="SEO Slug (optional)" placeholder="auto-generated-from-name" value={form.slug || ''} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
                <Input label="Category (ai, software, hosting, productivity)" required value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })} />
                <Input label="Affiliate URL" required value={form.affiliateUrl || ''} onChange={(e) => setForm({ ...form, affiliateUrl: e.target.value })} />
                <Input label="Pricing (e.g. Free / $20 mo)" value={form.pricing || ''} onChange={(e) => setForm({ ...form, pricing: e.target.value })} />
                <Input label="Best For" value={form.bestFor || ''} onChange={(e) => setForm({ ...form, bestFor: e.target.value })} />
                <Input label="Badge (e.g. Editor's Choice)" value={form.badge || ''} onChange={(e) => setForm({ ...form, badge: e.target.value })} />
                <Input label="Logo URL" value={form.logo || ''} onChange={(e) => setForm({ ...form, logo: e.target.value })} />
                <Input label="CTA Text" value={form.ctaText || ''} placeholder="Visit Website" onChange={(e) => setForm({ ...form, ctaText: e.target.value })} />
                <Input label="Pros (comma-separated)" value={form.pros || ''} onChange={(e) => setForm({ ...form, pros: e.target.value })} />
                <Input label="Cons (comma-separated)" value={form.cons || ''} onChange={(e) => setForm({ ...form, cons: e.target.value })} />
                <div className="md:col-span-2">
                  <Input label="Description" required value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
              </>
            )}

            {activeTab === 'blog' && (
              <>
                <Input label="Article Title" required value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                <Input label="SEO Slug (optional)" placeholder="auto-generated-from-title" value={form.slug || ''} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
                <Input label="Blog Category (Programming, AI & ML, Career...)" required value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })} />
                <Input label="Author" value={form.author || ''} placeholder="Growfinty Team" onChange={(e) => setForm({ ...form, author: e.target.value })} />
                <Input label="Read Time" value={form.readTime || ''} placeholder="5 min read" onChange={(e) => setForm({ ...form, readTime: e.target.value })} />
                <Input label="Featured / Cover Image URL" value={form.coverImage || ''} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} />
                <Input label="Keywords / Tags (comma-separated)" value={form.tags || ''} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
                <Input label="SEO Meta Title" placeholder="Defaults to Article Title" value={form.seoTitle || ''} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} />
                <div className="md:col-span-2">
                  <Input label="SEO Meta Description" placeholder="150-160 character summary for search engines" value={form.metaDescription || ''} onChange={(e) => setForm({ ...form, metaDescription: e.target.value })} />
                </div>
                <div className="md:col-span-2">
                  <Input label="Excerpt" required value={form.excerpt || ''} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
                </div>
                <div className="md:col-span-2 space-y-1">
                  <label className="block text-xs font-semibold text-slate-300">Content</label>
                  <textarea
                    required
                    rows={6}
                    value={form.content || ''}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    className="w-full rounded-xl bg-growNavy-950 border border-slate-800 p-3 text-sm text-white outline-none focus:border-growBlue-500"
                  />
                </div>
                <label className="md:col-span-2 flex items-center gap-2 text-xs font-semibold text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.isFeatured)}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    className="rounded border-slate-700 bg-growNavy-950 text-growBlue-500"
                  />
                  <span>Mark as Featured Article</span>
                </label>
              </>
            )}

            {activeTab === 'resources' && (
              <>
                <Input label="Resource Title" required value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                <Input label="SEO Slug (optional)" placeholder="auto-generated-from-title" value={form.slug || ''} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
                <Input label="Category (Cheat Sheets, Study Notes, Templates, Career Guides)" required value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })} />
                <Input label="File Type (PDF, DOCX)" value={form.fileType || ''} onChange={(e) => setForm({ ...form, fileType: e.target.value })} />
                <div className="md:col-span-2">
                  <Input label="Download URL" required value={form.downloadUrl || ''} onChange={(e) => setForm({ ...form, downloadUrl: e.target.value })} />
                </div>
                <div className="md:col-span-2">
                  <Input label="Description" required value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
              </>
            )}

            <div className="md:col-span-2 flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-800">
              <Button type="button" variant="outline" size="sm" onClick={closeForm}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md" icon={Save} isLoading={saving}>
                {editingId ? 'Save Changes' : 'Save & Publish'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* List */}
      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin text-growBlue-400" />
          <span>Loading...</span>
        </div>
      ) : loadError ? (
        <Card className="p-8 text-center space-y-3 border border-rose-500/30 bg-rose-500/5">
          <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
          <p className="text-sm font-semibold text-rose-300">{loadError}</p>
          <Button variant="outline" size="sm" icon={RefreshCw} onClick={loadItems}>
            Retry
          </Button>
        </Card>
      ) : items.length === 0 ? (
        <Card className="p-10 text-center text-sm text-slate-400 border border-slate-800">
          No items found yet.
        </Card>
      ) : activeTab === 'newsletter' ? (
        <Card className="p-0 overflow-hidden border border-slate-800">
          <div className="divide-y divide-slate-800">
            {items.map((sub) => (
              <div key={sub.id} className="px-5 py-3.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-white">{sub.email}</span>
                <span className="text-slate-400">{new Date(sub.subscribedAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <Card key={item.id} className="p-5 border border-slate-800 flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Badge variant={item.isPublished ? 'success' : 'warning'} size="xs">
                      {item.isPublished ? 'Published' : 'Draft'}
                    </Badge>
                    {item.isFeatured && <Badge variant="primary" size="xs">Featured</Badge>}
                  </div>
                  <span className="text-[11px] text-slate-400">{item.category}</span>
                </div>
                <h3 className="font-bold text-white text-sm">{item.title || item.name}</h3>
                <p className="text-xs text-slate-400 line-clamp-2">{item.description || item.excerpt}</p>
                {activeTab === 'affiliate' && (
                  <div className="text-[11px] text-growGreen-400 flex items-center gap-1">
                    <ExternalLink className="w-3 h-3" /> {item.clicksCount || 0} outbound clicks
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-slate-800/70">
                <Button variant="outline" size="sm" icon={Edit2} onClick={() => openEdit(item)}>
                  Edit
                </Button>
                <Button variant="outline" size="sm" icon={item.isPublished ? EyeOff : CheckCircle2} onClick={() => handleTogglePublish(item)}>
                  {item.isPublished ? 'Unpublish' : 'Publish'}
                </Button>
                <Button variant="outline" size="sm" icon={Trash2} onClick={() => handleDelete(item.id)}>
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
