import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Users, Store, CupSoda, HeartHandshake, Map, ShieldCheck, ArrowRight } from 'lucide-react';
import { statsAPI } from '../services/api';

const ECOSYSTEM = [
  { icon: Sprout, title: 'Farmers', desc: 'List fresh produce, manage stock, publish daily/weekly deals, and lease farmland.' },
  { icon: Users, title: 'Customers', desc: 'Purchase farm-fresh vegetables, fruits, grains, and dairy with full order tracking.' },
  { icon: Store, title: 'Agricultural Shops', desc: 'Procure seeds, grains, and supplies in bulk directly from verified producers.' },
  { icon: CupSoda, title: 'Juice Businesses', desc: 'Source ripe fruits and organic greens consistently at competitive wholesale rates.' },
  { icon: HeartHandshake, title: 'Goshalas', desc: 'Access surplus harvests, grains, and dairy-support produce with dedicated bulk ordering.' },
  { icon: Map, title: 'Landowners', desc: 'List idle fertile land with soil and water details and review farmer lease requests.' },
];

export default function About() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    statsAPI
      .public()
      .then(({ data }) => setStats(data.stats))
      .catch(() => {});
  }, []);

  return (
    <div>
      <section className="relative overflow-hidden bg-forest-950 text-white">
        <img
          src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1920&q=80"
          alt="Fresh harvested vegetables"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="relative mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-fresh/20 px-3.5 py-1 text-xs font-semibold text-fresh">
            About AgriTech
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold sm:text-5xl">
            Digitally Empowering Every Link in Agriculture
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-forest-100/90">
            AgriTech was founded to replace fragmented agricultural supply chains with a single,
            trustworthy, technology-driven marketplace that serves both rural growers and modern
            food ecosystems.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-forest-700">
              Our Mission
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink">
              Fair Margins for Growers. Freshness for Communities.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-gray-600">
              We believe technology should simplify agriculture, not complicate it. From a small
              family farmer selling weekly surplus vegetables to a juice brand ordering tonnes of
              Mangoes or a landowner leasing irrigated acreage, AgriTech delivers transparent
              pricing, verified profiles, and real-time order and lease tracking.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="card p-4">
                <p className="text-2xl font-extrabold text-forest-900">{stats?.farmers ?? '—'}</p>
                <p className="text-xs font-semibold text-gray-500">Registered Farmers</p>
              </div>
              <div className="card p-4">
                <p className="text-2xl font-extrabold text-forest-900">{stats?.products ?? '—'}</p>
                <p className="text-xs font-semibold text-gray-500">Active Products</p>
              </div>
              <div className="card p-4">
                <p className="text-2xl font-extrabold text-forest-900">{stats?.lands ?? '—'}</p>
                <p className="text-xs font-semibold text-gray-500">Land Listings</p>
              </div>
              <div className="card p-4">
                <p className="text-2xl font-extrabold text-forest-900">{stats?.businesses ?? '—'}</p>
                <p className="text-xs font-semibold text-gray-500">Agri Businesses</p>
              </div>
            </div>
          </div>
          <div className="card overflow-hidden aspect-[4/3]">
            <img
              src="https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?auto=format&fit=crop&w=1200&q=80"
              alt="Farmers inspecting green crops"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="bg-white py-16 border-y border-forest-900/5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-forest-700">
              One Connected Platform
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink">
              Who AgriTech Serves
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ECOSYSTEM.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-2xl border border-forest-900/10 bg-cream p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-800 text-fresh">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-ink">{title}</h3>
                <p className="mt-2 text-sm text-gray-600">{desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-2xl bg-forest-50 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 border border-forest-200">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-8 w-8 shrink-0 text-forest-800" />
              <div>
                <p className="font-bold text-forest-950">Dedicated Administrative Oversight</p>
                <p className="text-xs text-forest-800">
                  Every complaint, category, user account, and listing is monitored by AgriTech administrators for trust and safety.
                </p>
              </div>
            </div>
            <Link to="/register" className="btn-primary shrink-0">
              Join AgriTech <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
