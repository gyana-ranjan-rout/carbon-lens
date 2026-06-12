'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type {
  LoggedActivity,
  UserProfile,
  ChallengeProgress,
  Category,
} from '@/lib/carbonData';
import { calculateEmissions, ACTIVITY_TEMPLATES } from '@/lib/carbonData';
import {
  validateQuantity,
  sanitizeString,
  isValidDate,
  safeLocalStorageGet,
  safeLocalStorageSet,
  isWithinStorageLimit,
} from '@/lib/validation';

/** Shape of the persisted carbon state */
interface CarbonState {
  activities: LoggedActivity[];
  profile: UserProfile;
  challengeProgress: ChallengeProgress[];
}

/** Full context type with state and action methods */
interface CarbonContextType extends CarbonState {
  /** Add a new logged activity with validation */
  addActivity: (templateId: string, quantity: number, date?: string, note?: string) => void;
  /** Remove an activity by its unique ID */
  removeActivity: (id: string) => void;
  /** Partially update the user profile */
  updateProfile: (updates: Partial<UserProfile>) => void;
  /** Start tracking a new challenge */
  startChallenge: (challengeId: string) => void;
  /** Increment a challenge's completed days by 1 */
  incrementChallenge: (challengeId: string) => void;
  /** Mark a challenge as no longer active */
  completeChallenge: (challengeId: string) => void;
  /** Get total emissions for today in kg CO₂e */
  getTodayEmissions: () => number;
  /** Get total emissions for the past 7 days */
  getWeekEmissions: () => number;
  /** Get total emissions for the past 30 days */
  getMonthEmissions: () => number;
  /** Get emissions broken down by category over N days */
  getEmissionsByCategory: (days?: number) => Record<Category, number>;
  /** Get daily emissions for the past 7 days */
  getWeeklyData: () => { day: string; emissions: number }[];
  /** Get monthly emissions for the past 6 months */
  getMonthlyData: () => { month: string; emissions: number }[];
  /** Get all activities for a specific date */
  getActivitiesByDate: (date: string) => LoggedActivity[];
  /** Get the current logging streak in days */
  getStreak: () => number;
}

const STORAGE_KEY = 'carbonlens-state';

/** Valid template IDs for input validation */
const VALID_TEMPLATE_IDS = new Set(ACTIVITY_TEMPLATES.map(t => t.id));

const DEFAULT_PROFILE: UserProfile = {
  name: 'Eco Explorer',
  weeklyGoalKg: 50,
  monthlyGoalKg: 200,
  joinDate: new Date().toISOString().split('T')[0],
  streak: 0,
};

const CarbonContext = createContext<CarbonContextType | null>(null);

/** Generate a unique, collision-resistant ID */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Get an ISO date string (YYYY-MM-DD) for a Date object or the current date */
function getISODate(date?: Date): string {
  return (date || new Date()).toISOString().split('T')[0];
}

