import React, { useState, useEffect } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Link as LinkIcon, ExternalLink, Star, Search, Cpu, Globe, Wrench,
  Laptop, Shield, TrendingUp, Zap, Loader2, ArrowRight
} from 'lucide-react';
import { affiliateApi } from '../../services/platformApi';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';

const CATEGORIES = [
  { id: 'all', name: 'All Tools', icon: Star },
  { id: 'ai', name: 'AI Tools', icon: Cpu },
  { id: 'software', name: 'Software', icon: Laptop },
  { id: 'hosting', name: 'Hosting', icon: Globe },
  { id: 'productivity', name: 'Productivity', icon: Wrench },
];

const AffiliateCard = ({ product, onTrackClick }) => {
  return (
    <Card className="p-0 overflow-hidden bg-white dark:bg-growNavy-900 border border-[#DCE6E0] dark:border-slate-800 hover:shadow-card-hover transition-all duration-300 group flex flex-col">
      <div className="p-5 border-b border-[#DCE6E0] dark:border-slate-800 flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-[#E8F3ED] dark:bg-growNavy-800 border border-[#DCE6E0] dark:border-slate-700 flex items-center justify-center overflow-hidden flex-shrink-0">
          {product.logo ? (
            <img src={product.logo} alt={product.name} className="w-8 h-8 object-contain" />
          ) : (
            <Zap className="w-6 h-6 text-[#258B67]" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Link to={`/affiliate/${product.slug}`} className="font-bold text-[#123B32] dark:text-white text-base hover:text-[#258B67] transition">
              {product.name}
            </Link>
            {product.badge && <Badge variant="primary" size="xs">{product.badge}</Badge>}
          </div>
          {product.pricing && (
            <div className="text-xs text-[#68756F] dark:text-slate-400 mt-0.5">{product.pricing}</div>
          )}
        </div>
      </div>

      <div className="p-5 flex-1 space-y-4">
        <p className="text-sm text-[#202B27] dark:text-slate-300 leading-relaxed">{product.description}</p>

        {product.bestFor && (
          <div>
            <div className="text-xs font-semibold text-[#68756F] dark:text-slate-400 uppercase tracking-wide mb-1">Best For</div>
            <div className="text-sm text-[#123B32] dark:text-slate-200 font-medium">{product.bestFor}</div>
          </div>
        )}

        {product.pros?.length > 0 && (
          <div>
            <div className="text-xs font-semibold text-[#258B67] dark:text-[#35A57D] mb-1.5">✓ Pros</div>
            <ul className="space-y-1">
              {product.pros.slice(0, 3).map((pro, i) => (
                <li key={i} className="text-xs text-[#202B27] dark:text-slate-300 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#258B67] flex-shrink-0" />
                  {pro}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="p-5 border-t border-[#DCE6E0] dark:border-slate-800 bg-[#F7F9F7] dark:bg-growNavy-950/30 space-y-2.5">
        <p className="text-[11px] text-[#68756F] dark:text-slate-400">
          * Affiliate link — we may earn a commission at no extra cost to you
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onTrackClick(product)}
            className="flex-1"
          >
            <Button variant="primary" size="sm" className="w-full justify-center" icon={ExternalLink}>
              {product.ctaText || 'Visit Website'}
            </Button>
          </button>
          <Link to={`/affiliate/${product.slug}`}>
            <Button variant="outline" size="sm" icon={ArrowRight}>Details</Button>
          </Link>
        </div>
      </div>
    </Card>
  );
};

export const Affiliate = () => {
  usePageTitle('Affiliate Hub - Recommended Tools', 'Carefully curated tools, software, and resources we personally review and recommend. Honest pros and cons.');
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setActiveCategory(searchParams.get('category') || 'all');
  }, [searchParams]);

  useEffect(() => {
    let mounted = true;
    const delay = searchQuery.trim() ? 200 : 0;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await affiliateApi.getProducts({ category: activeCategory, search: searchQuery.trim() });
        if (mounted && data.success) setProducts(data.products || []);
      } catch (err) {
        console.error('Failed to load affiliate products:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }, delay);
    return () => { mounted = false; clearTimeout(timer); };
  }, [activeCategory, searchQuery]);

  const handleTrackClick = async (product) => {
    try {
      const data = await affiliateApi.trackClick(product.id);
      window.open(data.affiliateUrl || product.affiliateUrl, '_blank', 'noopener,noreferrer');
    } catch {
      window.open(product.affiliateUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9F7] dark:bg-growNavy-950">
      <div className="bg-gradient-to-b from-[#E8F3ED] via-[#F7F9F7] to-[#F7F9F7] dark:from-growNavy-900 dark:via-growNavy-950 dark:to-growNavy-950 border-b border-[#DCE6E0] dark:border-slate-800 py-12 sm:py-16 px-4">
        <div className="max-w-7xl mx-auto text-center space-y-5">
          <Badge variant="success" icon={TrendingUp}>Affiliate Hub</Badge>
          <h1 className="text-3xl sm:text-5xl font-black text-[#123B32] dark:text-white tracking-tight">
            Recommended <span className="text-[#258B67] dark:text-[#35A57D]">Tools & Products</span>
          </h1>
          <p className="text-[#68756F] dark:text-slate-300 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed">
            Carefully curated tools, software, and resources we personally review and recommend. Honest pros & cons, clear disclosures.
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-growNavy-900 border border-[#DCE6E0] dark:border-slate-700 text-[#202B27] dark:text-slate-200 text-xs font-medium shadow-sm">
            <Shield className="w-3.5 h-3.5 text-[#258B67] flex-shrink-0" />
            <span>Affiliate Disclosure: We may earn commissions on purchases made through our links.</span>
          </div>

          <div className="max-w-xl mx-auto">
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white dark:bg-growNavy-900 border border-[#C9D8D0] dark:border-slate-700 focus-within:border-[#258B67] focus-within:ring-2 focus-within:ring-[#258B67]/20 shadow-sm transition">
              <Search className="w-5 h-5 text-[#258B67] flex-shrink-0" />
              <input
                type="text"
                placeholder="Search tools, software, services..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input-minimal bg-transparent flex-1 outline-none border-none text-[#202B27] dark:text-white placeholder-[#68756F] dark:placeholder-slate-400 text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center gap-2 flex-wrap mb-8">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setActiveCategory(cat.id);
                  setSearchParams(cat.id === 'all' ? {} : { category: cat.id }, { replace: true });
                }}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all border cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-[#123B32] text-white border-[#123B32]'
                    : 'bg-white dark:bg-growNavy-900 text-[#202B27] dark:text-slate-300 border-[#DCE6E0] dark:border-slate-700 hover:border-[#258B67]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {cat.name}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="py-20 flex items-center justify-center gap-2 text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin text-growGreen-500" />
            <span>Loading recommended tools...</span>
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <AffiliateCard key={product.id} product={product} onTrackClick={handleTrackClick} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center space-y-3">
            <LinkIcon className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
            <p className="text-slate-500">No products found for this filter</p>
          </div>
        )}
      </div>
    </div>
  );
};
