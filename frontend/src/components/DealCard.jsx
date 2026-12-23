import { Link } from 'react-router-dom';
import { Clock, Flame, ShoppingCart, MapPin, Tag } from 'lucide-react';
import ImageWithFallback from './ImageWithFallback';
import { useCart } from '../context/CartContext';
import { formatCurrency, FALLBACK_PRODUCT_IMAGE, getTimeRemaining } from '../utils/constants';

export default function DealCard({ deal }) {
  const { addItem } = useCart();
  const product = deal.product || {};
  const farmerName =
    deal.farmer?.organizationName || deal.farmer?.name || product.farmer?.name || 'Verified Farmer';
  const remaining = getTimeRemaining(deal.expiresAt);
  const canBuy = !remaining.expired && product._id && (product.quantity ?? 1) > 0;

  return (
    <article className="card-hover flex flex-col overflow-hidden border-harvest-500/20 group">
      <div className="relative h-48 overflow-hidden bg-amber-50">
        <ImageWithFallback
          src={product.images?.[0]}
          alt={deal.title || product.name}
          fallback={FALLBACK_PRODUCT_IMAGE}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="badge bg-harvest-500 text-forest-950 font-bold shadow-sm">
            <Flame className="h-3 w-3" />
            {deal.discountPercent}% OFF
          </span>
          <span className="badge bg-forest-900/90 text-white uppercase tracking-wider text-[10px]">
            {deal.dealType === 'weekly' ? 'Weekly Deal' : 'Daily Deal'}
          </span>
        </div>
        <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-forest-900 shadow-sm">
          <Clock className={`h-3.5 w-3.5 ${remaining.expired ? 'text-red-500' : 'text-amber-600'}`} />
          {remaining.label}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-forest-700">
          <Tag className="h-3 w-3" />
          {product.categoryName || 'Special Harvest'}
        </span>
        <Link to={product._id ? `/products/${product._id}` : '/deals'}>
          <h3 className="mt-1 text-base font-bold text-ink group-hover:text-forest-800 line-clamp-1">
            {deal.title || product.name}
          </h3>
        </Link>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
          <MapPin className="h-3.5 w-3.5 text-forest-600" />
          {farmerName} {product.location ? `• ${product.location}` : ''}
        </p>

        <div className="mt-auto pt-4">
          <div className="mb-3 flex items-baseline gap-2.5">
            <span className="text-2xl font-extrabold text-forest-900">
              {formatCurrency(deal.offerPrice)}
            </span>
            <span className="text-sm font-medium text-gray-400 line-through">
              {formatCurrency(deal.originalPrice)}
            </span>
            <span className="text-xs font-medium text-gray-500">/ {product.unit || 'kg'}</span>
          </div>

          <button
            type="button"
            disabled={!canBuy}
            onClick={() => addItem({ ...product, farmer: deal.farmer }, 1, deal.offerPrice)}
            className="btn-accent w-full py-2.5 text-xs font-bold"
          >
            <ShoppingCart className="h-4 w-4" />
            {remaining.expired ? 'Offer Expired' : 'Grab Deal Now'}
          </button>
        </div>
      </div>
    </article>
  );
}