/** Get a Date object set to N days ago at midnight */
function getDaysAgo(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Generate sample data for demonstration purposes.
 * Creates ~30 days of realistic activity data so the
 * dashboard doesn't look empty on first load.
 */
function generateSampleData(): LoggedActivity[] {
  const activities: LoggedActivity[] = [];
  const templates = ACTIVITY_TEMPLATES;
  const now = new Date();

  for (let daysAgo = 30; daysAgo >= 0; daysAgo--) {
    const date = new Date(now);
    date.setDate(date.getDate() - daysAgo);
    const dateStr = getISODate(date);

    // 2-4 activities per day
    const numActivities = 2 + Math.floor(Math.random() * 3);
    const usedTemplates = new Set<string>();

    for (let i = 0; i < numActivities; i++) {
      const template = templates[Math.floor(Math.random() * templates.length)];
      if (usedTemplates.has(template.id)) continue;
      usedTemplates.add(template.id);

      let quantity: number;
      switch (template.unit) {
        case 'km': quantity = 5 + Math.floor(Math.random() * 30); break;
        case 'hour': quantity = 1 + Math.floor(Math.random() * 4); break;
        case 'kWh': quantity = 5 + Math.floor(Math.random() * 20); break;
        case 'serving': quantity = 1 + Math.floor(Math.random() * 2); break;
        case 'cup': quantity = 1 + Math.floor(Math.random() * 3); break;
        case 'load': quantity = 1; break;
        case 'item': quantity = 1; break;
        case 'package': quantity = 1; break;
        case 'bag': quantity = 1; break;
        case 'kg': quantity = 1 + Math.floor(Math.random() * 3); break;
        default: quantity = 1;
      }

      activities.push({
        id: generateId() + `-${daysAgo}-${i}`,
        templateId: template.id,
        quantity,
        date: dateStr,
        emissions: calculateEmissions(template.id, quantity),
      });
    }
  }

  return activities;
}

/**
 * Load persisted state from localStorage.
 * Returns sample data on first visit, empty state on SSR.
 */
function loadState(): CarbonState {
  if (typeof window === 'undefined') {
    return { activities: [], profile: DEFAULT_PROFILE, challengeProgress: [] };
  }

  const saved = safeLocalStorageGet<CarbonState>(STORAGE_KEY);
  if (saved && saved.activities && saved.profile) {
    return saved;
  }

  // First time: generate sample data
  const sampleActivities = generateSampleData();
  const state: CarbonState = {
    activities: sampleActivities,
    profile: DEFAULT_PROFILE,
    challengeProgress: [
      { challengeId: 'ch-1', startDate: getISODate(getDaysAgo(3)), completedDays: 3, isActive: true },
      { challengeId: 'ch-4', startDate: getISODate(getDaysAgo(5)), completedDays: 5, isActive: true },
    ],
  };

  safeLocalStorageSet(STORAGE_KEY, state);
  return state;
}

/**
 * CarbonProvider — Global state provider for the CarbonLens app.
 *
 * Manages activity tracking, user profile, and challenge progress.
 * Persists all state to localStorage automatically.
 *
 * @example
 * ```tsx
 * <CarbonProvider>
 *   <App />
 * </CarbonProvider>
 * ```
 */
export function CarbonProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CarbonState>({
    activities: [],
    profile: DEFAULT_PROFILE,
    challengeProgress: [],
  });
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const loaded = loadState();
    setState(loaded);
    setIsLoaded(true);
  }, []);

  // Persist to localStorage on state changes
  useEffect(() => {
    if (isLoaded) {
      safeLocalStorageSet(STORAGE_KEY, state);
    }
  }, [state, isLoaded]);

  const addActivity = useCallback((templateId: string, quantity: number, date?: string, note?: string) => {
    // Validate inputs
    if (!VALID_TEMPLATE_IDS.has(templateId)) {
      console.warn(`[CarbonLens] Invalid template ID: ${templateId}`);
      return;
    }

    const validQuantity = validateQuantity(quantity, 0);
    if (validQuantity <= 0) {
      console.warn(`[CarbonLens] Invalid quantity: ${quantity}`);
      return;
    }

    const validDate = date && isValidDate(date) ? date : getISODate();
    const validNote = note ? sanitizeString(note) : undefined;

    const emissions = calculateEmissions(templateId, validQuantity);
    const activity: LoggedActivity = {
      id: generateId(),
      templateId,
      quantity: validQuantity,
      date: validDate,
      note: validNote,
      emissions,
    };

    setState(prev => {
      if (!isWithinStorageLimit(prev.activities.length)) {
        console.warn('[CarbonLens] Storage limit reached. Remove old activities first.');
        return prev;
      }
      return {
        ...prev,
        activities: [...prev.activities, activity],
      };
    });
  }, []);

  const removeActivity = useCallback((id: string) => {
    if (typeof id !== 'string' || !id) return;
    setState(prev => ({
      ...prev,
      activities: prev.activities.filter(a => a.id !== id),
    }));
  }, []);

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setState(prev => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...updates,
        // Sanitize name input
        name: updates.name ? sanitizeString(updates.name, 50) : prev.profile.name,
      },
    }));
  }, []);

  const startChallenge = useCallback((challengeId: string) => {
    if (typeof challengeId !== 'string' || !challengeId) return;
    setState(prev => ({
      ...prev,
      challengeProgress: [
        ...prev.challengeProgress.filter(c => c.challengeId !== challengeId),
        { challengeId, startDate: getISODate(), completedDays: 0, isActive: true },
      ],
    }));
  }, []);

  const incrementChallenge = useCallback((challengeId: string) => {
    setState(prev => ({
      ...prev,
      challengeProgress: prev.challengeProgress.map(c =>
        c.challengeId === challengeId
          ? { ...c, completedDays: c.completedDays + 1 }
          : c
      ),
    }));
  }, []);

  const completeChallenge = useCallback((challengeId: string) => {
    setState(prev => ({
      ...prev,
      challengeProgress: prev.challengeProgress.map(c =>
        c.challengeId === challengeId
          ? { ...c, isActive: false }
          : c
      ),
    }));
  }, []);

  const getTodayEmissions = useCallback(() => {
    const today = getISODate();
    return state.activities
      .filter(a => a.date === today)
      .reduce((sum, a) => sum + a.emissions, 0);
  }, [state.activities]);

  const getWeekEmissions = useCallback(() => {
    const weekAgo = getDaysAgo(7);
    return state.activities
      .filter(a => new Date(a.date) >= weekAgo)
      .reduce((sum, a) => sum + a.emissions, 0);
  }, [state.activities]);

  const getMonthEmissions = useCallback(() => {
    const monthAgo = getDaysAgo(30);
    return state.activities
      .filter(a => new Date(a.date) >= monthAgo)
      .reduce((sum, a) => sum + a.emissions, 0);
  }, [state.activities]);

  const getEmissionsByCategory = useCallback((days: number = 30): Record<Category, number> => {
    const cutoff = getDaysAgo(days);
    const result: Record<Category, number> = {
      transport: 0, energy: 0, food: 0, shopping: 0, waste: 0,
    };
    state.activities
      .filter(a => new Date(a.date) >= cutoff)
      .forEach(a => {
        const template = ACTIVITY_TEMPLATES.find(t => t.id === a.templateId);
        if (template) {
          result[template.category] += a.emissions;
        }
      });
    return result;
  }, [state.activities]);

  const getWeeklyData = useCallback(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result: { day: string; emissions: number }[] = [];

    for (let i = 6; i >= 0; i--) {
      const date = getDaysAgo(i);
      const dateStr = getISODate(date);
      const emissions = state.activities
        .filter(a => a.date === dateStr)
        .reduce((sum, a) => sum + a.emissions, 0);
      result.push({ day: days[date.getDay()], emissions: Math.round(emissions * 10) / 10 });
    }

    return result;
  }, [state.activities]);

  const getMonthlyData = useCallback(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const result: { month: string; emissions: number }[] = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      const emissions = state.activities
        .filter(a => {
          const d = new Date(a.date);
          return d >= date && d <= monthEnd;
        })
        .reduce((sum, a) => sum + a.emissions, 0);
      result.push({ month: months[date.getMonth()], emissions: Math.round(emissions) });
    }

    return result;
  }, [state.activities]);

  const getActivitiesByDate = useCallback((date: string) => {
    return state.activities.filter(a => a.date === date);
  }, [state.activities]);

  const getStreak = useCallback(() => {
    let streak = 0;

    for (let i = 0; i < 365; i++) {
      const date = getDaysAgo(i);
      const dateStr = getISODate(date);
      const hasActivity = state.activities.some(a => a.date === dateStr);
      if (hasActivity) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }

    return streak;
  }, [state.activities]);

  const value: CarbonContextType = {
    ...state,
    addActivity,
    removeActivity,
    updateProfile,
    startChallenge,
    incrementChallenge,
    completeChallenge,
    getTodayEmissions,
    getWeekEmissions,
    getMonthEmissions,
    getEmissionsByCategory,
    getWeeklyData,
    getMonthlyData,
    getActivitiesByDate,
    getStreak,
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-forest-950 flex items-center justify-center" role="status" aria-label="Loading application">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-aurora-green/30 border-t-aurora-green rounded-full animate-spin" aria-hidden="true" />
          <p className="text-white/40 text-sm">Loading CarbonLens...</p>
        </div>
      </div>
    );
  }

  return (
    <CarbonContext.Provider value={value}>
      {children}
    </CarbonContext.Provider>
  );
}

/**
 * Hook to access the CarbonLens state and actions.
 * Must be used within a CarbonProvider.
 *
 * @throws Error if used outside CarbonProvider
 * @returns CarbonContextType with state and actions
 */
export function useCarbon(): CarbonContextType {
  const context = useContext(CarbonContext);
  if (!context) {
    throw new Error('useCarbon must be used within a CarbonProvider');
  }
  return context;
}
