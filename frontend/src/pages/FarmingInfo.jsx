import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CloudSun,
  Droplets,
  Wind,
  CloudRain,
  Thermometer,
  Sprout,
  Search,
  Bot,
  Info,
  Send,
  Languages,
  AlertTriangle,
  ArrowUpRight,
} from 'lucide-react';
import { agriAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import CropPlanner from '../components/CropPlanner';

const CITIES = [
  'Bengaluru',
  'Nashik',
  'Hyderabad',
  'Guntur',
  'Vijayawada',
  'Ludhiana',
  'Indore',
  'Coimbatore',
  'Mysuru',
  'Pune',
];

export default function FarmingInfo() {
  const [city, setCity] = useState('Bengaluru');
  const [customCity, setCustomCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('weather');

  const [botLang, setBotLang] = useState('en');
  const [botInput, setBotInput] = useState('');
  const [botReply, setBotReply] = useState(null);
  const [botLoading, setBotLoading] = useState(false);

  const loadWeather = async (targetCity) => {
    try {
      setLoading(true);
      const { data } = await agriAPI.weather(targetCity);
      setWeather(data);
      setCity(data.city || targetCity);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWeather('Bengaluru');
  }, []);

  const handleBotAsk = async (e) => {
    e.preventDefault();
    if (!botInput.trim() || botLoading) return;
    try {
      setBotLoading(true);
      setBotReply({ reply: '', mode: 'vercel-ai-smart-engine', suggestions: [], disclaimer: '' });
      await agriAPI.streamChat({
        message: botInput.trim(),
        language: botLang,
        onMeta: (meta) =>
          setBotReply((prev) => ({
            ...prev,
            mode: meta.mode,
            suggestions: meta.suggestions || [],
            disclaimer: meta.disclaimer || '',
          })),
        onDelta: (chunk) =>
          setBotReply((prev) => ({
            ...prev,
            reply: `${prev?.reply || ''}${chunk}`,
          })),
      });
    } finally {
      setBotLoading(false);
    }
  };

  return (
    <div>
      {/* Hero Banner with Trees & Agriculture Background */}
      <section className="relative overflow-hidden bg-forest-950 text-white">
        <img
          src="https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1920&q=85"
          alt="Lush green agricultural crops and trees"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950/90 via-forest-900/75 to-forest-950/75" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-4 px-4 py-12 md:flex-row md:items-end md:justify-between sm:px-6 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-fresh">
              <CloudSun className="h-4 w-4" /> Smart Farming Intelligence
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold text-white sm:text-4xl">
              Weather, Forecast &amp; AgriBot Advisory
            </h1>
            <p className="mt-1.5 text-sm text-forest-100/90">
              Plan sowing, irrigation, and spraying using regional weather forecasts and bilingual AI
              crop guidance.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (customCity.trim()) loadWeather(customCity.trim());
            }}
            className="flex gap-2 text-ink"
          >
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                className="input-field pl-9 w-52 text-xs"
                placeholder="Check city weather..."
                value={customCity}
                onChange={(e) => setCustomCity(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-accent text-xs font-bold">
              Update
            </button>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">

      {/* View Switcher */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveView('weather')}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
            activeView === 'weather'
              ? 'bg-forest-800 text-white shadow-sm'
              : 'bg-white border border-gray-200 text-gray-700 hover:border-forest-600'
          }`}
        >
          Weather Forecast &amp; AgriBot
        </button>
        <button
          type="button"
          onClick={() => setActiveView('planner')}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
            activeView === 'planner'
              ? 'bg-forest-800 text-white shadow-sm'
              : 'bg-white border border-gray-200 text-gray-700 hover:border-forest-600'
          }`}
        >
          Smart Crop &amp; Profit Planner
        </button>
      </div>

      {activeView === 'planner' ? (
        <CropPlanner
          onAskAgriBot={(prompt) => {
            setActiveView('weather');
            setBotInput(prompt);
          }}
        />
      ) : (
        <>
          {/* Quick City Pills */}
          <div className="flex flex-wrap gap-2">
            {CITIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => loadWeather(c)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  city.toLowerCase() === c.toLowerCase()
                    ? 'bg-forest-800 text-white'
                    : 'bg-white border border-gray-200 text-gray-700 hover:border-forest-600'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {loading ? (
            <LoadingSpinner label="Fetching agricultural weather forecast..." />
          ) : (
            weather && (
              <div className="grid gap-6 lg:grid-cols-12">
            {/* Current Weather + Tips */}
            <div className="lg:col-span-7 space-y-6">
              <div className="card overflow-hidden bg-gradient-to-br from-forest-900 to-forest-800 p-6 text-white">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold">
                      <Info className="h-3 w-3" />
                      {weather.source === 'openweather'
                        ? 'Live OpenWeather Feed'
                        : 'Regional Climate Fallback (No API Key Configured)'}
                    </span>
                    <h2 className="mt-3 font-display text-3xl font-bold">{weather.city}</h2>
                    <p className="text-sm text-forest-100">{weather.current?.condition}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-5xl font-extrabold">{weather.current?.temp}°C</p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-white/10 p-3.5 backdrop-blur">
                    <CloudRain className="h-4 w-4 text-fresh" />
                    <p className="mt-2 text-xs text-forest-200">Rain Chance</p>
                    <p className="text-lg font-bold">{weather.current?.rainProb}%</p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3.5 backdrop-blur">
                    <Droplets className="h-4 w-4 text-sky-300" />
                    <p className="mt-2 text-xs text-forest-200">Humidity</p>
                    <p className="text-lg font-bold">{weather.current?.humidity}%</p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3.5 backdrop-blur">
                    <Wind className="h-4 w-4 text-harvest-400" />
                    <p className="mt-2 text-xs text-forest-200">Wind Speed</p>
                    <p className="text-lg font-bold">{weather.current?.wind} km/h</p>
                  </div>
                </div>
              </div>

              {/* 5-Day Forecast */}
              <div className="card p-5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-4">
                  5-Day Agricultural Forecast
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {(weather.forecast || []).map((f) => (
                    <div key={f.day} className="rounded-xl bg-cream p-3 text-center">
                      <p className="text-xs font-bold text-ink">{f.day}</p>
                      <Thermometer className="mx-auto my-2 h-5 w-5 text-forest-700" />
                      <p className="text-base font-extrabold text-forest-900">{f.temp}°C</p>
                      <p className="text-[11px] text-gray-500 mt-0.5">{f.condition}</p>
                      <p className="text-[10px] font-semibold text-sky-700 mt-1">
                        Rain {f.rainProb}%
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Farming Tips Based on Weather */}
              <div className="card p-6">
                <h3 className="flex items-center gap-2 text-base font-bold text-ink mb-3">
                  <Sprout className="h-5 w-5 text-forest-700" />
                  Weather-Based Farming Tips
                </h3>
                <ul className="space-y-2.5 text-sm text-gray-700">
                  {(weather.tips || []).map((tip, i) => (
                    <li key={i} className="flex items-start gap-2.5 rounded-xl bg-forest-50/70 p-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest-800 text-[11px] font-bold text-white">
                        {i + 1}
                      </span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Embedded AgriBot Quick Console */}
            <div className="lg:col-span-5">
              <div className="card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-800 text-fresh">
                      <Bot className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-ink">Ask AgriBot</h2>
                      <p className="text-xs text-gray-500">Cultivation, soil &amp; seasonal FAQs</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBotLang((l) => (l === 'en' ? 'te' : 'en'))}
                    className="btn-outline px-2.5 py-1.5 text-xs"
                  >
                    <Languages className="h-3.5 w-3.5" />
                    {botLang === 'en' ? 'English' : 'తెలుగు'}
                  </button>
                </div>

                <form onSubmit={handleBotAsk} className="space-y-3">
                  <textarea
                    rows={3}
                    className="input-field"
                    value={botInput}
                    onChange={(e) => setBotInput(e.target.value)}
                    placeholder={
                      botLang === 'te'
                        ? 'ఉదా: వరి లేదా టమాటా సాగుకు ఎరువులు ఎలా వేయాలి?'
                        : 'e.g., How do I prepare loamy soil or schedule drip irrigation?'
                    }
                  />
                  <button type="submit" disabled={botLoading} className="btn-primary w-full">
                    <Send className="h-4 w-4" />
                    {botLoading ? 'Analyzing...' : 'Ask AgriBot'}
                  </button>
                </form>

                {botReply && (
                  <div className="rounded-2xl border border-forest-200 bg-forest-50/70 p-4 space-y-2.5 text-sm">
                    <span className="badge bg-forest-800 text-white text-[10px]">
                      {botReply.mode === 'vercel-ai-gateway'
                        ? 'Vercel AI Gateway'
                        : botReply.mode === 'vercel-ai-google'
                        ? 'Vercel AI • Gemini'
                        : botReply.mode === 'vercel-ai-groq'
                        ? 'Vercel AI • Groq'
                        : botReply.mode === 'vercel-ai-openai'
                        ? 'Vercel AI • OpenAI'
                        : 'Vercel AI • Smart Catalog'}
                    </span>
                    <p className="text-ink leading-relaxed whitespace-pre-line">{botReply.reply}</p>
                    {botReply.suggestions?.length > 0 && (
                      <div className="space-y-1.5 border-t border-forest-200 pt-2">
                        {botReply.suggestions.map((s, idx) => (
                          <Link
                            key={idx}
                            to={s.path}
                            className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-xs shadow-sm hover:bg-forest-100"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-bold text-forest-900">{s.title}</p>
                              <p className="truncate text-[11px] text-gray-500">{s.subtitle}</p>
                            </div>
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-forest-800" />
                          </Link>
                        ))}
                      </div>
                    )}
                    {botReply.disclaimer && (
                      <p className="flex items-start gap-1.5 border-t border-forest-200 pt-2 text-[11px] text-amber-800">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        {botReply.disclaimer}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      )}
        </>
      )}
      </div>
    </div>
  );
}
