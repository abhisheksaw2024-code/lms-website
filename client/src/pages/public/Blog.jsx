import React, { useState, useEffect } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import { Link } from 'react-router-dom';
import { Newspaper, Search, Clock, ArrowRight, User, Calendar, Loader2 } from 'lucide-react';
import { blogApi } from '../../services/platformApi';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';

const CATEGORIES = ['All', 'Technology', 'Programming', 'AI & ML', 'Data Analytics', 'Career', 'Digital Marketing', 'Productivity'];

const PostCard = ({ post, featured = false }) => {
  const formattedDate = post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : '';

  if (featured) {
    return (
      <Link to={`/blog/${post.slug}`} className="block group">
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 md:flex">
          <div className="relative md:w-1/2 aspect-video md:aspect-auto overflow-hidden bg-slate-100 dark:bg-growNavy-900">
            {post.coverImage && (
              <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            )}
          </div>
          <div className="p-6 md:p-8 md:w-1/2 flex flex-col justify-center space-y-3 bg-white dark:bg-growNavy-900">
            <Badge variant="primary">{post.category}</Badge>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight group-hover:text-growBlue-600 dark:group-hover:text-growBlue-400 transition-colors">
              {post.title}
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed line-clamp-3">{post.excerpt}</p>
            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-2">
              <span className="flex items-center gap-1"><User className="w-3 h-3" />{post.author}</span>
              {formattedDate && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{formattedDate}</span>}
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{post.readTime}</span>
            </div>
            <div className="pt-2">
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-growBlue-600 dark:text-growBlue-400">
                Read Article <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/blog/${post.slug}`} className="block group">
      <Card className="p-0 overflow-hidden border border-slate-200 dark:border-slate-800 hover:shadow-card-hover transition-all duration-300 h-full flex flex-col">
        <div className="aspect-video overflow-hidden bg-slate-100 dark:bg-growNavy-900">
          {post.coverImage && (
            <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          )}
        </div>
        <div className="p-5 flex-1 flex flex-col space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-growBlue-500 dark:text-growBlue-400 uppercase tracking-wide">{post.category}</span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-xs text-slate-400 flex items-center gap-1"><Clock className="w-3 h-3" />{post.readTime}</span>
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white leading-snug line-clamp-2 text-sm group-hover:text-growBlue-600 dark:group-hover:text-growBlue-400 transition-colors flex-1">
            {post.title}
          </h3>
          <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed line-clamp-2">{post.excerpt}</p>
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="flex items-center gap-1.5 text-xs text-slate-500"><User className="w-3 h-3" />{post.author}</span>
            <span className="text-xs text-slate-400">{formattedDate}</span>
          </div>
        </div>
      </Card>
    </Link>
  );
};

export const Blog = () => {
  usePageTitle('Blog & Articles', 'Practical guides, career tips, tool reviews and tutorials written by industry professionals.');
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const delay = searchQuery.trim() ? 200 : 0;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await blogApi.getPosts({ category: activeCategory, search: searchQuery.trim() });
        if (mounted && data.success) setPosts(data.posts || []);
      } catch (err) {
        console.error('Failed to fetch blog posts:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }, delay);
    return () => { mounted = false; clearTimeout(timer); };
  }, [activeCategory, searchQuery]);

  const featured = !searchQuery && activeCategory === 'All' ? posts[0] : null;
  const gridPosts = featured ? posts.slice(1) : posts;

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-[#123B32] via-[#194E42] to-[#258B67] py-16 px-4">
        <div className="max-w-7xl mx-auto text-center space-y-5">
          <Badge variant="warning" icon={Newspaper} className="!bg-white/15 !text-[#F2B95D] !border-white/20">Blog & Articles</Badge>
          <h1 className="text-3xl sm:text-5xl font-black !text-white">
            Insights for <span className="!text-[#F2B95D]">Modern Learners</span>
          </h1>
          <p className="!text-[#E8F3ED] max-w-2xl mx-auto text-base sm:text-lg">
            Practical guides, career tips, tool reviews and tutorials written by industry professionals.
          </p>
          <div className="max-w-xl mx-auto">
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/15 backdrop-blur border border-white/25 focus-within:border-[#F2B95D] transition">
              <Search className="w-5 h-5 text-white/80 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input-minimal bg-transparent flex-1 outline-none border-none !text-white placeholder-white/75 text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {featured && (
          <section>
            <div className="flex items-center gap-2 mb-6">
              <span className="font-bold text-slate-900 dark:text-white">Featured Article</span>
              <Badge variant="warning">Editor's Pick</Badge>
            </div>
            <PostCard post={featured} featured />
          </section>
        )}

        <div className="flex items-center gap-2 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all border ${
                activeCategory === cat
                  ? 'bg-growAmber-500 text-white border-growAmber-500'
                  : 'bg-white dark:bg-growNavy-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-growAmber-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-20 flex items-center justify-center gap-2 text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin text-growAmber-500" />
            <span>Loading articles...</span>
          </div>
        ) : gridPosts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {gridPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center space-y-3">
            <Newspaper className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
            <p className="text-slate-500">No articles found</p>
          </div>
        )}
      </div>
    </div>
  );
};
