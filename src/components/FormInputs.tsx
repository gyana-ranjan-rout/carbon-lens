import React from 'react';

/* ─── Reusable Slider Input ─── */
export function SliderInput({
  label,
  icon,
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
  delay = 0,
}: {
  label: string;
  icon: React.ReactNode;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  onChange: (v: number) => void;
  delay?: number;
}) {
  return (
    <div
      className="animate-slide-up"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
    >
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm text-white/70 flex items-center gap-2">
          <span className="flex-shrink-0">{icon}</span>
          {label}
        </label>
        <span className="text-sm font-display font-semibold text-aurora-green tabular-nums">
          {value} <span className="text-white/50 text-xs font-normal">{unit}</span>
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        role="slider"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-label={label}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer
          bg-white/[0.06]
          [&::-webkit-slider-thumb]:appearance-none
          [&::-webkit-slider-thumb]:w-4
          [&::-webkit-slider-thumb]:h-4
          [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:bg-aurora-green
          [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(0,255,135,0.4)]
          [&::-webkit-slider-thumb]:transition-transform
          [&::-webkit-slider-thumb]:duration-150
          [&::-webkit-slider-thumb]:hover:scale-125
          [&::-moz-range-thumb]:w-4
          [&::-moz-range-thumb]:h-4
          [&::-moz-range-thumb]:rounded-full
          [&::-moz-range-thumb]:bg-aurora-green
          [&::-moz-range-thumb]:border-0
          accent-emerald-400"
      />
      <div className="flex justify-between mt-1">
        <span className="text-[10px] text-white/40">{min}</span>
        <span className="text-[10px] text-white/40">{max}</span>
      </div>
    </div>
  );
}

/* ─── Toggle Button ─── */
export function ToggleButton({
  label,
  icon,
  value,
  onChange,
  delay = 0,
}: {
  label: string;
  icon: React.ReactNode;
  value: boolean;
  onChange: (v: boolean) => void;
  delay?: number;
}) {
  return (
    <div
      className="flex items-center justify-between animate-slide-up"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
    >
      <label className="text-sm text-white/70 flex items-center gap-2">
        <span className="flex-shrink-0">{icon}</span>
        {label}
      </label>
      <button
        type="button"
        onClick={() => onChange(!value)}
        role="switch"
        aria-checked={value}
        aria-label={label}
        className={`relative w-12 h-6 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-aurora-green/50 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950 ${
          value
            ? 'bg-aurora-green/30 shadow-[0_0_12px_rgba(0,255,135,0.2)]'
            : 'bg-white/[0.08]'
        }`}
      >
        <span
          className={`absolute top-0.5 w-5 h-5 rounded-full transition-all duration-300 ${
            value ? 'left-6 bg-aurora-green' : 'left-0.5 bg-white/40'
          }`}
        />
      </button>
    </div>
  );
}

/* ─── Select Input ─── */
export function SelectInput({
  label,
  icon,
  value,
  options,
  onChange,
  delay = 0,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
  delay?: number;
}) {
  return (
    <div
      className="animate-slide-up"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
    >
      <label className="text-sm text-white/70 flex items-center gap-2 mb-2">
        <span className="flex-shrink-0">{icon}</span>
        {label}
      </label>
      <div className="grid grid-cols-3 gap-2">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            aria-label={`${label}: ${opt.label}`}
            aria-pressed={value === opt.value}
            className={`px-3 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
              value === opt.value
                ? 'bg-aurora-green/20 text-aurora-green border border-aurora-green/30 shadow-[0_0_12px_rgba(0,255,135,0.1)]'
                : 'bg-white/[0.04] text-white/50 border border-white/10 hover:bg-white/[0.08] hover:text-white/70'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
