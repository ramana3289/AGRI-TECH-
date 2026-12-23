import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { productsAPI, categoriesAPI } from '../services/api';
import { PRODUCT_CATEGORIES, AGRI_LOCATIONS, QUALITY_GRADES } from '../utils/constants';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(PRODUCT_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    location: searchParams.get('location') || '',
    qualityGrade: '',
    minPrice: '',
    maxPrice: '',
    organic: false,
    surplus: false,
    sort: 'newest',
  });

  useEffect(() => {
    categoriesAPI
      .list()
      .then(({ data }) => {
        if (data.categories?.length) {
          setCategories(data.categories.map((c) => c.name));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    const urlCategory = searchParams.get('category') || '';
    const urlLocation = searchParams.get('location') || '';
    setFilters((prev) =>
      prev.search === urlSearch &&
      prev.category === urlCategory &&
      prev.location === urlLocation
        ? prev
        : { ...prev, search: urlSearch, category: urlCategory, location: urlLocation }
    );
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const params = {
          sort: filters.sort,
        };
        if (filters.search.trim()) params.search = filters.search.trim();
        if (filters.category) params.category = filters.category;
        if (filters.location) params.location = filters.location;
        if (filters.qualityGrade) params.qualityGrade = filters.qualityGrade;
        if (filters.minPrice) params.minPrice = filters.minPrice;
        if (filters.maxPrice) params.maxPrice = filters.maxPrice;
        if (filters.organic) params.organic = true;
        if (filters.surplus) params.surplus = true;

        const { data } = await productsAPI.list(params);
        setProducts(data.products || []);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [filters]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    if (key === 'category') {
      const next = new URLSearchParams(searchParams);
      if (value) next.set('category', value);
      else next.delete('category');
      setSearchParams(next, { replace: true });
    }
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      category: '',
      location: '',
      qualityGrade: '',
      minPrice: '',
      maxPrice: '',
      organic: false,
      surplus: false,
      sort: 'newest',
    });
    setSearchParams({}, { replace: true });
  };

  return (
    <div>
      <section className="relative overflow-hidden bg-forest-950 text-white">
        <img
          src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1920&q=85"
          alt="Green agricultural rows and trees"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950/90 via-forest-900/75 to-forest-950/70" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-4 px-4 py-12 sm:flex-row sm:items-end sm:justify-between sm:px-6 lg:px-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-fresh">
              AgriTech Marketplace
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold text-white sm:text-4xl">
              Fresh Agricultural Products
            </h1>
            <p className="mt-1.5 text-sm text-forest-100/90">
              Shop directly from verified farmers across India — retail or bulk orders welcome.
            </p>
          </div>
          <div className="relative w-full sm:w-80 text-ink">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              className="input-field pl-10"
              placeholder="Search vegetables, fruits, grains..."
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

      {/* Category Pills */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => updateFilter('category', '')}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
            filters.category === ''
              ? 'bg-forest-800 text-white shadow-sm'
              : 'bg-white text-gray-700 border border-gray-200 hover:border-forest-600'
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => updateFilter('category', cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              filters.category === cat
                ? 'bg-forest-800 text-white shadow-sm'
                : 'bg-white text-gray-700 border border-gray-200 hover:border-forest-600'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="card mb-8 flex flex-wrap items-end gap-4 p-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-forest-800 mr-2">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </div>
        <div className="w-52">
          <label className="mb-1 block text-[11px] font-semibold text-gray-500">Location</label>
          <select
            className="input-field py-2 text-xs"
            value={filters.location}
            onChange={(e) => updateFilter('location', e.target.value)}
          >
            <option value="">All Locations</option>
            {AGRI_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </div>
        <div className="w-28">
          <label className="mb-1 block text-[11px] font-semibold text-gray-500">Min ₹</label>
          <input
            type="number"
            min="0"
            className="input-field py-2 text-xs"
            placeholder="0"
            value={filters.minPrice}
            onChange={(e) => updateFilter('minPrice', e.target.value)}
          />
        </div>
        <div className="w-28">
          <label className="mb-1 block text-[11px] font-semibold text-gray-500">Max ₹</label>
          <input
            type="number"
            min="0"
            className="input-field py-2 text-xs"
            placeholder="Any"
            value={filters.maxPrice}
            onChange={(e) => updateFilter('maxPrice', e.target.value)}
          />
        </div>
        <div className="w-40">
          <label className="mb-1 block text-[11px] font-semibold text-gray-500">Quality Grade</label>
          <select
            className="input-field py-2 text-xs"
            value={filters.qualityGrade}
            onChange={(e) => updateFilter('qualityGrade', e.target.value)}
          >
            <option value="">All Grades</option>
            {QUALITY_GRADES.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>
        <div className="w-40">
          <label className="mb-1 block text-[11px] font-semibold text-gray-500">Sort By</label>
          <select
            className="input-field py-2 text-xs"
            value={filters.sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
          >
            <option value="newest">Newest Harvest</option>
            <option value="popular">Most Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="qty_desc">Highest Stock</option>
          </select>
        </div>
        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-forest-50">
          <input
            type="checkbox"
            checked={filters.organic}
            onChange={(e) => updateFilter('organic', e.target.checked)}
            className="rounded text-forest-700 focus:ring-forest-500"
          />
          Organic Only
        </label>
        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-amber-50">
          <input
            type="checkbox"
            checked={filters.surplus}
            onChange={(e) => updateFilter('surplus', e.target.checked)}
            className="rounded text-amber-600 focus:ring-amber-500"
          />
          Surplus Stock
        </label>
        <button
          type="button"
          onClick={resetFilters}
          className="ml-auto inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100 hover:text-gray-800"
        >
          <X className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Results */}
      {loading ? (
        <LoadingSpinner label="Searching marketplace..." />
      ) : products.length === 0 ? (
        <EmptyState
          title="No matching products found"
          description="Try adjusting your search query, category, or price range to explore more fresh harvests."
          action={
            <button type="button" onClick={resetFilters} className="btn-primary">
              Clear All Filters
            </button>
          }
        />
      ) : (
        <>
          <p className="mb-4 text-xs font-semibold text-gray-500">
            Showing <span className="text-ink">{products.length}</span> products
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </>
      )}
      </div>
    </div>
  );
}
