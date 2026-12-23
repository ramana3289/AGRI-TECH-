export default function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  accent = 'forest',
}) {
  const palette = {
    forest: 'bg-forest-50 text-forest-700',
    fresh: 'bg-emerald-50 text-emerald-600',
    harvest: 'bg-amber-50 text-amber-600',
    sky: 'bg-sky-50 text-sky-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    rose: 'bg-rose-50 text-rose-600',
  };

  return (
    <div className="card p-5 transition-all duration-200 hover:shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight text-ink">{value}</p>
          {subtext && <p className="mt-1 text-xs font-medium text-gray-500">{subtext}</p>}
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              palette[accent] || palette.forest
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
