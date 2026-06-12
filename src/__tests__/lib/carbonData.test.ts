import {
  calculateEmissions,
  formatEmissions,
  getEquivalent,
  getTipOfTheDay,
  getRandomTip,
  getTemplate,
  ACTIVITY_TEMPLATES,
  CATEGORY_CONFIG,
  CHALLENGES,
  TIPS,
  type Category,
} from '@/lib/carbonData';

describe('carbonData utilities', () => {
  // ─── calculateEmissions ──────────────────────────────────────
  describe('calculateEmissions', () => {
    it('calculates emissions for a valid template', () => {
      // car-drive factor = 0.21, 10 km => 2.1
      const result = calculateEmissions('car-drive', 10);
      expect(result).toBe(2.1);
    });

    it('calculates emissions for a high-factor template', () => {
      // flight-short factor = 250, 2 hours => 500
      const result = calculateEmissions('flight-short', 2);
      expect(result).toBe(500);
    });

    it('returns 0 for zero quantity', () => {
      expect(calculateEmissions('car-drive', 0)).toBe(0);
    });

    it('returns 0 for an invalid/unknown template id', () => {
      expect(calculateEmissions('nonexistent-template', 5)).toBe(0);
    });

    it('handles zero-emission template (bicycle)', () => {
      expect(calculateEmissions('bike-ride', 100)).toBe(0);
    });

    it('handles negative emission factor (composting)', () => {
      // compost factor = -0.1, 3 kg => -0.3
      const result = calculateEmissions('compost', 3);
      expect(result).toBe(-0.3);
    });

    it('rounds to 2 decimal places', () => {
      // bus-ride factor = 0.089, 7 km => 0.623 → rounded to 0.62
      const result = calculateEmissions('bus-ride', 7);
      expect(result).toBe(0.62);
    });
  });

  // ─── formatEmissions ────────────────────────────────────────
  describe('formatEmissions', () => {
    it('formats values < 100 with one decimal place and kg suffix', () => {
      expect(formatEmissions(42.5)).toBe('42.5kg');
    });

    it('formats values >= 100 and < 1000 as rounded integer with kg suffix', () => {
      expect(formatEmissions(456.7)).toBe('457kg');
    });

    it('formats values >= 1000 in tonnes with one decimal place', () => {
      expect(formatEmissions(1500)).toBe('1.5t');
    });

    it('formats zero', () => {
      expect(formatEmissions(0)).toBe('0.0kg');
    });

    it('formats small decimal values', () => {
      expect(formatEmissions(0.3)).toBe('0.3kg');
    });

    it('formats exactly 100 as rounded kg', () => {
      expect(formatEmissions(100)).toBe('100kg');
    });

    it('formats exactly 1000 as tonnes', () => {
      expect(formatEmissions(1000)).toBe('1.0t');
    });
  });

  // ─── getEquivalent ──────────────────────────────────────────
  describe('getEquivalent', () => {
    it('returns grams text and icon for values < 1 kg', () => {
      const result = getEquivalent(0.5);
      expect(result.text).toBe('500g of CO2');
      expect(result.icon).toBe('cloud');
    });

    it('returns tree-days for small values (1-1.79 kg → < 30 tree-days)', () => {
      // 1 kg → 1/0.06 = 16.67 → rounds to 17
      const result = getEquivalent(1);
      expect(result.text).toBe('17 tree-days to offset');
      expect(result.icon).toBe('tree');
    });

    it('returns tree-months for moderate values', () => {
      // 10 kg → 10/0.06 = 166.67 → 167 tree-days → 167/30 = 5.57 → 6 months
      const result = getEquivalent(10);
      expect(result.text).toBe('6 tree-months to offset');
      expect(result.icon).toBe('tree');
    });

    it('returns tree-years for large values', () => {
      // 100 kg → 100/0.06 = 1666.67 → 1667 tree-days → 1667/30 = 55.57 months ≥ 12
      // 1667/365 = 4.566.. → "4.6"
      const result = getEquivalent(100);
      expect(result.text).toBe('4.6 tree-years to offset');
      expect(result.icon).toBe('tree');
    });

    it('returns 0g for zero emissions', () => {
      const result = getEquivalent(0);
      expect(result.text).toBe('0g of CO2');
      expect(result.icon).toBe('cloud');
    });
  });

  // ─── getTipOfTheDay ─────────────────────────────────────────
  describe('getTipOfTheDay', () => {
    it('returns a valid tip object', () => {
      const tip = getTipOfTheDay();
      expect(tip).toBeDefined();
      expect(tip.id).toBeDefined();
      expect(tip.title).toBeDefined();
      expect(tip.description).toBeDefined();
      expect(['high', 'medium', 'low']).toContain(tip.impact);
    });

    it('returns the same tip when called multiple times on the same day', () => {
      const tip1 = getTipOfTheDay();
      const tip2 = getTipOfTheDay();
      expect(tip1.id).toBe(tip2.id);
    });

    it('returns a tip from the TIPS array', () => {
      const tip = getTipOfTheDay();
      const found = TIPS.find(t => t.id === tip.id);
      expect(found).toBeDefined();
    });
  });

  // ─── getRandomTip ───────────────────────────────────────────
  describe('getRandomTip', () => {
    it('returns a valid tip object', () => {
      const tip = getRandomTip();
      expect(tip).toBeDefined();
      expect(tip.id).toBeDefined();
      expect(tip.title).toBeDefined();
      expect(tip.description).toBeDefined();
    });

    it('returns a tip from the TIPS array', () => {
      const tip = getRandomTip();
      const ids = TIPS.map(t => t.id);
      expect(ids).toContain(tip.id);
    });
  });

  // ─── getTemplate ────────────────────────────────────────────
  describe('getTemplate', () => {
    it('returns the correct template for a valid id', () => {
      const template = getTemplate('car-drive');
      expect(template).toBeDefined();
      expect(template!.name).toBe('Drive (gasoline car)');
      expect(template!.category).toBe('transport');
      expect(template!.factor).toBe(0.21);
    });

    it('returns undefined for an invalid id', () => {
      expect(getTemplate('does-not-exist')).toBeUndefined();
    });

    it('returns correct template for each category', () => {
      expect(getTemplate('electricity')?.category).toBe('energy');
      expect(getTemplate('beef-meal')?.category).toBe('food');
      expect(getTemplate('clothing-new')?.category).toBe('shopping');
      expect(getTemplate('trash-bag')?.category).toBe('waste');
    });
  });

  // ─── ACTIVITY_TEMPLATES validation ──────────────────────────
  describe('ACTIVITY_TEMPLATES', () => {
    const validCategories: Category[] = ['transport', 'energy', 'food', 'shopping', 'waste'];

    it('all have valid categories', () => {
      ACTIVITY_TEMPLATES.forEach(t => {
        expect(validCategories).toContain(t.category);
      });
    });

    it('all have non-empty names', () => {
      ACTIVITY_TEMPLATES.forEach(t => {
        expect(t.name.length).toBeGreaterThan(0);
      });
    });

    it('all have non-empty units', () => {
      ACTIVITY_TEMPLATES.forEach(t => {
        expect(t.unit.length).toBeGreaterThan(0);
      });
    });

    it('all have emission factors that are numbers', () => {
      ACTIVITY_TEMPLATES.forEach(t => {
        expect(typeof t.factor).toBe('number');
        expect(Number.isFinite(t.factor)).toBe(true);
      });
    });

    it('all have unique ids', () => {
      const ids = ACTIVITY_TEMPLATES.map(t => t.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });
  });

  // ─── CATEGORY_CONFIG validation ─────────────────────────────
  describe('CATEGORY_CONFIG', () => {
    it('has all 5 categories', () => {
      const keys = Object.keys(CATEGORY_CONFIG);
      expect(keys).toHaveLength(5);
      expect(keys).toContain('transport');
      expect(keys).toContain('energy');
      expect(keys).toContain('food');
      expect(keys).toContain('shopping');
      expect(keys).toContain('waste');
    });

    it('each category has label, color, icon, and gradient', () => {
      Object.values(CATEGORY_CONFIG).forEach(cfg => {
        expect(cfg.label).toBeDefined();
        expect(cfg.color).toBeDefined();
        expect(cfg.icon).toBeDefined();
        expect(cfg.gradient).toBeDefined();
      });
    });
  });

  // ─── CHALLENGES validation ──────────────────────────────────
  describe('CHALLENGES', () => {
    it('all have valid difficulties', () => {
      CHALLENGES.forEach(c => {
        expect(['easy', 'medium', 'hard']).toContain(c.difficulty);
      });
    });

    it('all have valid durations', () => {
      CHALLENGES.forEach(c => {
        expect(['daily', 'weekly', 'monthly']).toContain(c.duration);
      });
    });

    it('all have positive targetDays', () => {
      CHALLENGES.forEach(c => {
        expect(c.targetDays).toBeGreaterThan(0);
      });
    });

    it('all have positive impactPerDay', () => {
      CHALLENGES.forEach(c => {
        expect(c.impactPerDay).toBeGreaterThan(0);
      });
    });

    it('all have valid categories', () => {
      const validCategories: Category[] = ['transport', 'energy', 'food', 'shopping', 'waste'];
      CHALLENGES.forEach(c => {
        expect(validCategories).toContain(c.category);
      });
    });
  });
});
