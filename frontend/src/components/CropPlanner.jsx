import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  Layers,
  Droplets,
  Calendar,
  Maximize2,
  TrendingUp,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { formatCurrency } from '../utils/constants';

const CROP_PROFILES = [
  {
    name: 'Organic Tomatoes',
    soils: ['Loamy', 'Red Soil', 'Alluvial'],
    seasons: ['Kharif', 'Rabi', 'Zaid'],
    water: ['Drip System', 'Borewell', 'Canal Irrigation'],
    seedKgPerAcre: 0.15,
    yieldQuintalsPerAcre: 140,
    pricePerQuintal: 3200,
    duration: '75–90 days',
    tip: 'Raised-bed drip fertigation + yellow sticky traps maximize yield.',
    searchTerm: 'Tomatoes',
  },
  {
    name: 'Basmati / Sona Masoori Paddy',
    soils: ['Alluvial', 'Loamy', 'Clay'],
    seasons: ['Kharif', 'Rabi'],
    water: ['Canal Irrigation', 'Borewell', 'Rain-fed'],
    seedKgPerAcre: 14,
    yieldQuintalsPerAcre: 24,
    pricePerQuintal: 5800,
    duration: '120–135 days',
    tip: 'Transplant 21-day seedlings and apply zinc sulphate at basal stage.',
    searchTerm: 'Rice',
  },
  {
    name: 'Guntur Red Chillies',
    soils: ['Black Cotton', 'Red Soil', 'Loamy'],
    seasons: ['Kharif', 'Rabi'],
    water: ['Drip System', 'Borewell', 'Canal Irrigation'],
    seedKgPerAcre: 0.4,
    yieldQuintalsPerAcre: 22,
    pricePerQuintal: 18500,
    duration: '150–170 days',
    tip: 'Avoid excess nitrogen; supplement potash during fruiting.',
    searchTerm: 'Chillies',
  },
  {
    name: 'Sharbati Whole Wheat',
    soils: ['Alluvial', 'Black Cotton', 'Loamy'],
    seasons: ['Rabi'],
    water: ['Canal Irrigation', 'Borewell'],
    seedKgPerAcre: 40,
    yieldQuintalsPerAcre: 20,
    pricePerQuintal: 3800,
    duration: '115–130 days',
    tip: 'Ensure timely Crown Root Initiation irrigation at 21 days.',
    searchTerm: 'Wheat',
  },
  {
    name: 'Toor / Green Moong Pulses',
    soils: ['Black Cotton', 'Red Soil', 'Loamy', 'Sandy'],
    seasons: ['Kharif', 'Zaid'],
    water: ['Rain-fed', 'Borewell', 'Drip System'],
    seedKgPerAcre: 8,
    yieldQuintalsPerAcre: 9,
    pricePerQuintal: 10500,
    duration: '90–140 days',
    tip: 'Treat seeds with Rhizobium culture to boost natural nitrogen.',
    searchTerm: 'Dal',
  },
  {
    name: 'Turmeric (Curcumin-Rich)',
    soils: ['Red Soil', 'Loamy', 'Laterite'],
    seasons: ['Kharif'],
    water: ['Drip System', 'Borewell', 'Rain-fed'],
    seedKgPerAcre: 800,
    yieldQuintalsPerAcre: 32,
    pricePerQuintal: 14000,
    duration: '240 days',
    tip: 'Heavy organic straw mulch protects rhizomes and retains moisture.',
    searchTerm: 'Turmeric',
  },
  {
    name: 'Golden Sweet Corn (Maize)',
    soils: ['Loamy', 'Alluvial', 'Black Cotton'],
    seasons: ['Kharif', 'Rabi', 'Zaid'],
    water: ['Drip System', 'Borewell', 'Canal Irrigation', 'Rain-fed'],
    seedKgPerAcre: 8,
    yieldQuintalsPerAcre: 30,
    pricePerQuintal: 2900,
    duration: '85–100 days',
    tip: 'Sow on ridges at 60×20 cm spacing for clean drainage.',
    searchTerm: 'Corn',
  },
  {
    name: 'Polyhouse / Summer Cucumbers',
    soils: ['Loamy', 'Sandy', 'Red Soil'],
    seasons: ['Zaid', 'Kharif'],
    water: ['Drip System', 'Borewell'],
    seedKgPerAcre: 1,
    yieldQuintalsPerAcre: 95,
    pricePerQuintal: 3400,
    duration: '55–65 days',
    tip: 'Ideal fast-cash Zaid crop with high summer hydration demand.',
    searchTerm: 'Cucumbers',
  },
];

