import { Check, XCircle } from 'lucide-react';

const FLOW = ['Pending', 'Accepted', 'Processing', 'Shipped', 'Delivered'];

export default function OrderStatusTracker({ status }) {
  if (status === 'Rejected' || status === 'Cancelled') {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700">
        <XCircle className="h-4 w-4 shrink-0" />
        Order {status}
      </div>
    );
  }

  const currentIndex = FLOW.indexOf(status);

  return (
    <div className="w-full overflow-x-auto pb-1">
      <div className="flex min-w-[420px] items-center justify-between">
        {FLOW.map((step, idx) => {
          const completed = idx < currentIndex;
          const active = idx === currentIndex;
          return (
            <div key={step} className="flex flex-1 items-center last:flex-none">
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors ${
                    completed
                      ? 'border-forest-700 bg-forest-700 text-white'
                      : active
                      ? 'border-fresh bg-forest-50 text-forest-800 ring-4 ring-fresh/20'
                      : 'border-gray-200 bg-white text-gray-400'
                  }`}
                >
                  {completed ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                </div>
                <span
                  className={`text-[11px] font-semibold ${
                    active || completed ? 'text-forest-900' : 'text-gray-400'
                  }`}
                >
                  {step}
                </span>
              </div>
              {idx < FLOW.length - 1 && (
                <div
                  className={`mx-2 mb-5 h-0.5 flex-1 rounded-full ${
                    idx < currentIndex ? 'bg-forest-700' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
