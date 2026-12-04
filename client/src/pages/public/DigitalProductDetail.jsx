import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Download, ShoppingCart, FileText, Shield, Clock, Package,
  CheckCircle2, Loader2, Heart
} from 'lucide-react';
import { digitalStoreApi, platformApi } from '../../services/platformApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (document.getElementById('razorpay-checkout-js')) return resolve(true);
    const script = document.createElement('script');
    script.id = 'razorpay-checkout-js';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export const DigitalProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [purchased, setPurchased] = useState(false);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const data = await digitalStoreApi.getProductBySlug(slug);
        if (mounted && data.success) {
          setProduct(data.product);
          setPurchased(Boolean(data.purchased));
        }
      } catch (err) {
        console.error('Failed to load digital product:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, [slug]);

  const handleBuy = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/digital-store/${slug}` } });
      return;
    }
    setBuying(true);
    try {
      const res = await digitalStoreApi.createOrder(product.id);
      if (res.free) {
        setPurchased(true);
        toast.success('Added to your Digital Downloads!');
        return;
      }

      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) throw new Error('Could not load Razorpay checkout SDK.');

      const { order } = res;
      await new Promise((resolve, reject) => {
        const rzp = new window.Razorpay({
          key: order.keyId,
          amount: order.amount,
          currency: order.currency,
          name: 'Growfinty Digital Store',
          description: product.title,
          image: '/logo.png',
          order_id: order.orderId,
          handler: async (response) => {
            try {
              await digitalStoreApi.verifyPayment({
                productId: product.id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              setPurchased(true);
              toast.success('Purchase complete! Your download is ready.');
              resolve();
            } catch (e) {
              reject(e);
            }
          },
          prefill: { name: user?.name || '', email: user?.email || '' },
          theme: { color: '#0EA5E9' },
          modal: { ondismiss: () => reject(new Error('DISMISSED')) },
        });
        rzp.open();
      });
    } catch (err) {
      if (err?.message !== 'DISMISSED') {
        toast.error(err?.response?.data?.error?.message || err?.message || 'Purchase failed.');
      }
    } finally {
      setBuying(false);
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const data = await digitalStoreApi.getSecureDownload(product.id);
      if (data.success && data.downloadUrl) {
        window.open(data.downloadUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      toast.error(err?.response?.data?.error?.message || 'Unable to fetch download link.');
    } finally {
      setDownloading(false);
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/digital-store/${slug}` } });
      return;
    }
    try {
      await platformApi.addToWishlist({
        itemType: 'DIGITAL_PRODUCT',
        itemId: product.id,
        title: product.title,
        slug: product.slug,
        thumbnail: product.thumbnail,
      });
      toast.success('Saved to your Wishlist!');
    } catch {
      toast.error('Could not save to wishlist.');
    }
  };

  if (loading) {
    return (
      <div className="py-24 flex items-center justify-center gap-2 text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin text-growBlue-500" />
        <span>Loading product details...</span>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <Package className="w-12 h-12 text-slate-400 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Product Not Found</h2>
        <Link to="/digital-store"><Button variant="outline">Back to Digital Store</Button></Link>
      </div>
    );
  }

  const effectivePrice = product.discountedPrice ?? product.price;
  const hasDiscount = product.discountedPrice && product.price > product.discountedPrice;
  const discountPct = hasDiscount ? Math.round((1 - product.discountedPrice / product.price) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/digital-store" className="inline-flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-growBlue-600 dark:hover:text-growBlue-400 transition mb-8">
        <ArrowLeft className="w-4 h-4" />
        Back to Digital Store
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="rounded-2xl overflow-hidden aspect-video bg-gradient-to-br from-growNavy-900 to-growPurple-700/30 border border-slate-200 dark:border-slate-800 flex items-center justify-center">
            {product.thumbnail ? (
              <img src={product.thumbnail} alt={product.title} className="w-full h-full object-cover" />
            ) : (
              <Package className="w-16 h-16 text-white/30" />
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge variant="primary">{product.category}</Badge>
              <Badge variant="secondary">{product.fileType}</Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {product.title}
            </h1>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-growNavy-900/50 space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white">What's Included</h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {(product.whatsIncluded && product.whatsIncluded.length > 0
                ? product.whatsIncluded
                : [`${product.fileType} Digital File`, 'Instant Digital Download', 'Lifetime Access']
              ).map((item, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-growGreen-500 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-growNavy-900 shadow-card space-y-5 sticky top-24">
            <div className="space-y-1">
              <div className="text-3xl font-black text-slate-900 dark:text-white">
                {effectivePrice === 0 ? 'Free' : `₹${effectivePrice}`}
              </div>
              {hasDiscount && (
                <>
                  <div className="text-slate-400 line-through text-sm">₹{product.price}</div>
                  <div className="text-xs font-semibold text-growGreen-600 dark:text-growGreen-400">{discountPct}% OFF</div>
                </>
              )}
            </div>

            {purchased ? (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-growGreen-50 dark:bg-growGreen-500/10 border border-growGreen-200 dark:border-growGreen-500/30 text-xs font-semibold text-growGreen-700 dark:text-growGreen-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>You own this product!</span>
                </div>
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full justify-center"
                  icon={downloading ? Loader2 : Download}
                  onClick={handleDownload}
                  disabled={downloading}
                >
                  {downloading ? 'Preparing...' : 'Download Now'}
                </Button>
              </div>
            ) : (
              <Button
                variant="primary"
                size="lg"
                className="w-full justify-center"
                icon={buying ? Loader2 : ShoppingCart}
                onClick={handleBuy}
                disabled={buying}
              >
                {buying ? 'Processing...' : effectivePrice === 0 ? 'Get For Free' : `Buy Now — ₹${effectivePrice}`}
              </Button>
            )}

            <Button variant="outline" size="sm" className="w-full justify-center" icon={Heart} onClick={handleWishlist}>
              Save to Wishlist
            </Button>

            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2"><Shield className="w-3.5 h-3.5 text-growGreen-500" /> Secure payment via Razorpay</div>
              <div className="flex items-center gap-2"><FileText className="w-3.5 h-3.5 text-growBlue-500" /> Format: {product.fileType}</div>
              <div className="flex items-center gap-2"><Clock className="w-3.5 h-3.5 text-growAmber-500" /> Lifetime access in My Downloads</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
