import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Package, MapPin, Loader2, ArrowRight } from 'lucide-react';
import { productsAPI, landsAPI } from '../services/api';
import ImageWithFallback from './ImageWithFallback';
import {
  formatCurrency,
  FALLBACK_PRODUCT_IMAGE,
  FALLBACK_LAND_IMAGE,
} from '../utils/constants';

/**
 * Reusable live search bar querying both agricultural Products and Land Listings.
 * Pressing Enter routes to /products?search=<query> for full filtered browsing.
 */
export default function GlobalSearch({
  variant = 'navbar', // 'navbar' | 'hero'
  placeholder = 'Search crops, seeds, dairy, or farmland...',
  onNavigate,
  className = '',
}) {
  const navigate = useNavigate();
  const wrapperRef = useRef(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState({ products: [], lands: [] });

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults({ products: [], lands: [] });
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const [pRes, lRes] = await Promise.allSettled([
          productsAPI.list({ search: trimmed, limit: 5 }),
          landsAPI.list({ location: trimmed, limit: 3 }),
        ]);
        setResults({
          products: pRes.status === 'fulfilled' ? pRes.value.data.products || [] : [],
          lands: lRes.status === 'fulfilled' ? lRes.value.data.lands || [] : [],
        });
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [query]);

  const go = (path) => {
    setOpen(false);
    if (onNavigate) onNavigate();
    navigate(path);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      go('/products');
      return;
    }
    go(`/products?search=${encodeURIComponent(trimmed)}`);
  };

  const hasResults = results.products.length > 0 || results.lands.length > 0;
  const showDropdown = open && query.trim().length >= 2;
  const isHero = variant === 'hero';

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <form
        onSubmit={handleSubmit}
        className={`flex items-center gap-2 transition-all ${
          isHero
            ? 'rounded-2xl border border-white/20 bg-white p-1.5 shadow-elevated'
            : 'rounded-xl border border-forest-900/15 bg-white px-3 py-1.5 focus-within:border-forest-600 focus-within:ring-2 focus-within:ring-forest-500/20'
        }`}
      >
        <Search
          className={`shrink-0 ${
            isHero ? 'ml-2.5 h-5 w-5 text-forest-700' : 'h-4 w-4 text-gray-400'
          }`}
        />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder={placeholder}
          aria-label="Search AgriTech products and farmland"
          className={`w-full bg-transparent text-ink placeholder:text-gray-400 focus:outline-none ${
            isHero ? 'py-2 text-sm sm:text-base' : 'py-0.5 text-xs sm:text-sm'
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setResults({ products: [], lands: [] });
            }}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {isHero && (
          <button type="submit" className="btn-primary shrink-0 px-5 py-2.5 text-sm">
            Search
          </button>
        )}
      </form>

      {/* Instant Autocomplete Dropdown */}
      {showDropdown && (
        <div className="absolute left-0 right-0 z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-forest-900/10 bg-white p-2 text-left text-ink shadow-elevated animate-fade-in">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-6 text-xs font-medium text-gray-500">
              <Loader2 className="h-4 w-4 animate-spin text-forest-600" />
              Searching marketplace...
            </div>
          ) : !hasResults ? (
            <div className="px-4 py-6 text-center text-xs text-gray-500">
              No direct matches for <strong className="text-ink">&ldquo;{query.trim()}&rdquo;</strong>.
              <button
                type="button"
                onClick={handleSubmit}
                className="ml-1 font-bold text-forest-800 hover:underline"
              >
                Search full catalog →
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {results.products.length > 0 && (
                <div>
                  <p className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-forest-700">
                    <Package className="h-3.5 w-3.5" /> Agricultural Products
                  </p>
                  {results.products.map((p) => {
                    const price = p.activeDeal ? p.activeDeal.offerPrice : p.price;
                    return (
                      <button
                        key={p._id}
                        type="button"
                        onClick={() => go(`/products/${p._id}`)}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-forest-50"
                      >
                        <ImageWithFallback
                          src={p.images?.[0]}
                          alt={p.name}
                          fallback={FALLBACK_PRODUCT_IMAGE}
                          className="h-10 w-10 shrink-0 rounded-lg object-cover bg-forest-50"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-ink">{p.name}</p>
                          <p className="truncate text-[11px] text-gray-500">
                            {p.categoryName} • {p.location}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-extrabold text-forest-900">
                          {formatCurrency(price)}/{p.unit}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {results.lands.length > 0 && (
                <div className={results.products.length > 0 ? 'border-t border-gray-100 pt-2' : ''}>
                  <p className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-harvest-600">
                    <MapPin className="h-3.5 w-3.5" /> Land Leasing
                  </p>
                  {results.lands.map((l) => (
                    <button
                      key={l._id}
                      type="button"
                      onClick={() => go(`/land-leasing/${l._id}`)}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-amber-50/70"
                    >
                      <ImageWithFallback
                        src={l.images?.[0]}
                        alt={l.title}
                        fallback={FALLBACK_LAND_IMAGE}
                        className="h-10 w-10 shrink-0 rounded-lg object-cover bg-forest-50"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-ink">{l.title}</p>
                        <p className="truncate text-[11px] text-gray-500">
                          {l.acreage} acres • {l.location}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-extrabold text-forest-900">
                        {formatCurrency(l.rentalPrice)}/{l.rentalPeriod}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={handleSubmit}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border-t border-gray-100 bg-cream px-3 py-2.5 text-xs font-bold text-forest-800 hover:bg-forest-100"
              >
                View all results for &ldquo;{query.trim()}&rdquo;
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
