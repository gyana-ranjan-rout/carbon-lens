'use client';

import { useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { GLOBAL_AVERAGES, TIPS, CATEGORY_CONFIG, type Category } from '@/lib/carbonData';
import { DonutChart } from '@/components/DonutChart';
import { BarChart } from '@/components/BarChart';
import { Icon, resolveIconName } from '@/components/Icons';
import { SliderInput, ToggleButton, SelectInput } from '@/components/FormInputs';
import { StepIndicator, STEPS } from '@/components/StepIndicator';

/* ─── Form State Types ─── */
interface TransportData {
  kmPerWeek: number;
  shortFlights: number;
  longFlights: number;
  usesPublicTransit: boolean;
}

interface EnergyData {
  electricityKwh: number;
  heatingType: 'gas' | 'electric' | 'none';
  acHoursPerDay: number;
}

interface FoodData {
  beefMeals: number;
  chickenMeals: number;
  plantMeals: number;
  dairyServings: number;
}

interface LifestyleData {
  onlineOrders: number;
  clothingItems: number;
  wasteBags: number;
  recycles: boolean;
  composts: boolean;
}

/* ─── Emission Calculation ─── */
function calculateCategoryEmissions(
  transport: TransportData,
  energy: EnergyData,
  food: FoodData,
  lifestyle: LifestyleData,
) {
  // Transport — annual kg CO₂e
  const carKg = transport.kmPerWeek * 52 * 0.21; // 0.21 kg/km gasoline
  const shortFlightKg = transport.shortFlights * 250 * 3; // ~3 hrs avg short flight
  const longFlightKg = transport.longFlights * 195 * 8; // ~8 hrs avg long flight
  const transitSavings = transport.usesPublicTransit ? -carKg * 0.15 : 0; // 15% offset
  const transportTotal = Math.max(0, carKg + shortFlightKg + longFlightKg + transitSavings);

  // Energy — annual kg CO₂e
  const electricityKg = energy.electricityKwh * 12 * 0.42; // 0.42 kg/kWh
  const heatingKg =
    energy.heatingType === 'gas'
      ? 2.0 * 6 * 180 // 6 hrs/day, ~180 heating days
      : energy.heatingType === 'electric'
        ? 1.0 * 6 * 180
        : 0;
  const acKg = energy.acHoursPerDay * 1.5 * 120; // ~120 summer days
  const energyTotal = electricityKg + heatingKg + acKg;

  // Food — annual kg CO₂e
  const beefKg = food.beefMeals * 52 * 7.0;
  const chickenKg = food.chickenMeals * 52 * 1.8;
  const plantKg = food.plantMeals * 52 * 0.4;
  const dairyKg = food.dairyServings * 365 * 1.3;
  const foodTotal = beefKg + chickenKg + plantKg + dairyKg;

  // Lifestyle (shopping + waste) — annual kg CO₂e
  const ordersKg = lifestyle.onlineOrders * 12 * 3.5;
  const clothingKg = lifestyle.clothingItems * 12 * 10;
  const wasteKg = lifestyle.wasteBags * 52 * 4.5;
  const recyclingSavings = lifestyle.recycles ? -wasteKg * 0.3 : 0;
  const compostSavings = lifestyle.composts ? -150 : 0;
  const lifestyleTotal = Math.max(0, ordersKg + clothingKg + wasteKg + recyclingSavings + compostSavings);

  return {
    transport: Math.round(transportTotal),
    energy: Math.round(energyTotal),
    food: Math.round(foodTotal),
    lifestyle: Math.round(lifestyleTotal),
  };
}

/* ─── Animated Counter ─── */
function AnimatedCounter({ value, duration = 2000 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);

  useState(() => {
    const startTime = Date.now();
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setDisplay(eased * value);
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  });

  return <span className="tabular-nums">{display.toFixed(1)}</span>;
}

/* ═══════════════════════════════════════════
   Main Calculator Page
   ═══════════════════════════════════════════ */
export default function CalculatorPage() {
  const [step, setStep] = useState(0);
  const [showResults, setShowResults] = useState(false);

  // Form data
  const [transport, setTransport] = useState<TransportData>({
    kmPerWeek: 100,
    shortFlights: 2,
    longFlights: 1,
    usesPublicTransit: false,
  });

  const [energy, setEnergy] = useState<EnergyData>({
    electricityKwh: 300,
    heatingType: 'gas',
    acHoursPerDay: 4,
  });

  const [food, setFood] = useState<FoodData>({
    beefMeals: 3,
    chickenMeals: 4,
    plantMeals: 5,
    dairyServings: 2,
  });

  const [lifestyle, setLifestyle] = useState<LifestyleData>({
    onlineOrders: 8,
    clothingItems: 3,
    wasteBags: 3,
    recycles: true,
    composts: false,
  });

  // Calculate results
  const emissions = useMemo(
    () => calculateCategoryEmissions(transport, energy, food, lifestyle),
    [transport, energy, food, lifestyle],
  );

  const totalKg = emissions.transport + emissions.energy + emissions.food + emissions.lifestyle;
  const totalTonnes = totalKg / 1000;

  // Navigation
  const handleNext = useCallback(() => {
    if (step < 3) {
      setStep((s) => s + 1);
    } else {
      setShowResults(true);
    }
  }, [step]);

  const handleBack = useCallback(() => {
    if (showResults) {
      setShowResults(false);
    } else if (step > 0) {
      setStep((s) => s - 1);
    }
  }, [step, showResults]);

  // Get top tips based on highest emission category
  const topTips = useMemo(() => {
    const categoryMap: Record<string, Category> = {
      transport: 'transport',
      energy: 'energy',
      food: 'food',
      lifestyle: 'shopping',
    };

    const sorted = Object.entries(emissions)
      .sort(([, a], [, b]) => b - a)
      .map(([key]) => categoryMap[key]);

    const tips: typeof TIPS = [];
    for (const cat of sorted) {
      const categoryTips = TIPS.filter((t) => t.category === cat || (cat === 'shopping' && t.category === 'waste'));
      for (const tip of categoryTips) {
        if (!tips.find((t) => t.id === tip.id)) {
          tips.push(tip);
          if (tips.length >= 3) break;
        }
      }
      if (tips.length >= 3) break;
    }
    return tips;
  }, [emissions]);

  // Donut chart data
  const donutData = useMemo(
    () => [
      { label: 'Transport', value: emissions.transport / 1000, color: CATEGORY_CONFIG.transport.color },
      { label: 'Energy', value: emissions.energy / 1000, color: CATEGORY_CONFIG.energy.color },
      { label: 'Food', value: emissions.food / 1000, color: CATEGORY_CONFIG.food.color },
      { label: 'Lifestyle', value: emissions.lifestyle / 1000, color: CATEGORY_CONFIG.shopping.color },
    ],
    [emissions],
  );

  // Comparison bar data
  const comparisonData = useMemo(
    () => [
      { label: 'You', value: totalTonnes, color: '#00ff87' },
      { label: 'World', value: GLOBAL_AVERAGES.world, color: '#60a5fa' },
      { label: 'India', value: GLOBAL_AVERAGES.india, color: '#f59e0b' },
      { label: 'UK', value: GLOBAL_AVERAGES.uk, color: '#a78bfa' },
      { label: 'EU', value: GLOBAL_AVERAGES.eu, color: '#00d4aa' },
      { label: 'China', value: GLOBAL_AVERAGES.china, color: '#ef4444' },
      { label: 'US', value: GLOBAL_AVERAGES.us, color: '#f97316' },
    ],
    [totalTonnes],
  );

  /* ─── Results Screen ─── */
  if (showResults) {
    const rating =
      totalTonnes <= GLOBAL_AVERAGES.world
        ? { label: 'Below World Average', icon: 'leaf', color: 'text-emerald-400' }
        : totalTonnes <= GLOBAL_AVERAGES.eu
          ? { label: 'Moderate', icon: 'globe', color: 'text-amber-400' }
          : { label: 'Above Average', icon: 'flame', color: 'text-red-400' };

    return (
      <div className="page-enter space-y-8 pb-12">
        {/* Header */}
        <div className="text-center space-y-3 animate-fade-in">
          <Icon name={rating.icon} className="w-12 h-12 mx-auto" />
          <h1 className="font-display text-3xl sm:text-4xl font-bold gradient-text">
            Your Carbon Footprint
          </h1>
          <p className="text-white/40 text-sm max-w-md mx-auto">
            Estimated annual emissions based on your lifestyle choices
          </p>
        </div>

        {/* Total */}
        <div
          className="glass-card-static p-8 text-center glow-green animate-scale-in"
          style={{ animationDelay: '200ms', animationFillMode: 'both' }}
        >
          <div className="font-display text-6xl sm:text-7xl font-bold gradient-text mb-2">
            <AnimatedCounter value={totalTonnes} />
          </div>
          <p className="text-white/50 text-lg">tonnes CO₂e / year</p>
          <p className={`mt-2 text-sm font-medium ${rating.color}`}>{rating.label}</p>
        </div>

        {/* Charts Row */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Comparison */}
          <div
            className="glass-card-static p-6 animate-slide-up"
            style={{ animationDelay: '400ms', animationFillMode: 'both' }}
          >
            <h3 className="font-display text-lg font-semibold text-white/80 mb-4">
              <Icon name="globe" className="w-5 h-5 inline-block mr-1" /> Global Comparison
            </h3>
            <BarChart data={comparisonData} unit="t" height={220} />
          </div>

          {/* Category Breakdown */}
          <div
            className="glass-card-static p-6 flex flex-col items-center animate-slide-up"
            style={{ animationDelay: '500ms', animationFillMode: 'both' }}
          >
            <h3 className="font-display text-lg font-semibold text-white/80 mb-4 self-start">
              <Icon name="bar-chart" className="w-5 h-5 inline-block mr-1" /> Category Breakdown
            </h3>
            <DonutChart
              data={donutData}
              size={200}
              innerLabel="tonnes CO₂e"
              innerValue={totalTonnes.toFixed(1)}
            />
          </div>
        </div>

        {/* Category Detail Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { key: 'transport', label: 'Transport', value: emissions.transport, config: CATEGORY_CONFIG.transport },
            { key: 'energy', label: 'Energy', value: emissions.energy, config: CATEGORY_CONFIG.energy },
            { key: 'food', label: 'Food', value: emissions.food, config: CATEGORY_CONFIG.food },
            { key: 'lifestyle', label: 'Lifestyle', value: emissions.lifestyle, config: CATEGORY_CONFIG.shopping },
          ].map((cat, i) => (
            <div
              key={cat.key}
              className="glass-card-static p-4 text-center animate-slide-up"
              style={{ animationDelay: `${600 + i * 100}ms`, animationFillMode: 'both' }}
            >
              <Icon name={resolveIconName(cat.config.icon)} className="w-7 h-7" />
              <p className="font-display text-xl font-bold text-white/90 mt-1">
                {(cat.value / 1000).toFixed(1)}t
              </p>
              <p className="text-[11px] text-white/40 mt-0.5">{cat.label}</p>
              <p className="text-[10px] text-white/45">
                {totalKg > 0 ? Math.round((cat.value / totalKg) * 100) : 0}% of total
              </p>
            </div>
          ))}
        </div>

        {/* Personalized Tips */}
        <div
          className="glass-card-static p-6 animate-slide-up"
          style={{ animationDelay: '900ms', animationFillMode: 'both' }}
        >
          <h3 className="font-display text-lg font-semibold text-white/80 mb-4">
            <Icon name="lightbulb" className="w-5 h-5 inline-block mr-1" /> Personalized Tips
          </h3>
          <div className="space-y-3">
            {topTips.map((tip, i) => (
              <div
                key={tip.id}
                className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/10"
              >
                <span className="mt-0.5">
                  <Icon name={tip.impact === 'high' ? 'flame' : tip.impact === 'medium' ? 'star' : 'heart'} className="w-5 h-5" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white/80">{tip.title}</p>
                  <p className="text-xs text-white/40 mt-0.5 leading-relaxed">{tip.description}</p>
                  <span
                    className={`inline-block mt-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      tip.impact === 'high'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : tip.impact === 'medium'
                          ? 'bg-amber-500/15 text-amber-400'
                          : 'bg-blue-500/15 text-blue-400'
                    }`}
                  >
                    Save ~{tip.savingsKg} kg CO₂e/year
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div
          className="flex flex-col sm:flex-row gap-3 justify-center animate-slide-up"
          style={{ animationDelay: '1100ms', animationFillMode: 'both' }}
        >
          <button
            onClick={handleBack}
            aria-label="Adjust answers"
            className="px-6 py-3 rounded-2xl border border-white/10 text-white/60 hover:text-white/80 hover:border-white/20 transition-all duration-300 text-sm font-medium"
          >
            ← Adjust Answers
          </button>
          <Link
            href="/log"
            aria-label="Start tracking your carbon footprint"
            className="px-8 py-3 rounded-2xl font-semibold text-sm text-center text-forest-950 transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(0,255,135,0.3)]"
            style={{
              background: 'linear-gradient(135deg, #00ff87, #00d4aa)',
            }}
          >
            <Icon name="sprout" className="w-4 h-4 inline-block mr-1" /> Start Tracking →
          </Link>
          <button
            onClick={() => {
              setStep(0);
              setShowResults(false);
            }}
            aria-label="Recalculate carbon footprint"
            className="px-6 py-3 rounded-2xl border border-white/10 text-white/60 hover:text-white/80 hover:border-white/20 transition-all duration-300 text-sm font-medium"
          >
            ↻ Recalculate
          </button>
        </div>
      </div>
    );
  }

  /* ─── Form Steps ─── */
  return (
    <div className="page-enter max-w-2xl mx-auto pb-12">
      {/* Header */}
      <div className="text-center mb-8 animate-fade-in">
        <h1 className="font-display text-3xl sm:text-4xl font-bold gradient-text mb-2">
          Carbon Calculator
        </h1>
        <p className="text-white/40 text-sm max-w-md mx-auto">
          Estimate your annual carbon footprint in 4 simple steps.
          Adjust the sliders to match your lifestyle.
        </p>
      </div>

      {/* Progress */}
      <StepIndicator current={step} total={4} />

      {/* Step Card */}
      <div className="glass-card-static p-6 sm:p-8 space-y-6" key={step}>
        {/* Step Title */}
        <div className="flex items-center gap-3 mb-2 animate-fade-in">
          <Icon name={STEPS[step].icon} className="w-7 h-7" />
          <h2 className="font-display text-xl font-semibold text-white/90">
            {STEPS[step].label}
          </h2>
        </div>

        {/* ─── Step 1: Transport ─── */}
        {step === 0 && (
          <div className="space-y-6">
            <SliderInput
              icon={<Icon name="car" className="w-5 h-5" />}
              label="Kilometers driven per week"
              value={transport.kmPerWeek}
              min={0}
              max={500}
              step={5}
              unit="km"
              onChange={(v) => setTransport((p) => ({ ...p, kmPerWeek: v }))}
              delay={100}
            />
            <SliderInput
              icon={<Icon name="plane" className="w-5 h-5" />}
              label="Short flights per year"
              value={transport.shortFlights}
              min={0}
              max={20}
              unit="flights"
              onChange={(v) => setTransport((p) => ({ ...p, shortFlights: v }))}
              delay={200}
            />
            <SliderInput
              icon={<Icon name="plane" className="w-5 h-5" />}
              label="Long flights per year"
              value={transport.longFlights}
              min={0}
              max={10}
              unit="flights"
              onChange={(v) => setTransport((p) => ({ ...p, longFlights: v }))}
              delay={300}
            />
            <ToggleButton
              icon={<Icon name="train" className="w-5 h-5" />}
              label="Do you use public transit?"
              value={transport.usesPublicTransit}
              onChange={(v) => setTransport((p) => ({ ...p, usesPublicTransit: v }))}
              delay={400}
            />
          </div>
        )}

        {/* ─── Step 2: Home Energy ─── */}
        {step === 1 && (
          <div className="space-y-6">
            <SliderInput
              icon={<Icon name="lightbulb" className="w-5 h-5" />}
              label="Monthly electricity usage"
              value={energy.electricityKwh}
              min={100}
              max={1000}
              step={10}
              unit="kWh"
              onChange={(v) => setEnergy((p) => ({ ...p, electricityKwh: v }))}
              delay={100}
            />
            <SelectInput
              icon={<Icon name="flame" className="w-5 h-5" />}
              label="Heating type"
              value={energy.heatingType}
              options={[
                { value: 'gas', label: 'Gas' },
                { value: 'electric', label: 'Electric' },
                { value: 'none', label: 'None' },
              ]}
              onChange={(v) => setEnergy((p) => ({ ...p, heatingType: v as EnergyData['heatingType'] }))}
              delay={200}
            />
            <SliderInput
              icon={<Icon name="snowflake" className="w-5 h-5" />}
              label="AC hours per day (summer)"
              value={energy.acHoursPerDay}
              min={0}
              max={24}
              unit="hrs"
              onChange={(v) => setEnergy((p) => ({ ...p, acHoursPerDay: v }))}
              delay={300}
            />
          </div>
        )}

        {/* ─── Step 3: Food ─── */}
        {step === 2 && (
          <div className="space-y-6">
            <SliderInput
              icon={<Icon name="meat" className="w-5 h-5" />}
              label="Beef meals per week"
              value={food.beefMeals}
              min={0}
              max={14}
              unit="meals"
              onChange={(v) => setFood((p) => ({ ...p, beefMeals: v }))}
              delay={100}
            />
            <SliderInput
              icon={<Icon name="drumstick" className="w-5 h-5" />}
              label="Chicken meals per week"
              value={food.chickenMeals}
              min={0}
              max={14}
              unit="meals"
              onChange={(v) => setFood((p) => ({ ...p, chickenMeals: v }))}
              delay={200}
            />
            <SliderInput
              icon={<Icon name="leaf" className="w-5 h-5" />}
              label="Plant-based meals per week"
              value={food.plantMeals}
              min={0}
              max={14}
              unit="meals"
              onChange={(v) => setFood((p) => ({ ...p, plantMeals: v }))}
              delay={300}
            />
            <SliderInput
              icon={<Icon name="cheese" className="w-5 h-5" />}
              label="Dairy servings per day"
              value={food.dairyServings}
              min={0}
              max={5}
              unit="servings"
              onChange={(v) => setFood((p) => ({ ...p, dairyServings: v }))}
              delay={400}
            />
          </div>
        )}

        {/* ─── Step 4: Lifestyle ─── */}
        {step === 3 && (
          <div className="space-y-6">
            <SliderInput
              icon={<Icon name="package" className="w-5 h-5" />}
              label="Online orders per month"
              value={lifestyle.onlineOrders}
              min={0}
              max={30}
              unit="orders"
              onChange={(v) => setLifestyle((p) => ({ ...p, onlineOrders: v }))}
              delay={100}
            />
            <SliderInput
              icon={<Icon name="tag" className="w-5 h-5" />}
              label="New clothing items per month"
              value={lifestyle.clothingItems}
              min={0}
              max={10}
              unit="items"
              onChange={(v) => setLifestyle((p) => ({ ...p, clothingItems: v }))}
              delay={200}
            />
            <SliderInput
              icon={<Icon name="trash" className="w-5 h-5" />}
              label="Waste bags per week"
              value={lifestyle.wasteBags}
              min={1}
              max={10}
              unit="bags"
              onChange={(v) => setLifestyle((p) => ({ ...p, wasteBags: v }))}
              delay={300}
            />
            <ToggleButton
              icon={<Icon name="recycle" className="w-5 h-5" />}
              label="Do you recycle?"
              value={lifestyle.recycles}
              onChange={(v) => setLifestyle((p) => ({ ...p, recycles: v }))}
              delay={400}
            />
            <ToggleButton
              icon={<Icon name="sprout" className="w-5 h-5" />}
              label="Do you compost?"
              value={lifestyle.composts}
              onChange={(v) => setLifestyle((p) => ({ ...p, composts: v }))}
              delay={500}
            />
          </div>
        )}
      </div>

      {/* Running Estimate */}
      <div className="mt-4 text-center animate-fade-in">
        <p className="text-xs text-white/45">
          Running estimate:{' '}
          <span className="text-aurora-green font-display font-semibold">
            {totalTonnes.toFixed(1)}t CO₂e/year
          </span>
        </p>
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-6 gap-4">
        <button
          onClick={handleBack}
          disabled={step === 0}
          aria-label="Go to previous step"
          className={`px-6 py-3 rounded-2xl border text-sm font-medium transition-all duration-300 ${
            step === 0
              ? 'border-white/10 text-white/40 cursor-not-allowed'
              : 'border-white/10 text-white/60 hover:text-white/80 hover:border-white/20'
          }`}
        >
          ← Back
        </button>

        <button
          onClick={handleNext}
          aria-label={step === 3 ? 'Calculate your carbon footprint' : `Go to next step: ${STEPS[step + 1]?.label ?? ''}`}
          className="px-8 py-3 rounded-2xl font-semibold text-sm text-forest-950 transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(0,255,135,0.3)]"
          style={{
            background: 'linear-gradient(135deg, #00ff87, #00d4aa)',
          }}
        >
          {step === 3 ? 'Calculate →' : 'Next →'}
        </button>
      </div>
    </div>
  );
}
