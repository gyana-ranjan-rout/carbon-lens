'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Icon, resolveIconName } from '@/components/Icons';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: string;
  trend?: { value: number; label: string };
  color?: string;
  delay?: number;
}

export const StatCard = React.memo(function StatCard({ title, value, subtitle, icon, trend, color = 'aurora-green', delay = 0 }: StatCardProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [displayValue, setDisplayValue] = useState<string | number>(typeof value === 'number' ? 0 : value);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  // Animate number counting
  useEffect(() => {
    if (!isVisible || typeof value !== 'number') {
      if (typeof value === 'string') setDisplayValue(value);
      return;
    }

    const duration = 1000;
    const steps = 40;
    const stepDuration = duration / steps;
    const increment = value / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current = Math.min(value, increment * step);
      if (value >= 100) {
        setDisplayValue(Math.round(current));
      } else {
        setDisplayValue(Math.round(current * 10) / 10);
      }
      if (step >= steps) {
        clearInterval(timer);
        setDisplayValue(value >= 100 ? Math.round(value) : Math.round(value * 10) / 10);
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [isVisible, value]);

  const colorMap: Record<string, string> = {
    'aurora-green': 'from-emerald-400 to-green-300',
    'aurora-teal': 'from-teal-400 to-cyan-300',
    'aurora-blue': 'from-blue-400 to-indigo-300',
    'aurora-purple': 'from-purple-400 to-pink-300',
    'amber': 'from-amber-400 to-yellow-300',
    'red': 'from-red-400 to-orange-300',
  };

  const gradientClass = colorMap[color] || colorMap['aurora-green'];

  return (
    <div
      ref={cardRef}
      className={`
        glass-card p-5 transition-all duration-500
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
      `}
    >
      <div className="flex items-start justify-between mb-3">
        <p className="text-white/40 text-xs font-medium uppercase tracking-wider">{title}</p>
        {icon && <Icon name={resolveIconName(icon)} className="w-5 h-5" />}
      </div>

      <div className="flex items-end gap-2 mb-1">
        <span className={`stat-number text-3xl font-bold bg-gradient-to-r ${gradientClass} bg-clip-text text-transparent`}>
          {displayValue}
        </span>
        {subtitle && <span className="text-white/50 text-sm mb-0.5">{subtitle}</span>}
      </div>

      {trend && (
        <div className={`flex items-center gap-1 mt-2 text-xs ${trend.value <= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
          <svg className={`w-3 h-3 ${trend.value <= 0 ? '' : 'rotate-180'}`} fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M5.293 7.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L6.707 7.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
          <span>{Math.abs(trend.value)}% {trend.label}</span>
        </div>
      )}
    </div>
  );
});
