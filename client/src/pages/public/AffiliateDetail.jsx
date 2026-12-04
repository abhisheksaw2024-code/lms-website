import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Shield, Check, X, TrendingUp, Loader2 } from 'lucide-react';
import { affiliateApi } from '../../services/platformApi';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';

export const AffiliateDetail = () => {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    affiliateApi.getProductBySlug(slug)
      .then((d) => { if (mounted && d.success) setProduct(d.product); })
      .catch(() => {})
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [slug]);

  const handleVisit = async () => {
    if (!product) return;
    try {
      const data = await affiliateApi.trackClick(product.id);
      window.open(data.affiliateUrl || product.affiliateUrl, '_blank', 'noopener,noreferrer');
    } catch {
      window.open(product.affiliateUrl, '_blank', 'noopener,noreferrer');
    }
  };

  if (loading) {
    return (
      <div className="py-24 flex items-center justify-center gap-2 text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin text-growGreen-500" />
        <span>Loading tool details...</span>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Tool Not Found</h2>
        <Link to="/affiliate"><Button variant="outline">Back to Affiliate Hub</Button></Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link to="/affiliate" className="inline-flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-growGreen-600 transition">
        <ArrowLeft className="w-4 h-4" />
        Back to Affiliate Hub
      </Link>

      <div className="space-y-4">
        <div className="flex items-center gap-3">
          {product.logo && (
            <img src={product.logo} alt={product.name} className="w-12 h-12 rounded-xl object-contain bg-white p-1.5 border border-slate-200" />
          )}
          <div>
            <Badge variant="success" icon={TrendingUp}>{product.category}</Badge>
            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white mt-1">{product.name}</h1>
          </div>
        </div>
        <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-base">{product.description}</p>
        {product.pricing && (
          <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">Pricing: {product.pricing}</div>
        )}
        {product.bestFor && (
          <div className="text-sm text-slate-600 dark:text-slate-400">Best For: <strong className="text-slate-900 dark:text-white">{product.bestFor}</strong></div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-5 border border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="font-bold text-growGreen-600 dark:text-growGreen-400">Pros</h3>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
            {(product.pros || []).map((p, i) => (
              <li key={i} className="flex items-center gap-2"><Check className="w-4 h-4 text-growGreen-500 flex-shrink-0" />{p}</li>
            ))}
          </ul>
        </Card>
        <Card className="p-5 border border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="font-bold text-growRose-500">Cons</h3>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
            {(product.cons || []).map((c, i) => (
              <li key={i} className="flex items-center gap-2"><X className="w-4 h-4 text-growRose-500 flex-shrink-0" />{c}</li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="p-6 rounded-2xl bg-slate-50 dark:bg-growNavy-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Shield className="w-4 h-4 text-growGreen-500 flex-shrink-0" />
          <span>Affiliate Disclosure: We may earn a commission on purchases made through our links at no extra cost to you.</span>
        </div>
        <Button variant="primary" size="lg" icon={ExternalLink} onClick={handleVisit}>
          {product.ctaText || 'Visit Website'}
        </Button>
      </div>
    </div>
  );
};
