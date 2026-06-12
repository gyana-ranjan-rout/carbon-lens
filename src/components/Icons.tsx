'use client';

/**
 * SVG icon component mapping for CarbonLens.
 * Replaces all emojis with clean, consistent SVG icons.
 */

const iconPaths: Record<string, { path: string; viewBox?: string }> = {
  // Transport
  car: { path: 'M5 17h14M5 17a2 2 0 01-2-2V9a2 2 0 012-2h1.5l1.5-3h8l1.5 3H19a2 2 0 012 2v6a2 2 0 01-2 2M5 17a1.5 1.5 0 103 0M19 17a1.5 1.5 0 10-3 0' },
  bus: { path: 'M8 21v-1a2 2 0 012-2h4a2 2 0 012 2v1M3 7v7a2 2 0 002 2h14a2 2 0 002-2V7M3 7l2-4h14l2 4M3 7h18M8 11h.01M16 11h.01' },
  train: { path: 'M4 15V5a3 3 0 013-3h10a3 3 0 013 3v10M4 15a3 3 0 003 3h10a3 3 0 003-3M4 15h16M8 18l-2 4M16 18l2 4M9 11h6M12 5v3' },
  plane: { path: 'M12 19l9 2-9-18-9 18 9-2zm0 0v-8' },
  bike: { path: 'M5 18a3 3 0 100-6 3 3 0 000 6zM19 18a3 3 0 100-6 3 3 0 000 6zM12 18V9l-3 3M12 9l5 3' },
  battery: { path: 'M17 6H5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V8a2 2 0 00-2-2zM21 10v4M7 10v4M11 10v4' },

  // Energy
  lightbulb: { path: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' },
  flame: { path: 'M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z' },
  snowflake: { path: 'M12 2v20M12 2l4 4M12 2L8 6M12 22l4-4M12 22l-4-4M2 12h20M2 12l4-4M2 12l4 4M22 12l-4-4M22 12l-4 4' },
  shirt: { path: 'M6 2l3 3h6l3-3M6 2v6M18 2v6M6 8a6 6 0 006 6 6 6 0 006-6M8 22h8a2 2 0 002-2V10M6 10v10a2 2 0 002 2' },
  basket: { path: 'M3 6h18l-2 13H5L3 6zm0 0l3-4m12 4l3-4M9 10v7M15 10v7M12 10v7' },

  // Food
  meat: { path: 'M15 11c0 3-2.5 6-6 6s-5-3-5-6 2.5-6 5-6M20 8c0 3-1.5 5-4 5M15 3c2 1 3.5 3 3.5 5.5' },
  drumstick: { path: 'M15.5 3.5a4 4 0 00-5.657 0L5.5 7.843a4 4 0 000 5.657 4 4 0 005.657 0l1-1L8.5 16l-2 5h5l-2-5 4.343-4.343 1-1a4 4 0 000-5.657z' },
  fish: { path: 'M20 12c-2 2-5 3-8 3s-6-1-8-3c2-2 5-3 8-3s6 1 8 3zM16 12a1 1 0 11-2 0 1 1 0 012 0z' },
  leaf: { path: 'M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z' },
  cheese: { path: 'M21 10L12 2 3 10v10h18V10zM9 14a1 1 0 100-2 1 1 0 000 2zM15 17a1 1 0 100-2 1 1 0 000 2z' },
  coffee: { path: 'M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8zM6 1v3M10 1v3M14 1v3' },

  // Shopping
  tag: { path: 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z' },
  device: { path: 'M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z' },
  package: { path: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4' },
  recycle: { path: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15' },

  // Waste
  trash: { path: 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16' },
  sprout: { path: 'M12 22V12M12 12C12 8 10 5.5 6 4c0 4 1.5 7 6 8zM12 12c0-4 2-6.5 6-8 0 4-1.5 7-6 8z' },
  food: { path: 'M12 6c-2 0-4 1.5-4 4 0 2 2 6 4 10 2-4 4-8 4-10 0-2.5-2-4-4-4zM12 2v4' },

  // Equivalents
  cloud: { path: 'M8 16.5a5.5 5.5 0 110-11 .5.5 0 01.09 0A5.501 5.501 0 0118 9.5 4.5 4.5 0 0118 18H8z' },
  tree: { path: 'M12 22v-7M17 8l-5-6-5 6h3v4h4V8h3zM7 14l5-4 5 4h-3v4h-4v-4H7z' },

  // Misc
  globe: { path: 'M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
  drop: { path: 'M12 21c-4 0-7-3-7-7 0-4.5 7-12 7-12s7 7.5 7 12c0 4-3 7-7 7z' },
  dress: { path: 'M6 2h12l-2 7H8L6 2zM8 9l-2 13h12L16 9M9 2l3 5 3-5' },
  plug: { path: 'M12 22v-5M9 3v4M15 3v4M5 7h14a1 1 0 011 1v3a7 7 0 01-7 7 7 7 0 01-7-7V8a1 1 0 011-1z' },
  store: { path: 'M3 21h18M3 10h18M3 10l2-7h14l2 7M5 10v11M19 10v11M9 14h6v7H9v-7z' },
  'bar-chart': { path: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
  'chart-up': { path: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6' },
  trophy: { path: 'M8 21h8m-4-4v4M6 4h12M6 4a2 2 0 00-2 2v2a4 4 0 004 4h0M6 4V2m12 2a2 2 0 012 2v2a4 4 0 01-4 4h0m4-8V2m-6 10a4 4 0 01-4-4V4h8v4a4 4 0 01-4 4z' },
  target: { path: 'M12 12m-9 0a9 9 0 1018 0 9 9 0 10-18 0M12 12m-5 0a5 5 0 1010 0 5 5 0 10-10 0M12 12m-1 0a1 1 0 102 0 1 1 0 10-2 0' },
  scissors: { path: 'M6 9a3 3 0 100-6 3 3 0 000 6zM6 21a3 3 0 100-6 3 3 0 000 6zM20 4L8.12 15.88M14.47 14.48L20 20M8.12 8.12L12 12' },
  heart: { path: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z' },
  star: { path: 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z' },
};

/**
 * Renders an SVG icon by key name.
 * All icons use a 24x24 viewBox with stroke-based rendering.
 */
export function Icon({
  name,
  className = 'w-5 h-5',
  ariaHidden = true,
}: {
  name: string;
  className?: string;
  ariaHidden?: boolean;
}) {
  const icon = iconPaths[name];
  if (!icon) {
    // Fallback: render a circle with first letter
    return (
      <span className={className} aria-hidden={ariaHidden}>
        ●
      </span>
    );
  }

  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox={icon.viewBox || '0 0 24 24'}
      aria-hidden={ariaHidden}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d={icon.path}
      />
    </svg>
  );
}

/** Map from old emoji icon to new icon key */
export const ICON_MAP: Record<string, string> = {
  // Category icons
  '🚗': 'car',
  '⚡': 'lightbulb',
  '🥗': 'leaf',
  '🛍️': 'tag',
  '♻️': 'recycle',
  // Transport
  '🚙': 'car',
  '🚌': 'bus',
  '🚆': 'train',
  '✈️': 'plane',
  '🛫': 'plane',
  '🚲': 'bike',
  '🔋': 'battery',
  // Energy
  '💡': 'lightbulb',
  '🔥': 'flame',
  '❄️': 'snowflake',
  '👕': 'shirt',
  '🧺': 'basket',
  // Food
  '🥩': 'meat',
  '🍗': 'drumstick',
  '🐟': 'fish',
  '🥦': 'leaf',
  '🧀': 'cheese',
  '☕': 'coffee',
  // Shopping
  '👔': 'tag',
  '📱': 'device',
  '📦': 'package',
  // Waste
  '🗑️': 'trash',
  '🌱': 'sprout',
  '🍌': 'food',
  // Challenges
  '🌿': 'leaf',
  '🌍': 'globe',
  '💧': 'drop',
  '👗': 'dress',
  '🔌': 'plug',
  '🏪': 'store',
  // Equivalents
  '💨': 'cloud',
  '🌳': 'tree',
  '🌲': 'tree',
};

/**
 * Resolves an icon string (which may be an old emoji or a new icon key)
 * to a valid icon key name for use with the Icon component.
 */
export function resolveIconName(icon: string): string {
  return ICON_MAP[icon] || icon;
}
