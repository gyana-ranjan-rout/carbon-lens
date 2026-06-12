import {
  sanitizeString,
  validateQuantity,
  isValidDate,
  safeLocalStorageGet,
  safeLocalStorageSet,
  isValidTemplateId,
  isWithinStorageLimit,
  MAX_QUANTITY,
  MAX_NOTE_LENGTH,
  MAX_ACTIVITIES,
} from '@/lib/validation';

// ─── sanitizeString ──────────────────────────────────────────────

describe('sanitizeString', () => {
  it('trims leading and trailing whitespace', () => {
    expect(sanitizeString('  hello  ')).toBe('hello');
  });

  it('strips HTML tags', () => {
    expect(sanitizeString('<b>bold</b>')).toBe('bold');
    expect(sanitizeString('<script>alert("xss")</script>')).toBe('alert("xss")');
  });

  it('removes javascript: protocol strings', () => {
    expect(sanitizeString('javascript:alert(1)')).toBe('alert(1)');
  });

  it('removes event handler attributes', () => {
    expect(sanitizeString('onerror=alert(1)')).toBe('alert(1)');
    expect(sanitizeString('onclick = doEvil()')).toBe(' doEvil()');
  });

  it('truncates to maxLength', () => {
    const long = 'a'.repeat(1000);
    expect(sanitizeString(long)).toHaveLength(MAX_NOTE_LENGTH);
  });

  it('truncates to custom maxLength', () => {
    expect(sanitizeString('hello world', 5)).toBe('hello');
  });

  it('returns empty string for non-string input', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(sanitizeString(123 as any)).toBe('');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(sanitizeString(null as any)).toBe('');
  });

  it('handles empty string', () => {
    expect(sanitizeString('')).toBe('');
  });
});

// ─── validateQuantity ────────────────────────────────────────────

describe('validateQuantity', () => {
  it('passes through a valid number', () => {
    expect(validateQuantity(42)).toBe(42);
  });

  it('parses a numeric string', () => {
    expect(validateQuantity('3.14')).toBe(3.14);
  });

  it('clamps to min bound', () => {
    expect(validateQuantity(-5)).toBe(0);
    expect(validateQuantity(-100, 10)).toBe(10);
  });

  it('clamps to max bound', () => {
    expect(validateQuantity(99999)).toBe(MAX_QUANTITY);
    expect(validateQuantity(200, 0, 100)).toBe(100);
  });

  it('returns 0 for NaN input', () => {
    expect(validateQuantity('abc')).toBe(0);
    expect(validateQuantity(NaN)).toBe(0);
  });

  it('returns 0 for Infinity', () => {
    expect(validateQuantity(Infinity)).toBe(0);
    expect(validateQuantity(-Infinity)).toBe(0);
  });

  it('rounds to two decimal places', () => {
    expect(validateQuantity(1.999)).toBe(2);
    expect(validateQuantity(1.555)).toBe(1.56);
  });
});

// ─── isValidDate ─────────────────────────────────────────────────

describe('isValidDate', () => {
  it('accepts a valid YYYY-MM-DD date', () => {
    const today = new Date().toISOString().slice(0, 10);
    expect(isValidDate(today)).toBe(true);
  });

  it('rejects non-date strings', () => {
    expect(isValidDate('not-a-date')).toBe(false);
    expect(isValidDate('')).toBe(false);
  });

  it('rejects non-string input', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(isValidDate(123 as any)).toBe(false);
  });

  it('rejects invalid calendar dates', () => {
    expect(isValidDate('2024-13-01')).toBe(false); // month 13
    expect(isValidDate('2024-02-30')).toBe(false); // Feb 30
  });

  it('rejects dates too far in the past', () => {
    expect(isValidDate('2020-01-01')).toBe(false);
  });

  it('rejects dates too far in the future', () => {
    expect(isValidDate('2035-01-01')).toBe(false);
  });

  it('accepts dates within the 2-year range', () => {
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    expect(isValidDate(oneYearAgo.toISOString().slice(0, 10))).toBe(true);
  });
});

// ─── safeLocalStorageGet ─────────────────────────────────────────

