// Carbon emission factors in kg CO₂e per unit
// Sources: EPA, DEFRA, Our World in Data

export type Category = 'transport' | 'energy' | 'food' | 'shopping' | 'waste';

export interface ActivityTemplate {
  id: string;
  name: string;
  category: Category;
  icon: string;
  unit: string;
  factor: number; // kg CO₂e per unit
  description: string;
}

export interface Tip {
  id: string;
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  category: Category;
  savingsKg: number; // estimated annual savings in kg CO₂e
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  category: Category;
  icon: string;
  duration: 'daily' | 'weekly' | 'monthly';
  targetDays: number;
  impactPerDay: number; // kg CO₂e saved per day
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface LoggedActivity {
  id: string;
  templateId: string;
  quantity: number;
  date: string; // ISO date string
  note?: string;
  emissions: number; // calculated kg CO₂e
}

export interface UserProfile {
  name: string;
  weeklyGoalKg: number;
  monthlyGoalKg: number;
  joinDate: string;
  streak: number;
}

export interface ChallengeProgress {
  challengeId: string;
  startDate: string;
  completedDays: number;
  isActive: boolean;
}

export const CATEGORY_CONFIG: Record<Category, { label: string; color: string; icon: string; gradient: string }> = {
  transport: {
    label: 'Transport',
    color: '#3b82f6',
    icon: 'car',
    gradient: 'from-blue-500 to-cyan-400',
  },
  energy: {
    label: 'Energy',
    color: '#f59e0b',
    icon: 'lightbulb',
    gradient: 'from-amber-500 to-yellow-400',
  },
  food: {
    label: 'Food',
    color: '#22c55e',
    icon: 'leaf',
    gradient: 'from-green-500 to-emerald-400',
  },
  shopping: {
    label: 'Shopping',
    color: '#a855f7',
    icon: 'tag',
    gradient: 'from-purple-500 to-pink-400',
  },
  waste: {
    label: 'Waste',
    color: '#ef4444',
    icon: 'recycle',
    gradient: 'from-red-500 to-orange-400',
  },
};

export const ACTIVITY_TEMPLATES: ActivityTemplate[] = [
  // Transport
  { id: 'car-drive', name: 'Drive (gasoline car)', category: 'transport', icon: 'car', unit: 'km', factor: 0.21, description: 'Average gasoline car' },
  { id: 'car-diesel', name: 'Drive (diesel car)', category: 'transport', icon: 'car', unit: 'km', factor: 0.27, description: 'Average diesel car' },
  { id: 'bus-ride', name: 'Bus ride', category: 'transport', icon: 'bus', unit: 'km', factor: 0.089, description: 'Public bus' },
  { id: 'train-ride', name: 'Train ride', category: 'transport', icon: 'train', unit: 'km', factor: 0.041, description: 'Electric train' },
  { id: 'flight-short', name: 'Short flight', category: 'transport', icon: 'plane', unit: 'hour', factor: 250, description: 'Domestic/short-haul flight per hour' },
  { id: 'flight-long', name: 'Long flight', category: 'transport', icon: 'plane', unit: 'hour', factor: 195, description: 'Long-haul flight per hour' },
  { id: 'bike-ride', name: 'Bicycle', category: 'transport', icon: 'bike', unit: 'km', factor: 0, description: 'Zero emissions!' },
  { id: 'ev-drive', name: 'Drive (electric car)', category: 'transport', icon: 'battery', unit: 'km', factor: 0.053, description: 'Average EV' },

  // Energy
  { id: 'electricity', name: 'Electricity usage', category: 'energy', icon: 'lightbulb', unit: 'kWh', factor: 0.42, description: 'Grid electricity' },
  { id: 'natural-gas', name: 'Natural gas heating', category: 'energy', icon: 'flame', unit: 'hour', factor: 2.0, description: 'Gas central heating per hour' },
  { id: 'ac-usage', name: 'Air conditioning', category: 'energy', icon: 'snowflake', unit: 'hour', factor: 1.5, description: 'Central AC per hour' },
  { id: 'laundry', name: 'Laundry (hot water)', category: 'energy', icon: 'shirt', unit: 'load', factor: 2.4, description: 'Hot water wash + dryer' },
  { id: 'laundry-cold', name: 'Laundry (cold water)', category: 'energy', icon: 'basket', unit: 'load', factor: 0.6, description: 'Cold water wash, line dry' },

  // Food
  { id: 'beef-meal', name: 'Beef meal', category: 'food', icon: 'meat', unit: 'serving', factor: 7.0, description: '200g beef serving' },
  { id: 'chicken-meal', name: 'Chicken meal', category: 'food', icon: 'drumstick', unit: 'serving', factor: 1.8, description: '200g chicken serving' },
  { id: 'fish-meal', name: 'Fish meal', category: 'food', icon: 'fish', unit: 'serving', factor: 1.4, description: '200g fish serving' },
  { id: 'vegan-meal', name: 'Plant-based meal', category: 'food', icon: 'leaf', unit: 'serving', factor: 0.4, description: 'Plant-based meal' },
  { id: 'dairy', name: 'Dairy products', category: 'food', icon: 'cheese', unit: 'serving', factor: 1.3, description: 'Cheese/milk serving' },
  { id: 'coffee', name: 'Coffee', category: 'food', icon: 'coffee', unit: 'cup', factor: 0.21, description: 'One cup of coffee' },

  // Shopping
  { id: 'clothing-new', name: 'New clothing item', category: 'shopping', icon: 'tag', unit: 'item', factor: 10, description: 'Average clothing purchase' },
  { id: 'electronics', name: 'Electronics', category: 'shopping', icon: 'device', unit: 'item', factor: 70, description: 'Smartphone/tablet' },
  { id: 'online-order', name: 'Online order delivery', category: 'shopping', icon: 'package', unit: 'package', factor: 3.5, description: 'Standard shipping' },
  { id: 'secondhand', name: 'Secondhand purchase', category: 'shopping', icon: 'recycle', unit: 'item', factor: 0.5, description: 'Thrift/used item' },

  // Waste
  { id: 'trash-bag', name: 'Landfill waste', category: 'waste', icon: 'trash', unit: 'bag', factor: 4.5, description: 'Standard trash bag to landfill' },
  { id: 'recycling', name: 'Recycling', category: 'waste', icon: 'recycle', unit: 'bag', factor: 0.5, description: 'Recycling bag' },
  { id: 'compost', name: 'Composting', category: 'waste', icon: 'sprout', unit: 'kg', factor: -0.1, description: 'Net negative - offsets landfill methane' },
  { id: 'food-waste', name: 'Food waste (binned)', category: 'waste', icon: 'food', unit: 'kg', factor: 2.5, description: 'Food sent to landfill' },
];

export const TIPS: Tip[] = [
  { id: 'tip-1', title: 'Switch to cold water laundry', description: 'Washing clothes in cold water can reduce energy use by up to 90% per load. Most modern detergents work great in cold water.', impact: 'medium', category: 'energy', savingsKg: 150 },
  { id: 'tip-2', title: 'Meatless Mondays', description: 'Replacing one beef meal per week with a plant-based alternative saves about 340 kg CO2e per year.', impact: 'high', category: 'food', savingsKg: 340 },
  { id: 'tip-3', title: 'Bike short trips', description: 'Cycling instead of driving for trips under 5km could save over 500 kg CO2e annually for the average commuter.', impact: 'high', category: 'transport', savingsKg: 500 },
  { id: 'tip-4', title: 'Unplug idle electronics', description: 'Phantom power from idle devices accounts for 5-10% of home energy use. Unplug chargers and use power strips.', impact: 'low', category: 'energy', savingsKg: 100 },
  { id: 'tip-5', title: 'Buy secondhand', description: 'Buying used clothing instead of new saves about 10 kg CO2e per item. Thrift stores are treasure troves!', impact: 'medium', category: 'shopping', savingsKg: 200 },
  { id: 'tip-6', title: 'Compost food scraps', description: 'Composting prevents methane emissions from landfills and creates nutrient-rich soil. A win-win!', impact: 'medium', category: 'waste', savingsKg: 180 },
  { id: 'tip-7', title: 'Take the train', description: 'Trains emit 80% less CO2 per km than cars. Perfect for medium-distance travel.', impact: 'high', category: 'transport', savingsKg: 600 },
  { id: 'tip-8', title: 'LED light bulbs', description: 'Switching to LED bulbs uses 75% less energy and lasts 25x longer than incandescent bulbs.', impact: 'low', category: 'energy', savingsKg: 80 },
  { id: 'tip-9', title: 'Reduce food waste', description: '30% of food produced is wasted. Plan meals, use leftovers, and check expiry dates to cut waste.', impact: 'high', category: 'food', savingsKg: 300 },
  { id: 'tip-10', title: 'Bundle online orders', description: 'Combining multiple items into fewer deliveries reduces shipping emissions by up to 30%.', impact: 'low', category: 'shopping', savingsKg: 50 },
];

export const CHALLENGES: Challenge[] = [
  { id: 'ch-1', title: 'Car-Free Commute', description: 'Use public transit, bike, or walk for your daily commute.', category: 'transport', icon: 'bike', duration: 'weekly', targetDays: 5, impactPerDay: 4.2, difficulty: 'medium' },
  { id: 'ch-2', title: 'Plant Power Week', description: 'Eat only plant-based meals for a full week.', category: 'food', icon: 'leaf', duration: 'weekly', targetDays: 7, impactPerDay: 5.6, difficulty: 'hard' },
  { id: 'ch-3', title: 'Zero Waste Day', description: 'Produce no landfill waste for an entire day.', category: 'waste', icon: 'globe', duration: 'daily', targetDays: 1, impactPerDay: 4.5, difficulty: 'easy' },
  { id: 'ch-4', title: 'Cold Wash Challenge', description: 'Only use cold water for all laundry this week.', category: 'energy', icon: 'drop', duration: 'weekly', targetDays: 7, impactPerDay: 0.26, difficulty: 'easy' },
  { id: 'ch-5', title: 'No New Clothing Month', description: 'Buy zero new clothing items for 30 days. Thrift only!', category: 'shopping', icon: 'dress', duration: 'monthly', targetDays: 30, impactPerDay: 0.33, difficulty: 'medium' },
  { id: 'ch-6', title: 'Unplug Everything', description: 'Unplug all non-essential electronics when not in use.', category: 'energy', icon: 'plug', duration: 'weekly', targetDays: 7, impactPerDay: 0.4, difficulty: 'easy' },
  { id: 'ch-7', title: 'Local Food Only', description: 'Eat only locally sourced food for a week. Visit farmers markets!', category: 'food', icon: 'store', duration: 'weekly', targetDays: 7, impactPerDay: 2.0, difficulty: 'hard' },
  { id: 'ch-8', title: 'Public Transit Month', description: 'Take public transit for all trips over 2km for a full month.', category: 'transport', icon: 'train', duration: 'monthly', targetDays: 30, impactPerDay: 3.5, difficulty: 'hard' },
];

// Global averages for comparison (tonnes CO₂e per year)
export const GLOBAL_AVERAGES = {
  world: 4.7,
  us: 15.5,
  eu: 6.8,
  uk: 5.5,
  india: 1.9,
  china: 7.4,
};

// Helper to get template by id
export function getTemplate(id: string): ActivityTemplate | undefined {
  return ACTIVITY_TEMPLATES.find(t => t.id === id);
}

// Calculate emissions for an activity
export function calculateEmissions(templateId: string, quantity: number): number {
  const template = getTemplate(templateId);
  if (!template) return 0;
  return Math.round(template.factor * quantity * 100) / 100;
}

// Get a random tip
export function getRandomTip(): Tip {
  return TIPS[Math.floor(Math.random() * TIPS.length)];
}

// Get today's tip (deterministic based on date)
export function getTipOfTheDay(): Tip {
  const today = new Date();
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000
  );
  return TIPS[dayOfYear % TIPS.length];
}

// Format kg CO₂e for display
export function formatEmissions(kg: number): string {
  if (kg >= 1000) {
    return `${(kg / 1000).toFixed(1)}t`;
  }
  if (kg >= 100) {
    return `${Math.round(kg)}kg`;
  }
  return `${kg.toFixed(1)}kg`;
}

// Equivalent visualizations
export function getEquivalent(kgCO2: number): { text: string; icon: string } {
  if (kgCO2 < 1) {
    return { text: `${Math.round(kgCO2 * 1000)}g of CO2`, icon: 'cloud' };
  }
  const treeDays = Math.round(kgCO2 / 0.06); // a tree absorbs ~22kg/year = ~0.06kg/day
  if (treeDays < 30) {
    return { text: `${treeDays} tree-days to offset`, icon: 'tree' };
  }
  const treeMonths = Math.round(treeDays / 30);
  if (treeMonths < 12) {
    return { text: `${treeMonths} tree-months to offset`, icon: 'tree' };
  }
  const treeYears = (treeDays / 365).toFixed(1);
  return { text: `${treeYears} tree-years to offset`, icon: 'tree' };
}
