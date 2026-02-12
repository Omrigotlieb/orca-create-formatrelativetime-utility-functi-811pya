import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { formatRelativeTime } from './time';

/**
 * Helper to create a Date offset from "now" by a given number of milliseconds.
 * Negative values = past, positive values = future.
 */
function dateOffset(ms: number): Date {
  return new Date(Date.now() + ms);
}

const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

describe('formatRelativeTime', () => {
  // Fix "now" so tests are deterministic
  beforeEach(() => {
    vi.useFakeTimers();
    // Set a fixed "now": 2025-06-15T12:00:00.000Z (a Sunday)
    vi.setSystemTime(new Date('2025-06-15T12:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // ──────────────────────────────────────────────
  // Story 1: Recent Activity Display (Past Times)
  // ──────────────────────────────────────────────

  describe('past times — seconds', () => {
    it('should return "just now" when the timestamp is less than 60 seconds ago', () => {
      const date = dateOffset(-30 * SECOND);
      expect(formatRelativeTime(date)).toBe('just now');
    });

    it('should return "just now" when the timestamp is exactly 0 seconds ago', () => {
      expect(formatRelativeTime(new Date())).toBe('just now');
    });

    it('should return "just now" when the timestamp is 59 seconds ago', () => {
      const date = dateOffset(-59 * SECOND);
      expect(formatRelativeTime(date)).toBe('just now');
    });
  });

  describe('past times — minutes', () => {
    it('should return "1 minute ago" when the timestamp is exactly 1 minute ago', () => {
      const date = dateOffset(-1 * MINUTE);
      expect(formatRelativeTime(date)).toBe('1 minute ago');
    });

    it('should return "2 minutes ago" when the timestamp is exactly 2 minutes ago', () => {
      const date = dateOffset(-2 * MINUTE);
      expect(formatRelativeTime(date)).toBe('2 minutes ago');
    });

    it('should return "59 minutes ago" when the timestamp is 59 minutes ago', () => {
      const date = dateOffset(-59 * MINUTE);
      expect(formatRelativeTime(date)).toBe('59 minutes ago');
    });
  });

  describe('past times — hours', () => {
    it('should return "1 hour ago" when the timestamp is exactly 1 hour ago', () => {
      const date = dateOffset(-1 * HOUR);
      expect(formatRelativeTime(date)).toBe('1 hour ago');
    });

    it('should return "3 hours ago" when the timestamp is exactly 3 hours ago', () => {
      const date = dateOffset(-3 * HOUR);
      expect(formatRelativeTime(date)).toBe('3 hours ago');
    });

    it('should return "23 hours ago" when the timestamp is 23 hours ago', () => {
      const date = dateOffset(-23 * HOUR);
      expect(formatRelativeTime(date)).toBe('23 hours ago');
    });
  });

  describe('past times — days', () => {
    it('should return "yesterday" when the timestamp is between 24 and 48 hours ago', () => {
      const date = dateOffset(-30 * HOUR);
      expect(formatRelativeTime(date)).toBe('yesterday');
    });

    it('should return "yesterday" when the timestamp is exactly 24 hours ago', () => {
      const date = dateOffset(-24 * HOUR);
      expect(formatRelativeTime(date)).toBe('yesterday');
    });

    it('should return "2 days ago" when the timestamp is exactly 2 days ago', () => {
      const date = dateOffset(-2 * DAY);
      expect(formatRelativeTime(date)).toBe('2 days ago');
    });

    it('should return "6 days ago" when the timestamp is 6 days ago', () => {
      const date = dateOffset(-6 * DAY);
      expect(formatRelativeTime(date)).toBe('6 days ago');
    });
  });

  // ─────────────────────────────
  // Story 2: Older Date Fallback
  // ─────────────────────────────

  describe('past times — older than 7 days (formatted date fallback)', () => {
    it('should return a formatted date when the timestamp is exactly 7 days ago', () => {
      // 7 days before 2025-06-15 → June 8
      const date = dateOffset(-7 * DAY);
      expect(formatRelativeTime(date)).toBe('Jun 8');
    });

    it('should return a formatted date when the timestamp is 30 days ago', () => {
      // 30 days before 2025-06-15 → May 16
      const date = dateOffset(-30 * DAY);
      expect(formatRelativeTime(date)).toBe('May 16');
    });

    it('should include the year when the timestamp is from a prior calendar year', () => {
      const date = new Date('2024-01-15T10:00:00.000Z');
      expect(formatRelativeTime(date)).toBe('Jan 15, 2024');
    });

    it('should include the year for dates from two years ago', () => {
      const date = new Date('2023-12-25T10:00:00.000Z');
      expect(formatRelativeTime(date)).toBe('Dec 25, 2023');
    });
  });

  // ──────────────────────────
  // Story 3: Future Date Support
  // ──────────────────────────

  describe('future times — seconds', () => {
    it('should return "just now" when the timestamp is less than 60 seconds in the future', () => {
      const date = dateOffset(30 * SECOND);
      expect(formatRelativeTime(date)).toBe('just now');
    });
  });

  describe('future times — minutes', () => {
    it('should return "in 1 minute" when the timestamp is exactly 1 minute in the future', () => {
      const date = dateOffset(1 * MINUTE);
      expect(formatRelativeTime(date)).toBe('in 1 minute');
    });

    it('should return "in 5 minutes" when the timestamp is exactly 5 minutes in the future', () => {
      const date = dateOffset(5 * MINUTE);
      expect(formatRelativeTime(date)).toBe('in 5 minutes');
    });
  });

  describe('future times — hours', () => {
    it('should return "in 1 hour" when the timestamp is exactly 1 hour in the future', () => {
      const date = dateOffset(1 * HOUR);
      expect(formatRelativeTime(date)).toBe('in 1 hour');
    });

    it('should return "in 3 hours" when the timestamp is exactly 3 hours in the future', () => {
      const date = dateOffset(3 * HOUR);
      expect(formatRelativeTime(date)).toBe('in 3 hours');
    });
  });

  describe('future times — days', () => {
    it('should return "tomorrow" when the timestamp is between 24 and 48 hours in the future', () => {
      const date = dateOffset(30 * HOUR);
      expect(formatRelativeTime(date)).toBe('tomorrow');
    });

    it('should return "tomorrow" when the timestamp is exactly 24 hours in the future', () => {
      const date = dateOffset(24 * HOUR);
      expect(formatRelativeTime(date)).toBe('tomorrow');
    });

    it('should return "in 3 days" when the timestamp is 3 days in the future', () => {
      const date = dateOffset(3 * DAY);
      expect(formatRelativeTime(date)).toBe('in 3 days');
    });
  });

  describe('future times — older than 7 days (formatted date fallback)', () => {
    it('should return a formatted date when the timestamp is more than 7 days in the future', () => {
      // 10 days after 2025-06-15 → June 25
      const date = dateOffset(10 * DAY);
      expect(formatRelativeTime(date)).toBe('Jun 25');
    });

    it('should include the year when the future date is in a different calendar year', () => {
      const date = new Date('2026-03-10T10:00:00.000Z');
      expect(formatRelativeTime(date)).toBe('Mar 10, 2026');
    });
  });

  // ──────────────────────────────
  // Input type acceptance
  // ──────────────────────────────

  describe('input types', () => {
    it('should accept a Date object', () => {
      const date = new Date();
      expect(formatRelativeTime(date)).toBe('just now');
    });

    it('should accept a Unix timestamp in milliseconds (number)', () => {
      const timestamp = Date.now() - 2 * MINUTE;
      expect(formatRelativeTime(timestamp)).toBe('2 minutes ago');
    });

    it('should accept an ISO 8601 date string', () => {
      // Current fake time is 2025-06-15T12:00:00.000Z
      const isoString = '2025-06-15T11:57:00.000Z'; // 3 minutes ago
      expect(formatRelativeTime(isoString)).toBe('3 minutes ago');
    });
  });

  // ──────────────────────────────
  // Edge cases & error handling
  // ──────────────────────────────

  describe('edge cases', () => {
    it('should return "Invalid date" when given null', () => {
      expect(formatRelativeTime(null as unknown as Date)).toBe('Invalid date');
    });

    it('should return "Invalid date" when given undefined', () => {
      expect(formatRelativeTime(undefined as unknown as Date)).toBe('Invalid date');
    });

    it('should return "Invalid date" when given an invalid date string', () => {
      expect(formatRelativeTime('not-a-date')).toBe('Invalid date');
    });

    it('should return "Invalid date" when given NaN', () => {
      expect(formatRelativeTime(NaN)).toBe('Invalid date');
    });

    it('should return "Invalid date" when given an invalid Date object', () => {
      expect(formatRelativeTime(new Date('invalid'))).toBe('Invalid date');
    });

    it('should return "Invalid date" when given an empty string', () => {
      expect(formatRelativeTime('')).toBe('Invalid date');
    });

    it('should return "Invalid date" when given Infinity', () => {
      expect(formatRelativeTime(Infinity)).toBe('Invalid date');
    });

    it('should return "Invalid date" when given -Infinity', () => {
      expect(formatRelativeTime(-Infinity)).toBe('Invalid date');
    });

    it('should handle the exact boundary between "just now" and "1 minute ago"', () => {
      const date = dateOffset(-60 * SECOND);
      expect(formatRelativeTime(date)).toBe('1 minute ago');
    });

    it('should handle the exact boundary between minutes and hours', () => {
      const date = dateOffset(-60 * MINUTE);
      expect(formatRelativeTime(date)).toBe('1 hour ago');
    });

    it('should handle the exact boundary between "yesterday" and "2 days ago"', () => {
      const date = dateOffset(-48 * HOUR);
      expect(formatRelativeTime(date)).toBe('2 days ago');
    });

    it('should handle the exact boundary between hours and "yesterday"', () => {
      const date = dateOffset(-24 * HOUR);
      expect(formatRelativeTime(date)).toBe('yesterday');
    });

    it('should handle the exact boundary between days and formatted date', () => {
      // 6 days + 23 hours + 59 minutes = still "6 days ago"
      const date = dateOffset(-(6 * DAY + 23 * HOUR + 59 * MINUTE));
      expect(formatRelativeTime(date)).toBe('6 days ago');
    });
  });

  // ──────────────────────────────────
  // Story 4: i18n / locale support
  // ──────────────────────────────────

  describe('locale support', () => {
    it('should return English relative time with locale "en"', () => {
      const date = dateOffset(-2 * HOUR);
      expect(formatRelativeTime(date, { locale: 'en' })).toBe('2 hours ago');
    });

    it('should return French relative time with locale "fr"', () => {
      const date = dateOffset(-2 * HOUR);
      const result = formatRelativeTime(date, { locale: 'fr' });
      // French: "il y a 2 heures"
      expect(result).toContain('2');
      expect(result).not.toBe('2 hours ago');
    });

    it('should default to English when no locale is provided', () => {
      const date = dateOffset(-5 * MINUTE);
      expect(formatRelativeTime(date)).toBe('5 minutes ago');
    });

    it('should format fallback dates according to locale', () => {
      // 30 days ago from 2025-06-15 → May 16
      const date = dateOffset(-30 * DAY);
      const resultEn = formatRelativeTime(date, { locale: 'en' });
      const resultFr = formatRelativeTime(date, { locale: 'fr' });
      // Both should be formatted dates but potentially in different formats
      expect(resultEn).toBeTruthy();
      expect(resultFr).toBeTruthy();
    });
  });
});