describe('safeLocalStorageGet', () => {
  let store: Record<string, string>;
  let originalLocalStorage: Storage;

  beforeEach(() => {
    store = {};
    originalLocalStorage = window.localStorage;
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: (key: string) => store[key] ?? null,
        setItem: (key: string, value: string) => { store[key] = value; },
        removeItem: (key: string) => { delete store[key]; },
        clear: () => { store = {}; },
        get length() { return Object.keys(store).length; },
        key: (i: number) => Object.keys(store)[i] ?? null,
      },
      writable: true,
      configurable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(window, 'localStorage', {
      value: originalLocalStorage,
      writable: true,
      configurable: true,
    });
  });

  it('returns parsed JSON value', () => {
    store['test-key'] = JSON.stringify({ a: 1 });
    expect(safeLocalStorageGet('test-key')).toEqual({ a: 1 });
  });

  it('returns null for missing key', () => {
    expect(safeLocalStorageGet('no-such-key')).toBeNull();
  });

  it('returns null for invalid JSON', () => {
    store['bad-json'] = '{broken';
    expect(safeLocalStorageGet('bad-json')).toBeNull();
  });

  it('returns parsed arrays', () => {
    store['arr'] = JSON.stringify([1, 2, 3]);
    expect(safeLocalStorageGet<number[]>('arr')).toEqual([1, 2, 3]);
  });
});

// ─── safeLocalStorageSet ─────────────────────────────────────────

describe('safeLocalStorageSet', () => {
  let store: Record<string, string>;
  let originalLocalStorage: Storage;
  let mockSetItem: jest.Mock;

  beforeEach(() => {
    store = {};
    mockSetItem = jest.fn((key: string, value: string) => { store[key] = value; });
    originalLocalStorage = window.localStorage;
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: (key: string) => store[key] ?? null,
        setItem: mockSetItem,
        removeItem: (key: string) => { delete store[key]; },
        clear: () => { store = {}; },
        get length() { return Object.keys(store).length; },
        key: (i: number) => Object.keys(store)[i] ?? null,
      },
      writable: true,
      configurable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(window, 'localStorage', {
      value: originalLocalStorage,
      writable: true,
      configurable: true,
    });
  });

  it('stores a value and returns true', () => {
    const result = safeLocalStorageSet('key', { foo: 'bar' });
    expect(result).toBe(true);
    expect(store['key']).toBe('{"foo":"bar"}');
  });

  it('returns false when localStorage throws (quota exceeded)', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    mockSetItem.mockImplementation(() => {
      throw new DOMException('quota exceeded');
    });
    const result = safeLocalStorageSet('key', 'value');
    expect(result).toBe(false);
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });
});

// ─── isValidTemplateId ───────────────────────────────────────────

describe('isValidTemplateId', () => {
  const validIds = new Set(['commute-car', 'electricity', 'meal-beef']);

  it('returns true for a valid template ID', () => {
    expect(isValidTemplateId('commute-car', validIds)).toBe(true);
  });

  it('returns false for an unknown template ID', () => {
    expect(isValidTemplateId('unknown-id', validIds)).toBe(false);
  });

  it('returns false for non-string input', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(isValidTemplateId(42 as any, validIds)).toBe(false);
  });
});

// ─── isWithinStorageLimit ────────────────────────────────────────

describe('isWithinStorageLimit', () => {
  it('returns true when under the limit', () => {
    expect(isWithinStorageLimit(0)).toBe(true);
    expect(isWithinStorageLimit(MAX_ACTIVITIES - 1)).toBe(true);
  });

  it('returns false when at or over the limit', () => {
    expect(isWithinStorageLimit(MAX_ACTIVITIES)).toBe(false);
    expect(isWithinStorageLimit(MAX_ACTIVITIES + 1)).toBe(false);
  });
});

// ─── Constants ───────────────────────────────────────────────────

describe('Exported constants', () => {
  it('has expected MAX_QUANTITY', () => {
    expect(MAX_QUANTITY).toBe(10_000);
  });

  it('has expected MAX_NOTE_LENGTH', () => {
    expect(MAX_NOTE_LENGTH).toBe(500);
  });

  it('has expected MAX_ACTIVITIES', () => {
    expect(MAX_ACTIVITIES).toBe(50_000);
  });
});
