'use client';

import { useState, useMemo } from 'react';
import { Icon, resolveIconName } from '@/components/Icons';
import { useCarbon } from '@/context/CarbonContext';
import { StatCard } from '@/components/StatCard';
import { BarChart } from '@/components/BarChart';
import { DonutChart } from '@/components/DonutChart';
import { CATEGORY_CONFIG, formatEmissions, ACTIVITY_TEMPLATES, type Category } from '@/lib/carbonData';

/* ─── What-If scenario definitions ─── */
interface WhatIfScenario {
  id: string;
  title: string;
  description: string;
  icon: string;
  weeklySavingsKg: number;
  color: string;
}

const WHAT_IF_SCENARIOS: WhatIfScenario[] = [
  {
    id: 'beef-swap',
    title: 'Replace 2 beef meals with plant-based',
    description: 'Swapping beef for veggies saves ~13.2 kg CO₂ per week',
    icon: 'leaf',
    weeklySavingsKg: 13.2,
    color: '#22c55e',
  },
  {
    id: 'bike-commute',
    title: 'Bike instead of drive 3 days/week',
    description: 'A 10 km round-trip bike commute saves ~6.3 kg CO₂',
    icon: 'bike',
    weeklySavingsKg: 6.3,
    color: '#3b82f6',
  },
  {
    id: 'cold-laundry',
    title: 'Switch to cold water laundry',
    description: 'Cold washes save ~1.8 kg CO₂ per load × 2 loads',
    icon: 'snowflake',
    weeklySavingsKg: 3.6,
    color: '#06b6d4',
  },
  {
    id: 'fewer-orders',
    title: 'Reduce online orders by half',
    description: 'Cutting 2 deliveries/week saves packaging & shipping',
    icon: 'package',
    weeklySavingsKg: 3.5,
    color: '#a855f7',
  },
];

/* ─── Badge definitions ─── */
interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  check: (ctx: BadgeContext) => boolean;
}

interface BadgeContext {
  totalActivities: number;
  streak: number;
  hasLowCarbonDay: boolean;
  plantMealCount: number;
  monthEmissions: number;
  monthlyGoal: number;
}

const BADGES: Badge[] = [
  {
    id: 'first-log',
    name: 'First Log',
    icon: 'sprout',
    description: 'Logged your first activity',
    check: (ctx) => ctx.totalActivities > 0,
  },
  {
    id: 'week-warrior',
    name: 'Week Warrior',
    icon: 'flame',
    description: '7+ day logging streak',
    check: (ctx) => ctx.streak >= 7,
  },
  {
    id: 'low-carbon',
    name: 'Low Carbon Day',
    icon: 'leaf',
    description: 'Had a day under 5 kg CO₂',
    check: (ctx) => ctx.hasLowCarbonDay,
  },
  {
    id: 'plant-powered',
    name: 'Plant Powered',
    icon: 'leaf',
    description: 'Logged 5+ plant-based meals',
    check: (ctx) => ctx.plantMealCount >= 5,
  },
  {
    id: 'eco-streaker',
    name: 'Eco Streaker',
    icon: 'flame',
    description: '14+ day logging streak',
    check: (ctx) => ctx.streak >= 14,
  },
  {
    id: 'carbon-cutter',
    name: 'Carbon Cutter',
    icon: 'tag',
    description: 'Monthly emissions under goal',
    check: (ctx) => ctx.monthEmissions < ctx.monthlyGoal && ctx.totalActivities > 0,
  },
];

/* ─── Toggle Switch component ─── */
function ToggleSwitch({ enabled, onChange, label }: { enabled: boolean; onChange: () => void; label?: string }) {
  return (
    <button
      onClick={onChange}
      className={`
        relative inline-flex h-7 w-12 flex-shrink-0 cursor-pointer rounded-full
        border-2 border-transparent transition-colors duration-300 ease-in-out
        focus:outline-none focus-visible:ring-2 focus-visible:ring-aurora-green/50
        ${enabled ? 'bg-aurora-green/80' : 'bg-white/10'}
      `}
      role="switch"
      aria-checked={enabled}
      aria-label={label}
    >
      <span
        className={`
          pointer-events-none inline-block h-[22px] w-[22px] transform rounded-full
          bg-white shadow-lg ring-0 transition-transform duration-300 ease-in-out
          ${enabled ? 'translate-x-[22px]' : 'translate-x-0.5'}
        `}
        style={{ marginTop: '1px' }}
      />
    </button>
  );
}

