import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Phone,
  Mail,
  Leaf,
  ShoppingCart,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Package,
  Store,
  Heart,
  Award,
} from 'lucide-react';
import ImageWithFallback from '../components/ImageWithFallback';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductCard from '../components/ProductCard';
import { productsAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  formatCurrency,
  FALLBACK_PRODUCT_IMAGE,
  STATUS_BADGE_CLASSES,
  BUSINESS_ROLES,
} from '../utils/constants';

export default function ProductDetail() {
  const { id } = useParams();
  const { addItem } = useCart();
  const { user, isAuthenticated, wishlistIds, toggleWishlist } = useAuth();
  const toast = useToast();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  const isBusiness = user && BUSINESS_ROLES.includes(user.role);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const { data } = await productsAPI.get(id);
        if (!active) return;
        setProduct(data.product);
        setSelectedImage(0);
        setQty(isBusiness && data.product.minBulkQty ? Math.min(data.product.quantity, data.product.minBulkQty) : 1);

        const rel = await productsAPI.list({
          category: data.product.categoryName,
          limit: 5,
        });
        if (active) {
          setRelated((rel.data.products || []).filter((p) => p._id !== id).slice(0, 4));
        }
      } catch {
        if (active) setProduct(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [id, isBusiness]);

  if (loading) return <LoadingSpinner fullScreen label="Loading product details..." />;

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h2 className="font-display text-2xl font-bold text-ink">Product Not Found</h2>
        <p className="mt-2 text-sm text-gray-500">This harvest listing may have been removed or sold out.</p>
        <Link to="/products" className="btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" />
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const isAvailable = product.status === 'Available' && product.quantity > 0;
  const activeDeal = product.activeDeal;
  const unitPrice = activeDeal ? activeDeal.offerPrice : product.price;
  const farmer = product.farmer || {};

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/products"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-800 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Marketplace
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-3">
          <div className="card overflow-hidden bg-forest-50 aspect-[4/3]">
            <ImageWithFallback
              src={product.images?.[selectedImage]}
              alt={product.name}
              fallback={FALLBACK_PRODUCT_IMAGE}
              className="h-full w-full object-cover"
            />
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                    selectedImage === idx ? 'border-forest-700 ring-2 ring-forest-500/20' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <ImageWithFallback src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge bg-forest-100 text-forest-800">
                {product.categoryName || 'Produce'}
              </span>
              {product.isOrganic && (
                <span className="badge bg-forest-800 text-white">
                  <Leaf className="h-3 w-3 text-fresh" /> Certified Organic
                </span>
              )}
              {product.isSurplus && (
                <span className="badge bg-amber-100 text-amber-800">Surplus Harvest</span>
              )}
              {activeDeal && (
                <span className="badge bg-harvest-500 text-forest-950 font-bold">
                  <Sparkles className="h-3 w-3" /> {activeDeal.discountPercent}% {activeDeal.dealType} Deal
                </span>
              )}
              <span className={`badge ${STATUS_BADGE_CLASSES[isAvailable ? 'Available' : 'Out of Stock']}`}>
                {isAvailable ? 'In Stock' : 'Out of Stock'}
              </span>
              {product.qualityGrade && (
                <span className="badge bg-amber-50 text-amber-800 border border-amber-200">
                  <Award className="h-3 w-3" /> {product.qualityGrade}
                </span>
              )}
              <button
                type="button"
                onClick={async () => {
                  if (!isAuthenticated) {
                    toast.info('Please log in to save to wishlist.');
                    return;
                  }
                  const res = await toggleWishlist(product._id);
                  toast.success(res.message);
                }}
                className={`ml-auto inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  wishlistIds.includes(String(product._id))
                    ? 'border-rose-200 bg-rose-50 text-rose-600'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-rose-200 hover:text-rose-600'
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${
                    wishlistIds.includes(String(product._id)) ? 'fill-rose-500 text-rose-500' : ''
                  }`}
                />
                {wishlistIds.includes(String(product._id)) ? 'Saved' : 'Wishlist'}
              </button>
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-500">
              <MapPin className="h-4 w-4 text-forest-600" />
              {product.location}
            </p>
          </div>

          <div className="rounded-2xl border border-forest-900/10 bg-white p-5 shadow-soft">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-forest-900">
                {formatCurrency(
                  product.wholesalePrice && qty >= (product.minBulkQty || 10)
                    ? Math.min(unitPrice, product.wholesalePrice)
                    : unitPrice
                )}
              </span>
              <span className="text-sm font-medium text-gray-500">per {product.unit}</span>
              {activeDeal && (
                <span className="text-base text-gray-400 line-through">
                  {formatCurrency(product.price)}
                </span>
              )}
              {product.wholesalePrice && (
                <span className="badge bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Wholesale: {formatCurrency(product.wholesalePrice)}/{product.unit} (for {product.minBulkQty || 10}+ {product.unit})
                </span>
              )}
            </div>
            <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-gray-600">
              <Package className="h-4 w-4 text-forest-600" />
              Available Stock: <span className="text-forest-900">{product.quantity} {product.unit}</span>
              {product.minBulkQty > 1 && (
                <span className="ml-2 rounded-full bg-amber-50 px-2.5 py-0.5 text-amber-800">
                  Bulk friendly ({product.minBulkQty}+ {product.unit})
                </span>
              )}
            </p>

            {/* Qty selector */}
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <div className="inline-flex items-center rounded-xl border border-gray-200 bg-cream">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-gray-600 hover:text-forest-900"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="number"
                  min="1"
                  max={product.quantity || 1}
                  value={qty}
                  onChange={(e) =>
                    setQty(Math.max(1, Math.min(product.quantity || 1, Number(e.target.value) || 1)))
                  }
                  className="w-16 bg-transparent text-center text-sm font-bold text-ink focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.quantity || 1, q + 1))}
                  className="p-2.5 text-gray-600 hover:text-forest-900"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                type="button"
                disabled={!isAvailable}
                onClick={() => addItem(product, qty, activeDeal ? activeDeal.offerPrice : null)}
                className="btn-primary flex-1 py-3 text-sm font-bold"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart — {formatCurrency(unitPrice * qty)}
              </button>
            </div>
          </div>

          {/* Description */}
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500">
              About This Harvest
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-700">{product.description}</p>
          </div>

          {/* Farmer Info Card */}
          <div className="card p-5">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-forest-800 text-lg font-bold text-white">
                <Store className="h-6 w-6 text-fresh" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-ink">
                    {farmer.organizationName || farmer.name || 'Verified Farmer'}
                  </h3>
                  <span className="badge bg-emerald-100 text-emerald-800 text-[10px]">
                    <ShieldCheck className="h-3 w-3" /> Verified
                  </span>
                </div>
                <p className="text-xs font-medium text-gray-500">Grower: {farmer.name}</p>
                {farmer.bio && <p className="mt-2 text-xs text-gray-600">{farmer.bio}</p>}
                <div className="mt-3 flex flex-wrap gap-3 text-xs font-medium text-forest-800">
                  {farmer.phone && (
                    <a href={`tel:${farmer.phone}`} className="inline-flex items-center gap-1 hover:underline">
                      <Phone className="h-3.5 w-3.5" /> {farmer.phone}
                    </a>
                  )}
                  {farmer.email && (
                    <a href={`mailto:${farmer.email}`} className="inline-flex items-center gap-1 hover:underline">
                      <Mail className="h-3.5 w-3.5" /> {farmer.email}
                    </a>
                  )}
                  {farmer.location && (
                    <span className="inline-flex items-center gap-1 text-gray-500">
                      <MapPin className="h-3.5 w-3.5" /> {farmer.location}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl font-bold text-ink">Similar Produce</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
