import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { usePageTitle } from '../../hooks/usePageTitle';
import { Search, BookOpen, Store, Newspaper, Gift, Link as LinkIcon, ArrowRight, Loader2 } from 'lucide-react';
import { platformApi } from '../../services/platformApi';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';

export const SearchResults = () => {
  usePageTitle('Search Results', 'Search courses, digital products, blog articles, free resources, and recommended tools on Growfinty.');
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [activeType, setActiveType] = useState('all');
  const [results, setResults] = useState({
    courses: [],
    digitalProducts: [],
    affiliateProducts: [],
    blogPosts: [],
    resources: [],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => {
    const q = searchParams.get('q') || '';
    if (!q.trim()) {
      setResults({ courses: [], digitalProducts: [], affiliateProducts: [], blogPosts: [], resources: [] });
      return;
    }
    let mounted = true;
    setLoading(true);
    platformApi.globalSearch(q)
      .then((data) => {
        if (mounted && data.success && data.results) {
          setResults(data.results);
        }
      })
      .catch(() => {})
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSearchParams(query.trim() ? { q: query.trim() } : {});
  };

  const currentQuery = searchParams.get('q') || '';
  const totalCount =
    results.courses.length +
    results.digitalProducts.length +
    results.affiliateProducts.length +
    results.blogPosts.length +
    results.resources.length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-4">
        <Badge variant="primary" icon={Search}>Global Search</Badge>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white">
          {currentQuery ? `Results for "${currentQuery}" (${totalCount})` : 'Search Growfinty'}
        </h1>

        <form onSubmit={handleSubmit} className="flex items-center gap-2 max-w-2xl">
          <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl bg-white dark:bg-growNavy-900 border border-slate-200 dark:border-slate-700 focus-within:border-growBlue-500">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses, digital products, blog posts, tools..."
              className="flex-1 bg-transparent outline-none text-sm text-slate-900 dark:text-white"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-3 rounded-xl bg-growBlue-500 text-white font-semibold text-sm hover:bg-growBlue-600 transition"
          >
            Search
          </button>
        </form>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {[
          { id: 'all', label: `All (${totalCount})`, icon: Search },
          { id: 'courses', label: `Courses (${results.courses.length})`, icon: BookOpen },
          { id: 'store', label: `Digital Store (${results.digitalProducts.length})`, icon: Store },
          { id: 'blog', label: `Blog (${results.blogPosts.length})`, icon: Newspaper },
          { id: 'affiliate', label: `Affiliate Tools (${results.affiliateProducts.length})`, icon: LinkIcon },
          { id: 'resources', label: `Free Resources (${results.resources.length})`, icon: Gift },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveType(tab.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                activeType === tab.id
                  ? 'bg-growBlue-500 text-white border-growBlue-500'
                  : 'bg-white dark:bg-growNavy-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-slate-500 py-12">
          <Loader2 className="w-5 h-5 animate-spin text-growBlue-500" />
          <span>Searching across Growfinty...</span>
        </div>
      ) : (
        <div className="space-y-8">
          {(activeType === 'all' || activeType === 'courses') && results.courses.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-growBlue-500" /> Courses ({results.courses.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.courses.map((course) => (
                  <Link key={course.id} to={`/courses/${course.slug}`}>
                    <Card className="p-4 border border-slate-200 dark:border-slate-800 hover:border-growBlue-400 transition space-y-2">
                      <Badge variant="primary" size="xs">{course.category}</Badge>
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm line-clamp-2">{course.title}</h3>
                      <p className="text-xs text-slate-500 line-clamp-2">{course.description}</p>
                      <div className="pt-2 flex items-center justify-between text-xs font-semibold text-growBlue-600">
                        <span>₹{course.discountedPrice ?? course.price}</span>
                        <span className="inline-flex items-center gap-1">View <ArrowRight className="w-3 h-3" /></span>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {(activeType === 'all' || activeType === 'store') && results.digitalProducts.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Store className="w-4 h-4 text-growPurple-500" /> Digital Store ({results.digitalProducts.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.digitalProducts.map((p) => (
                  <Link key={p.id} to={`/digital-store/${p.slug}`}>
                    <Card className="p-4 border border-slate-200 dark:border-slate-800 hover:border-growPurple-400 transition space-y-2">
                      <Badge variant="primary" size="xs">{p.category}</Badge>
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm">{p.title}</h3>
                      <p className="text-xs text-slate-500 line-clamp-2">{p.description}</p>
                      <div className="pt-2 flex items-center justify-between text-xs font-semibold text-growPurple-600">
                        <span>₹{p.discountedPrice ?? p.price}</span>
                        <span className="inline-flex items-center gap-1">View <ArrowRight className="w-3 h-3" /></span>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {(activeType === 'all' || activeType === 'blog') && results.blogPosts.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Newspaper className="w-4 h-4 text-growAmber-500" /> Blog ({results.blogPosts.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.blogPosts.map((post) => (
                  <Link key={post.id} to={`/blog/${post.slug}`}>
                    <Card className="p-4 border border-slate-200 dark:border-slate-800 hover:border-growAmber-400 transition space-y-2">
                      <Badge variant="warning" size="xs">{post.category}</Badge>
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm line-clamp-2">{post.title}</h3>
                      <p className="text-xs text-slate-500 line-clamp-2">{post.excerpt}</p>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {(activeType === 'all' || activeType === 'affiliate') && results.affiliateProducts.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <LinkIcon className="w-4 h-4 text-growGreen-500" /> Affiliate Tools ({results.affiliateProducts.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.affiliateProducts.map((tool) => (
                  <Link key={tool.id} to={`/affiliate/${tool.slug}`}>
                    <Card className="p-4 border border-slate-200 dark:border-slate-800 hover:border-growGreen-400 transition space-y-2">
                      <Badge variant="success" size="xs">{tool.category}</Badge>
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm">{tool.name}</h3>
                      <p className="text-xs text-slate-500 line-clamp-2">{tool.description}</p>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {(activeType === 'all' || activeType === 'resources') && results.resources.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Gift className="w-4 h-4 text-growBlue-500" /> Free Resources ({results.resources.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.resources.map((res) => (
                  <Link key={res.id} to="/free-resources">
                    <Card className="p-4 border border-slate-200 dark:border-slate-800 hover:border-growBlue-400 transition space-y-2">
                      <Badge variant="primary" size="xs">{res.category}</Badge>
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm">{res.title}</h3>
                      <p className="text-xs text-slate-500 line-clamp-2">{res.description}</p>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {totalCount === 0 && currentQuery && (
            <div className="py-16 text-center text-slate-500">
              No results found for "{currentQuery}". Try another keyword.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
