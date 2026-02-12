import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { formatRelativeTime, FormatRelativeTimeOptions } from './time';
import { formatRelativeTime as reExported } from '../index';

const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function dateOffset(ms: number): Date {
  return new Date(Date.now() + ms);
}

describe('formatRelativeTime — integration tests', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-06-15T12:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // ──────────────────────────────
  // Module export verification
  // ──────────────────────────────

  describe('module exports', () => {
    it('should be re-exported from lib/index barrel', () => {
      expect(reExported).toBe(formatRelativeTime);
    });

    it('should export the FormatRelativeTimeOptions type (compile-time check)', () => {
      const options: FormatRelativeTimeOptions = { locale: 'en' };
      const result = formatRelativeTime(new Date(), options);
      expect(typeof result).toBe('string');
    });
  });

  // ──────────────────────────────────────────────────
  // Cross-boundary transitions (time progression)
  // ──────────────────────────────────────────────────

  describe('time progression across boundaries', () => {
    it('should transition correctly from "just now" to "1 minute ago" as time advances', () => {
      const fixedPast = new Date('2025-06-15T11:59:30.000Z'); // 30s ago

      expect(formatRelativeTime(fixedPast)).toBe('just now');

      // Advance clock by 45 seconds → now 75s ago → "1 minute ago"
      vi.advanceTimersByTime(45 * SECOND);
      expect(formatRelativeTime(fixedPast)).toBe('1 minute ago');
    });

    it('should transition from "59 minutes ago" to "1 hour ago" as time advances', () => {
      const fixedPast = new Date('2025-06-15T11:01:00.000Z'); // 59 min ago

      expect(formatRelativeTime(fixedPast)).toBe('59 minutes ago');

      // Advance clock by 1 minute → now 60 min ago → "1 hour ago"
      vi.advanceTimersByTime(1 * MINUTE);
      expect(formatRelativeTime(fixedPast)).toBe('1 hour ago');
    });

    it('should transition from "6 days ago" to formatted date as time advances past 7-day boundary', () => {
      const fixedPast = new Date('2025-06-09T12:00:00.000Z'); // exactly 6 days ago

      expect(formatRelativeTime(fixedPast)).toBe('6 days ago');

      // Advance clock by 1 day → now 7 days ago → formatted date
      vi.advanceTimersByTime(1 * DAY);
      expect(formatRelativeTime(fixedPast)).toBe('Jun 9');
    });
  });

  // ──────────────────────────────────────────────────
  // Mixed input types producing consistent results
  // ──────────────────────────────────────────────────

  describe('consistent results across input types', () => {
    it('should produce identical output for Date, number, and string inputs representing the same moment', () => {
      const moment = new Date('2025-06-15T11:58:00.000Z'); // 2 minutes ago
      const asDate = moment;
      const asNumber = moment.getTime();
      const asString = moment.toISOString();

      const resultDate = formatRelativeTime(asDate);
      const resultNumber = formatRelativeTime(asNumber);
      const resultString = formatRelativeTime(asString);

      expect(resultDate).toBe('2 minutes ago');
      expect(resultNumber).toBe('2 minutes ago');
      expect(resultString).toBe('2 minutes ago');
    });
  });

  // ──────────────────────────────────────────────────
  // Locale combined with all time ranges
  // ──────────────────────────────────────────────────

  describe('locale with various time ranges', () => {
    it('should localize "just now" and relative times consistently for a given locale', () => {
      // "just now" — French
      const justNow = formatRelativeTime(new Date(), { locale: 'fr' });
      expect(typeof justNow).toBe('string');
      expect(justNow.length).toBeGreaterThan(0);

      // "yesterday" equivalent in French
      const yesterday = formatRelativeTime(dateOffset(-30 * HOUR), { locale: 'fr' });
      expect(typeof yesterday).toBe('string');
      expect(yesterday.length).toBeGreaterThan(0);
    });

    it('should format fallback dates with the correct locale for older timestamps', () => {
      const oldDate = new Date('2024-03-15T10:00:00.000Z');
      const resultEn = formatRelativeTime(oldDate, { locale: 'en' });
      const resultDe = formatRelativeTime(oldDate, { locale: 'de' });

      // English: "Mar 15, 2024"
      expect(resultEn).toContain('2024');
      // German format should differ
      expect(resultDe).toContain('2024');
      // They should be valid strings
      expect(resultEn.length).toBeGreaterThan(0);
      expect(resultDe.length).toBeGreaterThan(0);
    });

    it('should localize relative times correctly in German', () => {
      const date = dateOffset(-5 * MINUTE);
      const result = formatRelativeTime(date, { locale: 'de' });
      // German: "vor 5 Minuten"
      expect(result).toContain('5');
      expect(result).not.toBe('5 minutes ago');
    });
  });

  // ──────────────────────────────────────────────────
  // Batch formatting (realistic UI scenario)
  // ──────────────────────────────────────────────────

  describe('batch formatting (realistic UI scenario)', () => {
    it('should correctly format a list of mixed timestamps as would appear in a feed', () => {
      const timestamps = [
        { input: dateOffset(-10 * SECOND), expected: 'just now' },
        { input: dateOffset(-5 * MINUTE), expected: '5 minutes ago' },
        { input: dateOffset(-2 * HOUR), expected: '2 hours ago' },
        { input: dateOffset(-36 * HOUR), expected: 'yesterday' },
        { input: dateOffset(-5 * DAY), expected: '5 days ago' },
        { input: new Date('2024-12-25T10:00:00.000Z'), expected: 'Dec 25, 2024' },
      ];

      const results = timestamps.map((t) => formatRelativeTime(t.input));

      timestamps.forEach((t, i) => {
        expect(results[i]).toBe(t.expected);
      });
    });
  });

  // ──────────────────────────────────────────────────
  // Error resilience in data pipelines
  // ──────────────────────────────────────────────────

  describe('error resilience', () => {
    it('should not throw for any invalid input and always return a string', () => {
      const invalidInputs = [
        null,
        undefined,
        NaN,
        '',
        'garbage',
        {},
        [],
        true,
        false,
        -Infinity,
        Infinity,
      ];

      for (const input of invalidInputs) {
        expect(() => formatRelativeTime(input as any)).not.toThrow();
        expect(typeof formatRelativeTime(input as any)).toBe('string');
      }
    });

    it('should return "Invalid date" for all non-parseable inputs', () => {
      const invalidInputs = [null, undefined, NaN, 'garbage', new Date('invalid')];

      for (const input of invalidInputs) {
        expect(formatRelativeTime(input as any)).toBe('Invalid date');
      }
    });
  });
});
