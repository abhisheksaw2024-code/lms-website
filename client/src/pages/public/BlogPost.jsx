import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, User, Share2, Tag, Newspaper, Loader2 } from 'lucide-react';
import { blogApi } from '../../services/platformApi';
import { useToast } from '../../context/ToastContext';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';

export const BlogPost = () => {
  const { slug } = useParams();
  const toast = useToast();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const setMetaTag = (attrName, attrValue, content) => {
      if (!content) return null;
      let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
      const prev = el?.getAttribute('content') || '';
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrValue);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
      return { el, prev };
    };

    let canonicalEl = null;
    let prevCanonical = '';
    const updatedMetas = [];

    blogApi.getPostBySlug(slug)
      .then((d) => {
        if (mounted && d.success && d.post) {
          setPost(d.post);
          const seoTitle = d.post.seoTitle || d.post.title;
          const seoDesc = d.post.metaDescription || d.post.excerpt || '';
          if (seoTitle) document.title = `${seoTitle} | Growfinty`;

          const mDesc = setMetaTag('name', 'description', seoDesc);
          const ogTitle = setMetaTag('property', 'og:title', seoTitle);
          const ogDesc = setMetaTag('property', 'og:description', seoDesc);
          const ogType = setMetaTag('property', 'og:type', 'article');
          const ogImg = d.post.coverImage ? setMetaTag('property', 'og:image', d.post.coverImage) : null;
          [mDesc, ogTitle, ogDesc, ogType, ogImg].forEach((m) => { if (m) updatedMetas.push(m); });

          canonicalEl = document.querySelector('link[rel="canonical"]');
          if (!canonicalEl) {
            canonicalEl = document.createElement('link');
            canonicalEl.setAttribute('rel', 'canonical');
            document.head.appendChild(canonicalEl);
          } else {
            prevCanonical = canonicalEl.getAttribute('href') || '';
          }
          canonicalEl.setAttribute('href', `${window.location.origin}/blog/${d.post.slug || slug}`);
        }
      })
      .catch(() => {})
      .finally(() => { if (mounted) setLoading(false); });

    return () => {
      mounted = false;
      document.title = 'Growfinty — Learn Skills. Access Resources. Grow Your Career.';
      updatedMetas.forEach(({ el, prev }) => {
        if (prev) el.setAttribute('content', prev);
        else el.removeAttribute('content');
      });
      if (canonicalEl && prevCanonical) canonicalEl.setAttribute('href', prevCanonical);
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="py-24 flex items-center justify-center gap-2 text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin text-growAmber-500" />
        <span>Loading article...</span>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Article Not Found</h2>
        <Link to="/blog"><Button variant="outline">Back to Blog</Button></Link>
      </div>
    );
  }

  const formattedDate = post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : '';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-growBlue-600 transition mb-8">
        <ArrowLeft className="w-4 h-4" />
        Back to Blog
      </Link>

      <article className="space-y-6">
        <div className="space-y-4">
          <Badge variant="warning" icon={Newspaper}>{post.category}</Badge>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white leading-tight">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pb-4 border-b border-slate-200 dark:border-slate-800">
            <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> {post.author}</span>
            {formattedDate && <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {formattedDate}</span>}
            <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {post.readTime}</span>
          </div>
        </div>

        {post.coverImage && (
          <div className="rounded-2xl overflow-hidden aspect-video border border-slate-200 dark:border-slate-800">
            <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="space-y-4 text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line text-base">
          {post.content}
        </div>

        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
            <Tag className="w-3.5 h-3.5" />
            {(post.tags || []).map((t, i) => (
              <span key={i} className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-growNavy-900 text-slate-600 dark:text-slate-300">
                #{t}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href);
              toast.success('Article link copied!');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-growBlue-600 dark:text-growBlue-400 hover:underline"
          >
            <Share2 className="w-3.5 h-3.5" /> Share Link
          </button>
        </div>
      </article>
    </div>
  );
};
