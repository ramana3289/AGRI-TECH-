import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, MapPin } from 'lucide-react';
import LandCard from '../components/LandCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { landsAPI } from '../services/api';
import { SOIL_TYPES, WATER_SOURCES, AGRI_LOCATIONS } from '../utils/constants';

export default function LandLeasing() {
  const [searchParams] = useSearchParams();
  const [lands, setLands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    location: searchParams.get('location') || '',
    soilType: '',
    waterAvailability: '',
    minAcreage: '',
    maxRent: '',
    borewell: false,
    status: 'Available',
  });

  useEffect(() => {
    const loc = searchParams.get('location');
    if (loc !== null) {
      setFilters((prev) => (prev.location === loc ? prev : { ...prev, location: loc }));
    }
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const params = {};
        Object.entries(filters).forEach(([k, v]) => {
          if (v) params[k] = v;
        });
        const { data } = await landsAPI.list(params);
        setLands(data.lands || []);
      } catch {
        setLands([]);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [filters]);

  const reset = () =>
    setFilters({
      location: '',
      soilType: '',
      waterAvailability: '',
      minAcreage: '',
      maxRent: '',
      borewell: false,
      status: 'Available',
    });

  return (
    <div>
      <section className="relative overflow-hidden bg-forest-950 text-white">
        <img
          src="https://images.unsplash.com/photo-1472214103451-9374bd1c798e?auto=format&fit=crop&w=1920&q=85"
          alt="Scenic green trees and fertile farmland valley"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-forest-950/90 via-forest-900/75 to-forest-950/75" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-fresh/20 px-3.5 py-1 text-xs font-semibold text-fresh">
            <MapPin className="h-3.5 w-3.5" /> Verified Agricultural Land Marketplace
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-5xl">
            Lease Fertile Farmland Directly
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-forest-100/90 sm:text-base">
            Connect directly with landowners offering rich soil, borewell and canal irrigation, and
            transparent seasonal or yearly lease terms.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Filters */}
        <div className="card mb-8 p-5">
          <div className="mb-4 flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-forest-800">
              <SlidersHorizontal className="h-4 w-4" />
              Filter Farmland
            </span>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-gray-800"
            >
              <X className="h-3.5 w-3.5" /> Reset
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                list="agri-locations-list"
                className="input-field pl-9 text-xs"
                placeholder="Search district, town, or state..."
                value={filters.location}
                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
              />
              <datalist id="agri-locations-list">
                {AGRI_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>
            <select
              className="input-field text-xs"
              value={filters.soilType}
              onChange={(e) => setFilters({ ...filters, soilType: e.target.value })}
            >
              <option value="">All Soil Types</option>
              {SOIL_TYPES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              className="input-field text-xs"
              value={filters.waterAvailability}
              onChange={(e) => setFilters({ ...filters, waterAvailability: e.target.value })}
            >
              <option value="">Any Water Source</option>
              {WATER_SOURCES.map((w) => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
            <input
              type="number"
              min="0"
              className="input-field text-xs"
              placeholder="Min acres"
              value={filters.minAcreage}
              onChange={(e) => setFilters({ ...filters, minAcreage: e.target.value })}
            />
            <input
              type="number"
              min="0"
              className="input-field text-xs"
              placeholder="Max rent (₹)"
              value={filters.maxRent}
              onChange={(e) => setFilters({ ...filters, maxRent: e.target.value })}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <select
              className="input-field w-40 text-xs"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="Available">Available Only</option>
              <option value="">All Statuses</option>
              <option value="Leased">Leased</option>
            </select>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-sky-50">
              <input
                type="checkbox"
                checked={filters.borewell}
                onChange={(e) => setFilters({ ...filters, borewell: e.target.checked })}
                className="rounded text-sky-600"
              />
              Borewell Available
            </label>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Finding available farmland..." />
        ) : lands.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="No farmland matches your filters"
            description="Try widening your location, acreage, or rental budget to view more agricultural plots."
            action={
              <button type="button" onClick={reset} className="btn-primary">
                Show All Available Land
              </button>
            }
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {lands.map((land) => (
              <LandCard key={land._id} land={land} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
