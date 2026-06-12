'use client';

import React, { useEffect, useState } from 'react';

interface BarChartProps {
  data: { label: string; value: number; color?: string }[];
  height?: number;
  maxValue?: number;
  unit?: string;
}

export const BarChart = React.memo(function BarChart({ data, height = 200, maxValue, unit = 'kg' }: BarChartProps) {
  const [animated, setAnimated] = useState(false);
  const max = maxValue || Math.max(...data.map(d => d.value), 1);
  const barWidth = Math.min(40, Math.floor((100 / data.length) * 0.6));
  const gap = Math.floor((100 - barWidth * data.length) / (data.length + 1));

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full">
      <div className="relative" style={{ height }}>
        {/* Grid lines */}
        {[0, 25, 50, 75, 100].map(pct => (
          <div
            key={pct}
            className="absolute w-full border-t border-white/10 flex items-center"
            style={{ bottom: `${pct}%` }}
          >
            <span className="absolute -left-1 -translate-x-full text-[10px] text-white/40 tabular-nums">
              {Math.round((max * pct) / 100)}
            </span>
          </div>
        ))}

        {/* Bars */}
        <div className="absolute inset-0 flex items-end justify-around px-6">
          {data.map((item, i) => {
            const barHeight = max > 0 ? (item.value / max) * 100 : 0;
            const defaultColor = '#00ff87';
            const color = item.color || defaultColor;

            return (
              <div key={i} className="flex flex-col items-center gap-2 group relative" style={{ width: `${barWidth}%` }}>
                {/* Tooltip */}
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-2.5 py-1 bg-forest-900 border border-white/10 rounded-lg text-xs text-white/80 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                  {item.value} {unit}
                </div>

                {/* Bar */}
                <div
                  className="w-full rounded-t-lg relative overflow-hidden transition-all duration-700 ease-out"
                  style={{
                    height: animated ? `${barHeight}%` : '0%',
                    background: `linear-gradient(to top, ${color}20, ${color}80)`,
                    transitionDelay: `${i * 80}ms`,
                    minHeight: item.value > 0 ? '4px' : '0px',
                  }}
                >
                  {/* Shimmer */}
                  <div
                    className="absolute inset-0 opacity-30"
                    style={{
                      background: `linear-gradient(to top, transparent, ${color}40)`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Labels */}
      <div className="flex justify-around px-6 mt-2">
        {data.map((item, i) => (
          <span key={i} className="text-[11px] text-white/40 text-center" style={{ width: `${barWidth}%` }}>
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
});
