import { Icon } from '@/components/Icons';

/* ─── Step Indicator ─── */
export const STEPS = [
  { label: 'Transport', icon: 'car' },
  { label: 'Home Energy', icon: 'lightbulb' },
  { label: 'Food', icon: 'leaf' },
  { label: 'Lifestyle', icon: 'tag' },
];

export function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="w-full mb-8 animate-fade-in">
      {/* Step labels */}
      <div className="flex justify-between mb-3">
        {STEPS.map((step, i) => (
          <div key={step.label} className="flex flex-col items-center gap-1">
            <span
              className={`text-lg transition-all duration-300 ${
                i <= current ? 'scale-110 grayscale-0' : 'scale-100 grayscale opacity-40'
              }`}
            >
              <Icon name={step.icon} className="w-5 h-5" />
            </span>
            <span
              className={`text-[11px] font-medium transition-colors duration-300 hidden sm:block ${
                i === current
                  ? 'text-aurora-green'
                  : i < current
                    ? 'text-white/60'
                    : 'text-white/45'
              }`}
            >
              {step.label}
            </span>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div className="relative h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-all duration-700 ease-out"
          style={{
            width: `${((current + 1) / total) * 100}%`,
            background: 'linear-gradient(90deg, #00ff87, #00d4aa, #60a5fa)',
          }}
        />
        {/* Shimmer */}
        <div
          className="absolute inset-y-0 left-0 rounded-full opacity-40 transition-all duration-700 ease-out"
          style={{
            width: `${((current + 1) / total) * 100}%`,
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)',
            animation: 'shimmer 2s infinite',
          }}
        />
      </div>
      <p className="text-center text-xs text-white/50 mt-2 font-medium tabular-nums">
        Step {current + 1} of {total}
      </p>
    </div>
  );
}
