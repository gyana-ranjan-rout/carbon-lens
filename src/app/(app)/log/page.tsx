'use client';

import { Icon, resolveIconName } from '@/components/Icons';

import { useState, useMemo } from 'react';
import { useCarbon } from '@/context/CarbonContext';
import {
  ACTIVITY_TEMPLATES,
  CATEGORY_CONFIG,
  type Category,
  getTemplate,
  formatEmissions,
  getEquivalent,
} from '@/lib/carbonData';

type DateFilter = 'today' | 'week' | 'month';

export default function LogPage() {
  const { activities, addActivity, removeActivity, getTodayEmissions } = useCarbon();

  // Form state
  const [selectedCategory, setSelectedCategory] = useState<Category>('transport');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [note, setNote] = useState('');
  const [logDate, setLogDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [showSuccess, setShowSuccess] = useState(false);

  // Filter state
  const [filterCategory, setFilterCategory] = useState<Category | 'all'>('all');
  const [dateFilter, setDateFilter] = useState<DateFilter>('month');

  const filteredTemplates = ACTIVITY_TEMPLATES.filter(t => t.category === selectedCategory);

  const todayEmissions = getTodayEmissions();
  const equivalent = getEquivalent(todayEmissions);

  // Filter and group activities
  const filteredActivities = useMemo(() => {
    const now = new Date();
    now.setHours(23, 59, 59, 999);
    let cutoff: Date;

    switch (dateFilter) {
      case 'today':
        cutoff = new Date();
        cutoff.setHours(0, 0, 0, 0);
        break;
      case 'week':
        cutoff = new Date(now);
        cutoff.setDate(cutoff.getDate() - 7);
        break;
      case 'month':
      default:
        cutoff = new Date(now);
        cutoff.setDate(cutoff.getDate() - 30);
        break;
    }

    return activities
      .filter(a => {
        const actDate = new Date(a.date);
        if (actDate < cutoff) return false;
        if (filterCategory !== 'all') {
          const template = getTemplate(a.templateId);
          if (template?.category !== filterCategory) return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  }, [activities, filterCategory, dateFilter]);

  // Group by date
  const groupedActivities = useMemo(() => {
    const groups: Record<string, typeof filteredActivities> = {};
    filteredActivities.forEach(a => {
      if (!groups[a.date]) groups[a.date] = [];
      groups[a.date].push(a);
    });
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
  }, [filteredActivities]);

  const handleSubmit = () => {
    if (!selectedTemplateId || !quantity) return;
    addActivity(selectedTemplateId, parseFloat(quantity), logDate, note || undefined);
    setQuantity('');
    setNote('');
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  const formatDate = (dateStr: string) => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    if (dateStr === today) return 'Today';
    if (dateStr === yesterday) return 'Yesterday';
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const categories: (Category | 'all')[] = ['all', 'transport', 'energy', 'food', 'shopping', 'waste'];

  return (
    <div className="page-enter space-y-6 pb-8">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl font-bold gradient-text">Activity Log</h1>
        <p className="text-white/40 text-sm mt-1">Track and manage your daily carbon-producing activities</p>
      </div>

      {/* Today's Summary */}
      <div className="glass-card p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-aurora-green/20 to-aurora-teal/20 flex items-center justify-center">
            <Icon name={resolveIconName(equivalent.icon)} className="w-5 h-5" />
          </div>
          <div>
            <p className="text-white/40 text-xs">Today&apos;s Footprint</p>
            <p className="font-display text-xl font-bold text-white">{formatEmissions(todayEmissions)} <span className="text-white/50 text-sm font-normal">CO₂e</span></p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-white/50 text-xs">{equivalent.text}</p>
        </div>
      </div>

      {/* Quick Log Form */}
      <div className="glass-card-static p-5 space-y-4">
        <h2 className="font-display text-lg font-semibold text-white flex items-center gap-2">
          <svg className="w-5 h-5 text-aurora-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Log Activity
        </h2>

        {/* Category tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {(Object.keys(CATEGORY_CONFIG) as Category[]).map(cat => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setSelectedTemplateId('');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-white/10 text-white border border-white/20'
                  : 'text-white/40 hover:text-white/60 hover:bg-white/[0.04] border border-transparent'
              }`}
            >
              <Icon name={resolveIconName(CATEGORY_CONFIG[cat].icon)} className="w-4 h-4" />
              <span>{CATEGORY_CONFIG[cat].label}</span>
            </button>
          ))}
        </div>

        {/* Activity & Quantity row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-1">
            <label htmlFor="activity-select" className="text-white/50 text-xs block mb-1">Activity</label>
            <select
              id="activity-select"
              value={selectedTemplateId}
              onChange={e => setSelectedTemplateId(e.target.value)}
              className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white appearance-none focus:outline-none focus:border-aurora-green/40 transition-colors"
            >
              <option value="" className="bg-forest-900">Select activity...</option>
              {filteredTemplates.map(t => (
                <option key={t.id} value={t.id} className="bg-forest-900">
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="quantity-input" className="text-white/50 text-xs block mb-1">
              Quantity {selectedTemplateId && `(${getTemplate(selectedTemplateId)?.unit})`}
            </label>
            <input
              id="quantity-input"
              type="number"
              min="0"
              step="0.1"
              value={quantity}
              onChange={e => setQuantity(e.target.value)}
              placeholder="0"
              className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-aurora-green/40 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="date-input" className="text-white/50 text-xs block mb-1">Date</label>
            <input
              id="date-input"
              type="date"
              value={logDate}
              onChange={e => setLogDate(e.target.value)}
              className="w-full bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-aurora-green/40 transition-colors [color-scheme:dark]"
            />
          </div>
        </div>

        {/* Note + Submit */}
        <div className="flex gap-3">
          <input
            type="text"
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Add a note (optional)"
            className="flex-1 bg-white/[0.06] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-aurora-green/40 transition-colors"
          />
          <button
            onClick={handleSubmit}
            disabled={!selectedTemplateId || !quantity}
            className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-aurora-green to-aurora-teal text-forest-950 font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {showSuccess ? (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Added!
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Log
              </>
            )}
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        {/* Category filter */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                filterCategory === cat
                  ? 'bg-white/10 text-white'
                  : 'text-white/50 hover:text-white/70 hover:bg-white/[0.03]'
              }`}
            >
              {cat === 'all' ? <><Icon name="bar-chart" className="w-3.5 h-3.5 inline-block" /> All</> : <><Icon name={resolveIconName(CATEGORY_CONFIG[cat].icon)} className="w-3.5 h-3.5 inline-block" /> {CATEGORY_CONFIG[cat].label}</>}
            </button>
          ))}
        </div>

        {/* Date filter */}
        <div className="flex gap-1.5">
          {(['today', 'week', 'month'] as DateFilter[]).map(df => (
            <button
              key={df}
              onClick={() => setDateFilter(df)}
              className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
                dateFilter === df
                  ? 'bg-aurora-green/10 text-aurora-green border border-aurora-green/20'
                  : 'text-white/50 hover:text-white/70 border border-transparent'
              }`}
            >
              {df === 'today' ? 'Today' : df === 'week' ? 'This Week' : 'This Month'}
            </button>
          ))}
        </div>
      </div>

      {/* Activity Timeline */}
      <div className="space-y-4">
        {groupedActivities.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <div className="mb-3"><Icon name="sprout" className="w-10 h-10" /></div>
            <p className="text-white/40 text-sm">No activities match your filters</p>
            <p className="text-white/40 text-xs mt-1">Try adjusting the date range or category</p>
          </div>
        ) : (
          groupedActivities.map(([date, acts]) => {
            const dayTotal = acts.reduce((sum, a) => sum + a.emissions, 0);
            return (
              <div key={date} className="animate-fade-in">
                {/* Date header */}
                <div className="flex items-center justify-between mb-2 sticky top-0 z-10 bg-forest-950/80 backdrop-blur-sm py-2 -mx-2 px-2 rounded-lg">
                  <h3 className="font-display text-sm font-semibold text-white/60">{formatDate(date)}</h3>
                  <span className="text-xs text-white/50">{formatEmissions(dayTotal)} total</span>
                </div>

                {/* Activities */}
                <div className="space-y-1.5">
                  {acts.map((activity, i) => {
                    const template = getTemplate(activity.templateId);
                    if (!template) return null;

                    return (
                      <div
                        key={activity.id}
                        className="group glass-card !rounded-xl p-3 flex items-center gap-3 !bg-white/[0.02] hover:!bg-white/[0.05]"
                        style={{ animationDelay: `${i * 50}ms` }}
                      >
                        {/* Icon */}
                        <div
                          className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: `${CATEGORY_CONFIG[template.category].color}15` }}
                        >
                          <Icon name={resolveIconName(template.icon)} className="w-5 h-5" />
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-white/80 font-medium truncate">{template.name}</p>
                          <p className="text-xs text-white/50">
                            {activity.quantity} {template.unit}
                            {activity.note && <span className="ml-2 text-white/40">• {activity.note}</span>}
                          </p>
                        </div>

                        {/* Emissions */}
                        <div className="text-right flex-shrink-0">
                          <p className={`text-sm font-semibold tabular-nums ${activity.emissions < 0 ? 'text-emerald-400' : activity.emissions > 5 ? 'text-red-400/80' : 'text-white/60'}`}>
                            {activity.emissions < 0 ? '' : '+'}{activity.emissions.toFixed(1)}
                          </p>
                          <p className="text-[10px] text-white/40">kg CO₂e</p>
                        </div>

                        {/* Delete */}
                        <button
                          onClick={() => removeActivity(activity.id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-500/10 text-white/40 hover:text-red-400 transition-all flex-shrink-0"
                          title="Delete activity"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
