import React, { useState, useEffect } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Store, Search, BookMarked, FileText, Layers, Zap, Download,
  ShoppingCart, Eye, Loader2, Package
} from 'lucide-react';
import { digitalStoreApi } from '../../services/platformApi';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';

const CATEGORIES = [
  { id: 'all', name: 'All Products', icon: Package },
  { id: 'ebooks', name: 'E-Books', icon: BookMarked },
  { id: 'notes', name: 'Study Notes', icon: FileText },
  { id: 'templates', name: 'Templates', icon: Layers },
  { id: 'cheatsheets', name: 'Cheat Sheets', icon: Zap },
];

const ProductCard = ({ product }) => {
  const effectivePrice = product.discountedPrice ?? product.price;
  const discount = product.discountedPrice && product.price > product.discountedPrice
    ? Math.round((1 - product.discountedPrice / product.price) * 100)
    : 0;

  return (
    <Card className="group hover:shadow-card-hover transition-all duration-300 border border-slate-200 dark:border-slate-800 overflow-hidden p-0 flex flex-col">
      <div className="relative aspect-video overflow-hidden bg-slate-100 dark:bg-growNavy-900">
        {product.thumbnail ? (
          <img
            src={product.thumbnail}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-growNavy-900 to-growPurple-700/30">
            <Package className="w-10 h-10 text-white/40" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        {discount > 0 && (
          <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-growRose-500 text-white text-xs font-bold">
            -{discount}%
          </div>
        )}
        <div className="absolute top-2.5 right-2.5">
          <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur text-white text-xs font-semibold">
            {product.fileType || 'PDF'}
          </span>
        </div>
        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Link to={`/digital-store/${product.slug}`}>
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-slate-900 text-xs font-semibold hover:bg-slate-50 transition">
              <Eye className="w-3.5 h-3.5" /> Preview
            </button>
          </Link>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="text-xs font-semibold text-growBlue-500 dark:text-growBlue-400 uppercase tracking-wide mb-1">
            {product.category}
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white line-clamp-2 text-sm leading-snug group-hover:text-growBlue-600 dark:group-hover:text-growBlue-400 transition-colors">
            {product.title}
          </h3>
          <p className="text-slate-500 dark:text-slate-400 text-xs mt-1.5 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Download className="w-3.5 h-3.5" />
              {(product.downloadsCount || 0).toLocaleString()} downloads
            </span>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-black text-slate-900 dark:text-white">
                {effectivePrice === 0 ? 'Free' : `₹${effectivePrice}`}
              </span>
              {discount > 0 && (
                <span className="text-xs text-slate-400 line-through">₹{product.price}</span>
              )}
            </div>
            <Link to={`/digital-store/${product.slug}`}>
              <Button variant="primary" size="sm" icon={ShoppingCart}>
                {effectivePrice === 0 ? 'Get Free' : 'Buy'}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
};

export const DigitalStore = () => {
  usePageTitle('Digital Store', 'Download premium e-books, study notes, templates, and cheat sheets. Instant delivery to accelerate your learning.');
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || 'all');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [sortBy, setSortBy] = useState('popular');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cat = searchParams.get('category') || 'all';
    setActiveCategory(cat);
  }, [searchParams]);

  useEffect(() => {
    let mounted = true;
    const delay = searchQuery.trim() ? 200 : 0;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await digitalStoreApi.getProducts({
          category: activeCategory,
          search: searchQuery.trim(),
          sort: sortBy,
        });
        if (mounted && data.success) {
          setProducts(data.products || []);
        }
      } catch (err) {
        console.error('Failed to fetch digital products:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }, delay);
    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, [activeCategory, searchQuery, sortBy]);

  const handleCategoryChange = (catId) => {
    setActiveCategory(catId);
    setSearchParams(catId === 'all' ? {} : { category: catId }, { replace: true });
  };

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-br from-growNavy-950 via-growPurple-700/20 to-growNavy-900 py-16 px-4">
        <div className="max-w-7xl mx-auto text-center space-y-5">
          <Badge variant="primary" icon={Store}>Digital Store</Badge>
          <h1 className="text-3xl sm:text-5xl font-black !text-white">
            Premium Digital <span className="text-transparent bg-clip-text bg-gradient-to-r from-growPurple-500 to-growBlue-400">Resources</span>
          </h1>
          <p className="text-slate-300 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed">
            Download e-books, study notes, templates, cheat sheets and more. Instant delivery to accelerate your learning.
          </p>

          <div className="max-w-xl mx-auto">
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/10 backdrop-blur border border-white/20 focus-within:border-growBlue-400/60 transition">
              <Search className="w-5 h-5 text-white/60 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search e-books, notes, templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input-minimal bg-transparent flex-1 outline-none border-none !text-white placeholder-white/60 text-sm font-medium"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-2 flex-wrap">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all border ${
                    activeCategory === cat.id
                      ? 'bg-growBlue-500 text-white border-growBlue-500 shadow-glow-blue'
                      : 'bg-white dark:bg-growNavy-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-growBlue-300 dark:hover:border-growBlue-500/40'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {cat.name}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-500 dark:text-slate-400">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-sm px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-growNavy-900 text-slate-900 dark:text-white outline-none focus:border-growBlue-400"
            >
              <option value="popular">Most Popular</option>
              <option value="newest">Newest</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          Showing <span className="font-semibold text-slate-900 dark:text-white">{products.length}</span> products
          {searchQuery && <> for "<span className="font-semibold">{searchQuery}</span>"</>}
        </div>

        {loading ? (
          <div className="py-20 flex items-center justify-center gap-2 text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin text-growBlue-500" />
            <span>Loading digital products...</span>
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center space-y-3">
            <Package className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
            <p className="text-slate-500 dark:text-slate-400 font-medium">No products found</p>
            <p className="text-slate-400 dark:text-slate-500 text-sm">Try a different search or category</p>
          </div>
        )}
      </div>
    </div>
  );
};
