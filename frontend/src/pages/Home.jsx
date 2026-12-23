import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  Sprout,
  Handshake,
  MapPin,
  Star,
  Flame,
  Users,
  Package,
  Map,
  ShoppingBag,
  Sparkles,
  CheckCircle2,
  Wheat,
  Apple,
  Carrot,
  FlaskConical,
  Leaf,
  Milk,
  Tractor,
  CloudSun,
  UserPlus,
  Search,
  ShoppingCart,
  Send,
  TrendingUp,
  Award,
} from 'lucide-react';
import HeroScene from '../components/HeroScene';
import ProductCard from '../components/ProductCard';
import DealCard from '../components/DealCard';
import LandCard from '../components/LandCard';
import LoadingSpinner from '../components/LoadingSpinner';
import GlobalSearch from '../components/GlobalSearch';
import { productsAPI, dealsAPI, landsAPI, statsAPI, newsletterAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import { getApiError } from '../utils/constants';

const POPULAR_CATEGORIES = [
  { name: 'Rice and Grains', icon: Wheat, tint: 'bg-amber-50 text-amber-700' },
  { name: 'Vegetables', icon: Carrot, tint: 'bg-emerald-50 text-emerald-700' },
  { name: 'Fruits', icon: Apple, tint: 'bg-rose-50 text-rose-700' },
  { name: 'Seeds', icon: Sprout, tint: 'bg-lime-50 text-lime-700' },
  { name: 'Fertilizers', icon: FlaskConical, tint: 'bg-sky-50 text-sky-700' },
  { name: 'Organic Products', icon: Leaf, tint: 'bg-forest-50 text-forest-800' },
  { name: 'Dairy Products', icon: Milk, tint: 'bg-indigo-50 text-indigo-700' },
  { name: 'Farming Equipment', icon: Tractor, tint: 'bg-orange-50 text-orange-700' },
  { name: 'Pulses', icon: Package, tint: 'bg-yellow-50 text-yellow-700' },
  { name: 'Spices', icon: Sparkles, tint: 'bg-red-50 text-red-700' },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: UserPlus,
    title: 'Join With Your Role',
    desc: 'Register as a Farmer, Customer, Landowner, or Agricultural Business in seconds.',
  },
  {
    step: '02',
    icon: Search,
    title: 'Discover Harvests & Land',
    desc: 'Search verified crops, wholesale supplies, active deals, or irrigated farmland plots.',
  },
  {
    step: '03',
    icon: ShoppingCart,
    title: 'Order or Request Lease',
    desc: 'Checkout with instant UPI QR codes or send structured land lease requests directly.',
  },
  {
    step: '04',
    icon: Truck,
    title: 'Track & Grow Together',
    desc: 'Monitor order fulfillment, download invoices, and access live weather & AgriBot insights.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Ramesh Patel',
    role: 'Organic Farmer, Nashik',
    quote:
      'AgriTech helped me sell 100% of my tomato and grape harvest directly to juice businesses and families at 30% better margins.',
    rating: 5,
  },
  {
    name: 'Ananya Sharma',
    role: 'Founder, PurePress Juices',
    quote:
      'Sourcing farm-fresh citrus and pomegranates in bulk used to take days of calls. Now we compare verified growers and track every shipment in one place.',
    rating: 5,
  },
  {
    name: 'Suresh Gowda',
    role: 'Landowner, Mysuru',
    quote:
      'My 8-acre irrigated plot sat idle for two seasons. Within a week of listing on AgriTech, I approved a trusted local farmer on an annual lease.',
    rating: 5,
  },
];