/* ─── Main Page ─── */
export default function InsightsPage() {
  const {
    activities,
    profile,
    getMonthEmissions,
    getWeekEmissions,
    getStreak,
    getMonthlyData,
    getEmissionsByCategory,
  } = useCarbon();

  const [enabledScenarios, setEnabledScenarios] = useState<Record<string, boolean>>({});

  const toggleScenario = (id: string) => {
    setEnabledScenarios((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  /* ─── Computed data ─── */
  const monthEmissions = getMonthEmissions();
  const weekEmissions = getWeekEmissions();
  const streak = getStreak();
  const monthlyData = getMonthlyData();
  const categoryEmissions = getEmissionsByCategory(30);

  const totalCategoryEmissions = Object.values(categoryEmissions).reduce((s, v) => s + v, 0);

  const categoryBreakdown = useMemo(() => {
    const categories = (Object.entries(categoryEmissions) as [Category, number][])
      .map(([cat, value]) => ({
        category: cat,
        value: Math.round(value * 10) / 10,
        config: CATEGORY_CONFIG[cat],
        percentage: totalCategoryEmissions > 0 ? Math.round((value / totalCategoryEmissions) * 100) : 0,
      }))
      .sort((a, b) => b.value - a.value);
    return categories;
  }, [categoryEmissions, totalCategoryEmissions]);

  const donutData = categoryBreakdown.map((c) => ({
    label: c.config.label,
    value: c.value,
    color: c.config.color,
  }));

  const monthlyBarData = monthlyData.map((m) => ({
    label: m.month,
    value: m.emissions,
    color: '#00ff87',
  }));

  /* ─── What-If totals ─── */
  const totalWeeklySavings = WHAT_IF_SCENARIOS.reduce(
    (sum, s) => sum + (enabledScenarios[s.id] ? s.weeklySavingsKg : 0),
    0
  );
  const totalMonthlySavings = Math.round(totalWeeklySavings * 4.33 * 10) / 10;

  /* ─── Badge context ─── */
  const badgeContext = useMemo<BadgeContext>(() => {
    // Check for any day under 5kg
    const dayMap: Record<string, number> = {};
    activities.forEach((a) => {
      dayMap[a.date] = (dayMap[a.date] || 0) + a.emissions;
    });
    const hasLowCarbonDay = Object.values(dayMap).some((v) => v > 0 && v < 5);

    // Count plant-based meals
    const plantMealCount = activities.filter((a) => a.templateId === 'vegan-meal').reduce((s, a) => s + a.quantity, 0);

    return {
      totalActivities: activities.length,
      streak,
      hasLowCarbonDay,
      plantMealCount,
      monthEmissions,
      monthlyGoal: profile.monthlyGoalKg,
    };
  }, [activities, streak, monthEmissions, profile.monthlyGoalKg]);

  const maxCategoryValue = Math.max(...categoryBreakdown.map((c) => c.value), 1);

  return (
    <div className="page-enter min-h-screen pb-24">
      {/* ─── Header ─── */}
      <section className="mb-10" style={{ animationDelay: '0ms' }}>
        <h1 className="font-display text-4xl md:text-5xl font-extrabold gradient-text mb-2">
          Insights &amp; Analytics
        </h1>
        <p className="text-white/40 text-base md:text-lg max-w-xl">
          Dive deep into your carbon footprint data. Discover patterns, explore what-if scenarios, and earn badges
          for your eco-efforts.
        </p>
      </section>

      {/* ─── Stat Overview Row ─── */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard
          title="Monthly Total"
          value={formatEmissions(monthEmissions)}
          subtitle="CO₂e"
          icon="bar-chart"
          color="aurora-green"
          delay={100}
        />
        <StatCard
          title="Weekly Average"
          value={formatEmissions(weekEmissions / 7 * 7)}
          subtitle="this week"
          icon="tree"
          color="aurora-teal"
          delay={200}
        />
        <StatCard
          title="Active Streak"
          value={`${streak} days`}
          icon="flame"
          color="amber"
          delay={300}
        />
      </section>

      {/* ─── Monthly Trend Chart ─── */}
      <section className="glass-card p-6 md:p-8 mb-8 animate-fade-in" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display text-xl font-bold text-white mb-1">Monthly Trend</h2>
            <p className="text-white/50 text-sm">Your emissions over the last 6 months</p>
          </div>
          <Icon name="bar-chart" className="w-7 h-7" />
        </div>
        <BarChart data={monthlyBarData} height={220} unit="kg CO₂" />
      </section>

      {/* ─── Category Deep Dive ─── */}
      <section className="glass-card p-6 md:p-8 mb-8 animate-fade-in" style={{ animationDelay: '350ms', animationFillMode: 'both' }}>
        <div className="mb-6">
          <h2 className="font-display text-xl font-bold text-white mb-1">Category Deep Dive</h2>
          <p className="text-white/50 text-sm">Where your emissions come from (last 30 days)</p>
        </div>

        <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8">
          {/* Donut chart */}
          <div className="flex-shrink-0">
            <DonutChart
              data={donutData}
              size={220}
              innerLabel="Total CO₂e"
              innerValue={formatEmissions(totalCategoryEmissions)}
            />
          </div>

          {/* Ranked category list */}
          <div className="flex-1 w-full space-y-3">
            {categoryBreakdown.map((cat, i) => (
              <div
                key={cat.category}
                className="flex items-center gap-3 group animate-slide-up"
                style={{ animationDelay: `${400 + i * 80}ms`, animationFillMode: 'both' }}
              >
                {/* Icon */}
                <Icon name={resolveIconName(cat.config.icon)} className="w-6 h-6 flex-shrink-0" />

                {/* Name + bar */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-white/80">{cat.config.label}</span>
                      {i === 0 && cat.value > 0 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-semibold uppercase tracking-wide">
                          Biggest Impact
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-sm font-semibold text-white/60">{formatEmissions(cat.value)}</span>
                      <span className="text-xs text-white/50">{cat.percentage}%</span>
                    </div>
                  </div>

                  {/* Horizontal bar */}
                  <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700 ease-out"
                      style={{
                        width: `${maxCategoryValue > 0 ? (cat.value / maxCategoryValue) * 100 : 0}%`,
                        backgroundColor: cat.config.color,
                        opacity: 0.7,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── What-If Simulator ─── */}
      <section className="glass-card p-6 md:p-8 mb-8 animate-fade-in" style={{ animationDelay: '500ms', animationFillMode: 'both' }}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display text-xl font-bold text-white mb-1">What If You Changed?</h2>
            <p className="text-white/50 text-sm">Toggle scenarios to see potential savings</p>
          </div>
          <Icon name="lightbulb" className="w-7 h-7 animate-float" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {WHAT_IF_SCENARIOS.map((scenario, i) => {
            const isEnabled = !!enabledScenarios[scenario.id];
            return (
              <div
                key={scenario.id}
                className={`
                  relative rounded-2xl border p-4 transition-all duration-300
                  ${isEnabled
                    ? 'bg-white/[0.06] border-aurora-green/30 shadow-[0_0_20px_rgba(0,255,135,0.06)]'
                    : 'bg-white/[0.02] border-white/10 hover:border-white/[0.12]'
                  }
                `}
                style={{ animationDelay: `${550 + i * 80}ms` }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <Icon name={resolveIconName(scenario.icon)} className="w-7 h-7 flex-shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-white/90 mb-1 leading-tight">{scenario.title}</h3>
                      <p className="text-xs text-white/50 leading-relaxed">{scenario.description}</p>
                    </div>
                  </div>
                  <ToggleSwitch enabled={isEnabled} onChange={() => toggleScenario(scenario.id)} label={`Toggle scenario: ${scenario.title}`} />
                </div>

                {/* Savings indicator */}
                <div
                  className={`
                    mt-3 flex items-center gap-2 overflow-hidden transition-all duration-500
                    ${isEnabled ? 'max-h-12 opacity-100' : 'max-h-0 opacity-0'}
                  `}
                >
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-aurora-green/20 to-transparent" />
                  <span className="text-aurora-green text-sm font-display font-bold whitespace-nowrap">
                    −{scenario.weeklySavingsKg} kg/week
                  </span>
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-aurora-green/20 to-transparent" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Total potential savings */}
        <div
          className={`
            relative rounded-2xl p-5 text-center overflow-hidden transition-all duration-500
            ${totalWeeklySavings > 0
              ? 'bg-gradient-to-r from-aurora-green/10 via-aurora-teal/10 to-aurora-blue/10 border border-aurora-green/20'
              : 'bg-white/[0.02] border border-white/10'
            }
          `}
        >
          {totalWeeklySavings > 0 && (
            <div className="absolute inset-0 bg-gradient-to-r from-aurora-green/5 via-transparent to-aurora-blue/5 animate-pulse-soft" />
          )}
          <div className="relative z-10">
            <p className="text-white/40 text-xs uppercase tracking-wider mb-2 font-medium">
              Potential Monthly Savings
            </p>
            <p className={`font-display text-4xl font-extrabold transition-all duration-500 ${totalMonthlySavings > 0 ? 'gradient-text' : 'text-white/40'}`}>
              {totalMonthlySavings > 0 ? `−${formatEmissions(totalMonthlySavings)}` : '0 kg'}
            </p>
            {totalMonthlySavings > 0 && (
              <p className="text-white/50 text-sm mt-2">
                That&apos;s {Math.round((totalMonthlySavings / Math.max(monthEmissions, 1)) * 100)}% of your current monthly footprint!
              </p>
            )}
            {totalMonthlySavings === 0 && (
              <p className="text-white/40 text-sm mt-2">Toggle a scenario above to see savings</p>
            )}
          </div>
        </div>
      </section>

      {/* ─── Achievement Badges ─── */}
      <section className="glass-card p-6 md:p-8 animate-fade-in" style={{ animationDelay: '650ms', animationFillMode: 'both' }}>
        <div className="mb-6">
          <h2 className="font-display text-xl font-bold text-white mb-1">Achievement Badges</h2>
          <p className="text-white/50 text-sm">
            Earn badges by tracking and improving your carbon footprint
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {BADGES.map((badge, i) => {
            const isEarned = badge.check(badgeContext);
            return (
              <div
                key={badge.id}
                className={`
                  relative flex flex-col items-center text-center rounded-2xl p-4 transition-all duration-300 group
                  ${isEarned
                    ? 'bg-white/[0.06] border border-aurora-green/20 hover:border-aurora-green/40 hover:bg-white/[0.08]'
                    : 'bg-white/[0.02] border border-white/10'
                  }
                `}
                style={{ animationDelay: `${700 + i * 60}ms` }}
              >
                {/* Badge icon */}
                <div
                  className={`
                    text-3xl mb-2 transition-all duration-300
                    ${isEarned ? 'grayscale-0 opacity-100 group-hover:scale-110' : 'grayscale opacity-30'}
                  `}
                >
                  <Icon name={isEarned ? resolveIconName(badge.icon) : 'globe'} className="w-8 h-8" />
                </div>

                {/* Badge name */}
                <h3
                  className={`
                    text-xs font-semibold mb-1 transition-colors
                    ${isEarned ? 'text-white/80' : 'text-white/40'}
                  `}
                >
                  {badge.name}
                </h3>

                {/* Badge description */}
                <p
                  className={`
                    text-[10px] leading-tight
                    ${isEarned ? 'text-white/40' : 'text-white/40'}
                  `}
                >
                  {badge.description}
                </p>

                {/* Earned glow */}
                {isEarned && (
                  <div className="absolute inset-0 rounded-2xl bg-aurora-green/5 animate-pulse-soft pointer-events-none" />
                )}
              </div>
            );
          })}
        </div>

        {/* Progress summary */}
        <div className="mt-6 flex items-center justify-center gap-2 text-sm">
          <span className="text-white/50">
            {BADGES.filter((b) => b.check(badgeContext)).length} / {BADGES.length}
          </span>
          <span className="text-white/40">badges earned</span>
          <div className="ml-3 h-2 w-32 rounded-full bg-white/[0.06] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-aurora-green to-aurora-teal transition-all duration-700"
              style={{
                width: `${(BADGES.filter((b) => b.check(badgeContext)).length / BADGES.length) * 100}%`,
              }}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
