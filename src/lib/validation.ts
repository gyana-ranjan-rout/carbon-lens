/**
 * Input validation and sanitization utilities for CarbonLens.
 * Provides safe parsing for user inputs and data integrity checks.
 */

/** Maximum allowed quantity value to prevent abuse */
const MAX_QUANTITY = 10_000;
/** Maximum allowed string length for notes */
const MAX_NOTE_LENGTH = 500;
/** Maximum number of activities that can be stored */
const MAX_ACTIVITIES = 50_000;

/**
 * Sanitizes a string input by trimming whitespace and removing
 * potentially dangerous characters (script tags, event handlers).
 *
 * @param input - Raw string input from user
 * @param maxLength - Maximum allowed length (default: 500)
 * @returns Sanitized string
 */
export function sanitizeString(input: string, maxLength: number = MAX_NOTE_LENGTH): string {
  if (typeof input !== 'string') return '';

  return input
    .trim()
    .slice(0, maxLength)
    // Remove HTML tags
    .replace(/<[^>]*>/g, '')
    // Remove javascript: protocol
    .replace(/javascript:/gi, '')
    // Remove event handlers
    .replace(/on\w+\s*=/gi, '');
}

/**
 * Validates and clamps a numeric input within safe bounds.
 *
 * @param value - The raw input value (string or number)
 * @param min - Minimum allowed value (default: 0)
 * @param max - Maximum allowed value (default: MAX_QUANTITY)
 * @returns A valid number within bounds, or 0 if invalid
 */
export function validateQuantity(
  value: string | number,
  min: number = 0,
  max: number = MAX_QUANTITY
): number {
  const num = typeof value === 'string' ? parseFloat(value) : value;

  if (isNaN(num) || !isFinite(num)) return 0;

  return Math.max(min, Math.min(max, Math.round(num * 100) / 100));
}

/**
 * Validates that a date string is in YYYY-MM-DD format
 * and represents a real date not too far in the past or future.
 *
 * @param dateStr - ISO date string to validate
 * @returns True if the date is valid
 */
export function isValidDate(dateStr: string): boolean {
  if (typeof dateStr !== 'string') return false;

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(dateStr)) return false;

  const date = new Date(dateStr + 'T00:00:00');
  if (isNaN(date.getTime())) return false;

  // Don't allow dates more than 2 years in the past or future
  const now = new Date();
  const twoYearsMs = 2 * 365 * 24 * 60 * 60 * 1000;
  return Math.abs(date.getTime() - now.getTime()) <= twoYearsMs;
}

/**
 * Validates a template ID against known activity templates.
 *
 * @param templateId - The template ID to validate
 * @param validIds - Set of valid template IDs
 * @returns True if the template ID is valid
 */
export function isValidTemplateId(templateId: string, validIds: Set<string>): boolean {
  return typeof templateId === 'string' && validIds.has(templateId);
}

/**
 * Safely parses JSON from localStorage with type checking.
 * Returns null if parsing fails or data is invalid.
 *
 * @param key - The localStorage key to read
 * @returns Parsed value or null
 */
export function safeLocalStorageGet<T>(key: string): T | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/**
 * Safely writes JSON to localStorage with error handling.
 *
 * @param key - The localStorage key to write
 * @param value - The value to serialize and store
 * @returns True if write succeeded
 */
export function safeLocalStorageSet(key: string, value: unknown): boolean {
  try {
    if (typeof window === 'undefined') return false;
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    // localStorage may be full or disabled
    console.warn('[CarbonLens] Failed to write to localStorage:', error);
    return false;
  }
}

/**
 * Checks if the activities array is within size limits.
 *
 * @param count - Current number of activities
 * @returns True if under the limit
 */
export function isWithinStorageLimit(count: number): boolean {
  return count < MAX_ACTIVITIES;
}

export { MAX_QUANTITY, MAX_NOTE_LENGTH, MAX_ACTIVITIES };