export default function Home() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [deals, setDeals] = useState([]);
  const [lands, setLands] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [prodRes, dealRes, landRes, statRes] = await Promise.allSettled([
          productsAPI.list({ limit: 8, featured: true }),
          dealsAPI.list({ limit: 4 }),
          landsAPI.list({ limit: 3, status: 'Available' }),
          statsAPI.public(),
        ]);

        if (!active) return;

        if (prodRes.status === 'fulfilled') {
          let list = prodRes.value.data.products || [];
          if (list.length === 0) {
            const fallback = await productsAPI.list({ limit: 8 }).catch(() => null);
            list = fallback?.data?.products || [];
          }
          setProducts(list.slice(0, 8));
        }
        if (dealRes.status === 'fulfilled') {
          setDeals((dealRes.value.data.deals || []).slice(0, 4));
        }
        if (landRes.status === 'fulfilled') {
          setLands((landRes.value.data.lands || []).slice(0, 3));
        }
        if (statRes.status === 'fulfilled') {
          setStats(statRes.value.data.stats || null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    try {
      setSubscribing(true);
      const { data } = await newsletterAPI.subscribe(newsletterEmail.trim());
      toast.success(data.message);
      setNewsletterEmail('');
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSubscribing(false);
    }
  };

  const statItems = [
    { label: 'Active Farmers', value: stats?.farmers ?? 0, icon: Users },
    { label: 'Listed Products', value: stats?.products ?? 0, icon: Package },
    { label: 'Orders Fulfilled', value: stats?.orders ?? 0, icon: ShoppingBag },
    { label: 'Farmland Listings', value: stats?.lands ?? 0, icon: Map },
  ];

  const highlights = [
    {
      badge: 'Live Deals',
      icon: Flame,
      title: `${stats?.activeDeals ?? deals.length} Active Harvest Offers Today`,
      desc: 'Farmers are offering daily, weekly, and bulk discounts up to 25% off farm-gate prices.',
      link: '/deals',
      cta: 'Browse Deals',
    },
    {
      badge: 'Bilingual AI + Weather',
      icon: CloudSun,
      title: 'Smart Weather & AgriBot (EN / తెలుగు)',
      desc: 'Get real-time weather forecasts, rain alerts, and practical crop care tips anytime.',
      link: '/farming-info',
      cta: 'Open Smart Hub',
    },
    {
      badge: 'Verified Farmland',
      icon: Award,
      title: `${stats?.lands ?? lands.length} Irrigation-Ready Plots Available`,
      desc: 'Filter agricultural plots by borewell, soil type, village/district, and seasonal rent.',
      link: '/land-leasing',
      cta: 'Explore Land',
    },
  ];

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-forest-950 text-white">
        <img
          src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1920&q=85"
          alt="Lush green trees and sunlit agricultural farmland"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950/90 via-forest-900/75 to-forest-950/55" />
        <HeroScene />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-fresh/30 bg-forest-900/70 px-4 py-1.5 text-xs font-semibold text-fresh backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Smart Digital Agriculture Ecosystem
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Growing Together, Connecting Agriculture.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-forest-100/90 sm:text-lg">
              Connecting farmers, retail &amp; wholesale buyers, landowners, and agricultural
              businesses on one modern marketplace — with live weather intelligence and AgriBot AI.
            </p>

            <div className="mt-7 max-w-2xl">
              <GlobalSearch
                variant="hero"
                placeholder="Search basmati rice, fertilizers, tractors, mangoes, or land in Punjab..."
              />
              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-forest-100/80">
                <span className="font-semibold text-forest-200">Trending:</span>
                {['Rice', 'Tomatoes', 'Seeds', 'Fertilizers', 'Ghee', 'Punjab'].map((term) => (
                  <Link
                    key={term}
                    to={
                      term === 'Punjab'
                        ? `/land-leasing?location=${term}`
                        : `/products?search=${term}`
                    }
                    className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-medium hover:bg-white/20 transition-colors"
                  >
                    {term}
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link to="/products" className="btn-accent px-7 py-3 text-sm sm:text-base font-bold">
                Explore Products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-7 py-3 text-sm sm:text-base font-semibold text-white backdrop-blur transition-all hover:bg-white/20"
              >
                Join AgriTech
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* PLATFORM STATISTICS */}
      <section className="relative z-10 mx-auto -mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-forest-900/10 bg-white p-6 shadow-elevated lg:grid-cols-4">
          {statItems.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-3.5 px-2">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-800">
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-forest-900 sm:text-3xl">
                  {loading ? '—' : value.toLocaleString('en-IN')}
                </p>
                <p className="text-xs font-semibold text-gray-500">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* AGRITECH HIGHLIGHTS */}
      <section className="mx-auto max-w-7xl px-4 pt-14 pb-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-forest-700">
              Platform Updates
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
              AgriTech Highlights
            </h2>
          </div>
          <TrendingUp className="h-6 w-6 text-forest-700 hidden sm:block" />
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {highlights.map(({ badge, icon: Icon, title, desc, link, cta }) => (
            <div
              key={title}
              className="card flex flex-col justify-between border-forest-900/10 bg-gradient-to-br from-white to-forest-50/60 p-6"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="badge bg-forest-100 text-forest-900">{badge}</span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800 text-fresh">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <h3 className="mt-4 text-base font-bold text-ink">{title}</h3>
                <p className="mt-1.5 text-sm text-gray-600">{desc}</p>
              </div>
              <Link
                to={link}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-forest-800 hover:underline"
              >
                {cta} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* POPULAR PRODUCT CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-forest-700">
              Shop By Category
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
              Popular Product Categories
            </h2>
          </div>
          <Link to="/products" className="text-xs font-bold text-forest-800 hover:underline">
            Explore all categories →
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-5">
          {POPULAR_CATEGORIES.map(({ name, icon: Icon, tint }) => (
            <Link
              key={name}
              to={`/products?category=${encodeURIComponent(name)}`}
              className="card-hover flex items-center gap-3 p-4"
            >
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tint}`}>
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-xs sm:text-sm font-bold text-ink leading-tight">{name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED AGRICULTURAL PRODUCTS */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-forest-700">
              Direct From Farms
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-ink">
              Featured Agricultural Products
            </h2>
          </div>
          <Link to="/products" className="btn-outline shrink-0">
            View Marketplace <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8">
          {loading ? (
            <LoadingSpinner label="Fetching fresh harvests..." />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* TODAY'S BEST DEALS */}
      <section className="bg-forest-900/5 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-600">
                <Flame className="h-4 w-4" /> Daily, Weekly &amp; Seasonal Offers
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-ink">
                Today&apos;s Best Agricultural Deals
              </h2>
            </div>
            <Link to="/deals" className="btn-accent shrink-0">
              See All Deals <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8">
            {loading ? (
              <LoadingSpinner label="Loading active offers..." />
            ) : deals.length === 0 ? (
              <div className="card p-10 text-center text-sm text-gray-500">
                New daily and weekly offers are added regularly by verified farmers.
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {deals.map((deal) => (
                  <DealCard key={deal._id} deal={deal} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* RECENTLY LISTED FARMLAND */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-forest-700">
              <MapPin className="h-4 w-4" /> Verified Farmland Marketplace
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-ink">
              Recently Listed Farmland
            </h2>
          </div>
          <Link to="/land-leasing" className="btn-primary shrink-0">
            Browse All Land <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8">
          {loading ? (
            <LoadingSpinner label="Loading farmland listings..." />
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {lands.map((land) => (
                <LandCard key={land._id} land={land} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* HOW AGRITECH WORKS */}
      <section className="bg-white py-14 border-y border-forest-900/5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-forest-700">
              Simple Digital Workflow
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink">How AgriTech Works</h2>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map(({ step, icon: Icon, title, desc }) => (
              <div key={step} className="rounded-2xl border border-forest-900/10 bg-cream p-6">
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-800 text-fresh">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-display text-2xl font-bold text-forest-200">{step}</span>
                </div>
                <h3 className="mt-4 text-base font-bold text-ink">{title}</h3>
                <p className="mt-1.5 text-sm text-gray-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BENEFITS FOR FARMERS & CUSTOMERS */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card border-forest-900/10 bg-forest-900 p-8 text-white">
            <span className="badge bg-fresh/20 text-fresh">For Farmers &amp; Landowners</span>
            <h3 className="mt-3 font-display text-2xl font-bold">
              Earn Higher Margins Without Middlemen
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-forest-100">
              {[
                'Sell retail and wholesale harvests with transparent ₹ pricing & QR payments',
                'Create daily, weekly, seasonal, or bulk deals to move surplus crops faster',
                'Track monthly sales, customer counts, and low-stock notifications live',
                'Lease idle irrigated plots directly to verified local farmers',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-fresh" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <Link to="/register" className="btn-accent mt-6 text-xs font-bold">
              Start Selling or Listing Land <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="card border-forest-900/10 bg-white p-8">
            <span className="badge bg-forest-100 text-forest-800">
              For Customers &amp; Agri Businesses
            </span>
            <h3 className="mt-3 font-display text-2xl font-bold text-ink">
              Fresh Traceable Produce &amp; Bulk Supply
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-gray-600">
              {[
                'Shop verified grades across 10 categories: Rice & Grains, Fruits, Dairy, Seeds & Equipment',
                'Automatic wholesale pricing when ordering in bulk quantities',
                'Wishlist favorite produce, download printable invoices, and scan UPI QR codes',
                'Direct farmer contact details and live status tracking from farm to doorstep',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <Handshake className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <Link to="/products" className="btn-primary mt-6 text-xs">
              Explore Marketplace <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-forest-700">
            Community Voices
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-ink">
            Trusted Across the Ecosystem
          </h2>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="card flex flex-col p-6">
              <div className="flex gap-1 text-harvest-500">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-harvest-500" />
                ))}
              </div>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-gray-700">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="mt-5 border-t border-gray-100 pt-4">
                <p className="text-sm font-bold text-ink">{t.name}</p>
                <p className="text-xs font-medium text-forest-700">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* NEWSLETTER & SMART HUB CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-forest-950 px-6 py-12 text-white shadow-elevated sm:px-12">
          <img
            src="https://images.unsplash.com/photo-1472214103451-9374bd1c798e?auto=format&fit=crop&w=1920&q=85"
            alt="Green agricultural valley and trees"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950/90 via-forest-900/80 to-forest-950/75" />
          <div className="relative z-10 grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-fresh/20 px-3 py-1 text-xs font-semibold text-fresh">
                <ShieldCheck className="h-3.5 w-3.5" /> Weekly Harvest Alerts
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold">
                Subscribe to AgriTech Updates
              </h2>
              <p className="mt-2 text-sm text-forest-100/85">
                Get seasonal crop advisories, daily deal highlights, and newly listed irrigated land
                straight to your inbox.
              </p>
            </div>
            <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address..."
                className="flex-1 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-forest-200/70 focus:border-fresh focus:outline-none"
              />
              <button type="submit" disabled={subscribing} className="btn-accent px-6 py-3 font-bold">
                <Send className="h-4 w-4" />
                {subscribing ? 'Subscribing...' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
