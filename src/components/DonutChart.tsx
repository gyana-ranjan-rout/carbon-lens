'use client';

import React, { useEffect, useState } from 'react';

interface DonutChartProps {
  data: { label: string; value: number; color: string }[];
  size?: number;
  innerLabel?: string;
  innerValue?: string;
}

export const DonutChart = React.memo(function DonutChart({ data, size = 200, innerLabel, innerValue }: DonutChartProps) {
  const [animated, setAnimated] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = data.reduce((sum, d) => sum + d.value, 0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 300);
    return () => clearTimeout(timer);
  }, []);

  let accumulatedOffset = 0;

  return (
    <div className="relative inline-flex flex-col items-center gap-4">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Background ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.04)"
            strokeWidth={strokeWidth}
          />

          {/* Segments */}
          {data.map((item, i) => {
            const percentage = total > 0 ? item.value / total : 0;
            const segmentLength = percentage * circumference;
            const gapSize = data.length > 1 ? 4 : 0;
            const adjustedLength = Math.max(0, segmentLength - gapSize);
            const dashOffset = circumference - accumulatedOffset;

            const segment = (
              <g key={i}>
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={item.color}
                  strokeWidth={hoveredIndex === i ? strokeWidth + 4 : strokeWidth}
                  strokeLinecap="round"
                  strokeDasharray={`${animated ? adjustedLength : 0} ${circumference}`}
                  strokeDashoffset={-accumulatedOffset}
                  style={{
                    transition: `stroke-dasharray 1s ease-out ${i * 0.15}s, stroke-width 0.2s ease`,
                    filter: hoveredIndex === i ? `drop-shadow(0 0 8px ${item.color}60)` : 'none',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={() => setHoveredIndex(i)}
                  onMouseLeave={() => setHoveredIndex(null)}
                />
              </g>
            );

            accumulatedOffset += segmentLength;
            return segment;
          })}
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {hoveredIndex !== null ? (
            <>
              <span className="font-display text-xl font-bold text-white">
                {data[hoveredIndex].value.toFixed(1)} kg
              </span>
              <span className="text-white/40 text-xs mt-0.5">{data[hoveredIndex].label}</span>
              <span className="text-white/45 text-[10px]">
                {total > 0 ? Math.round((data[hoveredIndex].value / total) * 100) : 0}%
              </span>
            </>
          ) : (
            <>
              <span className="font-display text-xl font-bold text-white">
                {innerValue || `${total.toFixed(0)}`}
              </span>
              <span className="text-white/40 text-xs mt-0.5">{innerLabel || 'Total kg CO₂'}</span>
            </>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1.5">
        {data.map((item, i) => (
          <div
            key={i}
            className={`flex items-center gap-1.5 cursor-pointer transition-opacity ${hoveredIndex !== null && hoveredIndex !== i ? 'opacity-40' : 'opacity-100'}`}
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
            <span className="text-xs text-white/50">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
});
