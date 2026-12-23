import { Link, useNavigate } from 'react-router-dom';
import { MapPin, ShoppingCart, Eye, Leaf, Sparkles, User, Heart, Award } from 'lucide-react';
import ImageWithFallback from './ImageWithFallback';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  formatCurrency,
  FALLBACK_PRODUCT_IMAGE,
  STATUS_BADGE_CLASSES,
} from '../utils/constants';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { isAuthenticated, wishlistIds, toggleWishlist } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const farmerName =
    product.farmer?.organizationName || product.farmer?.name || 'Verified Farmer';
  const isAvailable = product.status === 'Available' && product.quantity > 0;
  const activeDeal = product.activeDeal;
  const displayPrice = activeDeal ? activeDeal.offerPrice : product.price;
  const isSaved = wishlistIds.includes(String(product._id));

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.info('Please log in to save products to your wishlist.');
      navigate('/login');
      return;
    }
    try {
      const res = await toggleWishlist(product._id);
      toast.success(res.message);
    } catch {
      toast.error('Could not update wishlist.');
    }
  };

  return (
    <article className="card-hover flex flex-col overflow-hidden group">
      <Link to={`/products/${product._id}`} className="relative block h-52 overflow-hidden bg-forest-50">
        <ImageWithFallback
          src={product.images?.[0]}
          alt={product.name}
          fallback={FALLBACK_PRODUCT_IMAGE}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5 pr-10">
          {product.isOrganic && (
            <span className="badge bg-forest-800/90 text-white backdrop-blur">
              <Leaf className="h-3 w-3 text-fresh" /> Organic
            </span>
          )}
          {activeDeal && (
            <span className="badge bg-harvest-500 text-forest-950 font-bold">
              <Sparkles className="h-3 w-3" /> {activeDeal.discountPercent}% OFF
            </span>
          )}
          {product.isSurplus && (
            <span className="badge bg-amber-600 text-white">Surplus</span>
          )}
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          aria-label="Toggle wishlist"
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full shadow-sm backdrop-blur transition-colors ${
            isSaved
              ? 'bg-rose-500 text-white'
              : 'bg-white/90 text-gray-600 hover:bg-white hover:text-rose-500'
          }`}
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-white' : ''}`} />
        </button>

        <span
          className={`badge absolute bottom-3 right-3 ${
            STATUS_BADGE_CLASSES[isAvailable ? 'Available' : 'Out of Stock']
          }`}
        >
          {isAvailable ? 'Available' : 'Out of Stock'}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-forest-700">
            {product.categoryName || product.category?.name || 'Produce'}
          </span>
          <span className="text-xs font-medium text-gray-500">
            {product.quantity} {product.unit} left
          </span>
        </div>

        <Link to={`/products/${product._id}`} className="mt-1.5">
          <h3 className="text-base font-bold text-ink transition-colors group-hover:text-forest-800 line-clamp-1">
            {product.name}
          </h3>
        </Link>

        <div className="mt-2 space-y-1 text-xs text-gray-500">
          <p className="flex items-center gap-1.5 truncate">
            <User className="h-3.5 w-3.5 shrink-0 text-forest-600" />
            <span className="truncate">{farmerName}</span>
          </p>
          <p className="flex items-center gap-1.5 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-forest-600" />
            <span className="truncate">{product.location}</span>
          </p>
          {product.qualityGrade && (
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-forest-800">
              <Award className="h-3.5 w-3.5 shrink-0 text-harvest-600" />
              {product.qualityGrade}
            </p>
          )}
        </div>

        <div className="mt-auto pt-4">
          <div className="mb-3 flex flex-wrap items-baseline gap-2">
            <span className="text-xl font-extrabold text-forest-900">
              {formatCurrency(displayPrice)}
            </span>
            <span className="text-xs font-medium text-gray-500">/ {product.unit}</span>
            {activeDeal && (
              <span className="text-xs text-gray-400 line-through">
                {formatCurrency(product.price)}
              </span>
            )}
            {product.wholesalePrice && (
              <span className="ml-auto text-[11px] font-semibold text-emerald-700">
                Bulk: {formatCurrency(product.wholesalePrice)} ({product.minBulkQty}+)
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link to={`/products/${product._id}`} className="btn-outline px-3 py-2 text-xs">
              <Eye className="h-3.5 w-3.5" />
              View Details
            </Link>
            <button
              type="button"
              onClick={() => addItem(product, 1, activeDeal ? activeDeal.offerPrice : null)}
              disabled={!isAvailable}
              className="btn-primary px-3 py-2 text-xs"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
