import { useEffect, useState } from 'react';
import { Flame, Calendar, Sparkles, Leaf, Boxes } from 'lucide-react';
import DealCard from '../components/DealCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { dealsAPI } from '../services/api';

const DEAL_TABS = [
  { id: 'all', label: 'All Offers', icon: Sparkles },
  { id: 'daily', label: 'Daily Deals', icon: Flame },
  { id: 'weekly', label: 'Weekly Deals', icon: Calendar },
  { id: 'seasonal', label: 'Seasonal Offers', icon: Leaf },
  { id: 'bulk', label: 'Bulk Discounts', icon: Boxes },
];

export default function Deals() {
  const [deals, setDeals] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const params = filter === 'all' ? {} : { dealType: filter };
        const { data } = await dealsAPI.list(params);
        if (active) setDeals(data.deals || []);
      } catch {
        if (active) setDeals([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [filter]);

  return (
    <div>
      <section className="relative overflow-hidden bg-forest-950 text-white">
        <img
          src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1920&q=85"
          alt="Sunlit orchard trees and green harvest fields"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-forest-950/90 via-forest-900/75 to-forest-950/80" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-harvest-500 px-3.5 py-1 text-xs font-bold text-forest-950">
            <Sparkles className="h-3.5 w-3.5" /> Save Directly From Growers
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-5xl">
            Agricultural Deals &amp; Offers
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-forest-100/90 sm:text-base">
            Explore daily flash drops, weekly savings, seasonal harvest discounts, and bulk
            purchase deals directly from farmers and AgriTech administrators.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap gap-2.5">
          {DEAL_TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                filter === id
                  ? 'bg-forest-800 text-white shadow-soft'
                  : 'bg-white text-gray-700 border border-gray-200 hover:border-forest-600'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner label="Loading active harvest deals..." />
        ) : deals.length === 0 ? (
          <EmptyState
            icon={Flame}
            title="No active deals in this category"
            description="Check back soon — farmers and administrators publish new offers regularly."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {deals.map((deal) => (
              <DealCard key={deal._id} deal={deal} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