export default function CropPlanner({ onAskAgriBot }) {
  const [soil, setSoil] = useState('Loamy');
  const [season, setSeason] = useState('Kharif');
  const [water, setWater] = useState('Drip System');
  const [acres, setAcres] = useState(3);

  const recommendations = useMemo(() => {
    const numAcres = Math.max(0.5, Number(acres) || 1);
    return CROP_PROFILES.map((c) => {
      let score = 0;
      if (c.soils.includes(soil)) score += 3;
      if (c.seasons.includes(season)) score += 3;
      if (c.water.includes(water)) score += 2;

      const totalSeedKg = Number((c.seedKgPerAcre * numAcres).toFixed(1));
      const estYieldQ = Number((c.yieldQuintalsPerAcre * numAcres).toFixed(1));
      const estRevenue = Math.round(estYieldQ * c.pricePerQuintal);
      return { ...c, score, totalSeedKg, estYieldQ, estRevenue };
    })
      .sort((a, b) => b.score - a.score || b.estRevenue - a.estRevenue)
      .slice(0, 4);
  }, [soil, season, water, acres]);

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-forest-700">
              <Sparkles className="h-3.5 w-3.5" /> Interactive Decision Tool
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink">
              Smart Crop, Seed &amp; Yield Planner
            </h2>
            <p className="text-xs text-gray-500">
              Select your plot&apos;s soil, season, and water source to estimate seed needs and
              harvest revenue.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="label-text flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-harvest-600" /> Soil Type
            </label>
            <select className="input-field" value={soil} onChange={(e) => setSoil(e.target.value)}>
              {['Loamy', 'Black Cotton', 'Red Soil', 'Alluvial', 'Laterite', 'Clay', 'Sandy'].map(
                (s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                )
              )}
            </select>
          </div>
          <div>
            <label className="label-text flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-forest-700" /> Cropping Season
            </label>
            <select
              className="input-field"
              value={season}
              onChange={(e) => setSeason(e.target.value)}
            >
              <option value="Kharif">Kharif (June – Oct)</option>
              <option value="Rabi">Rabi (Oct – March)</option>
              <option value="Zaid">Zaid (March – June)</option>
            </select>
          </div>
          <div>
            <label className="label-text flex items-center gap-1.5">
              <Droplets className="h-3.5 w-3.5 text-sky-600" /> Water Source
            </label>
            <select
              className="input-field"
              value={water}
              onChange={(e) => setWater(e.target.value)}
            >
              <option value="Drip System">Drip System</option>
              <option value="Canal Irrigation">Canal Irrigation</option>
              <option value="Borewell">Borewell</option>
              <option value="Rain-fed">Rain-fed</option>
            </select>
          </div>
          <div>
            <label className="label-text flex items-center gap-1.5">
              <Maximize2 className="h-3.5 w-3.5 text-forest-700" /> Farm Size (Acres)
            </label>
            <input
              type="number"
              min="0.5"
              max="200"
              step="0.5"
              className="input-field"
              value={acres}
              onChange={(e) => setAcres(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {recommendations.map((rec, idx) => (
          <div key={rec.name} className="card p-5 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className={`badge ${
                      idx === 0
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-forest-50 text-forest-800'
                    }`}
                  >
                    {idx === 0 ? 'Top Soil-Season Match' : `Match Score ${rec.score}/8`}
                  </span>
                  <h3 className="mt-2 text-lg font-bold text-ink">{rec.name}</h3>
                  <p className="text-xs text-gray-500">Cycle: {rec.duration}</p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] font-semibold text-gray-500">Est. Gross Value</p>
                  <p className="flex items-center justify-end gap-1 text-xl font-extrabold text-forest-900">
                    <TrendingUp className="h-4 w-4 text-fresh" />
                    {formatCurrency(rec.estRevenue)}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-cream p-3 text-xs">
                <div>
                  <p className="text-gray-500">Seed Needed</p>
                  <p className="font-bold text-ink">{rec.totalSeedKg} kg</p>
                </div>
                <div>
                  <p className="text-gray-500">Expected Harvest</p>
                  <p className="font-bold text-ink">~{rec.estYieldQ} quintals</p>
                </div>
              </div>

              <p className="mt-3 flex items-start gap-2 text-xs text-gray-600">
                <Sprout className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" />
                <span>{rec.tip}</span>
              </p>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-3">
              <Link
                to={`/products?search=${encodeURIComponent(rec.searchTerm)}`}
                className="btn-outline flex-1 py-2 text-xs"
              >
                <ShoppingBag className="h-3.5 w-3.5" /> Browse {rec.searchTerm}
              </Link>
              {onAskAgriBot && (
                <button
                  type="button"
                  onClick={() =>
                    onAskAgriBot(
                      `Give cultivation and fertilizer tips for ${rec.name} in ${soil} soil during ${season} season`
                    )
                  }
                  className="btn-primary flex-1 py-2 text-xs"
                >
                  Ask AgriBot
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <p className="text-[11px] text-gray-500">
        * Estimates are illustrative averages for planning purposes; actual yield and revenue depend
        on seed hybrid, rainfall, soil nutrients, and mandi pricing.
      </p>
    </div>
  );
}
