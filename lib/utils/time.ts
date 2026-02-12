/**
 * Options for formatRelativeTime.
 */
export interface FormatRelativeTimeOptions {
  /** BCP 47 locale string (e.g., "en", "fr", "de"). Defaults to "en". */
  locale?: string;
}

/**
 * Converts a timestamp to a human-readable relative time string.
 *
 * @param date - The date to format (Date object, Unix timestamp in ms, or ISO string)
 * @param options - Optional configuration including locale
 * @returns A human-readable relative time string
 *
 * @example
 * ```ts
 * formatRelativeTime(new Date()) // "just now"
 * formatRelativeTime(Date.now() - 120_000) // "2 minutes ago"
 * formatRelativeTime(Date.now() + 300_000) // "in 5 minutes"
 * ```
 */
export function formatRelativeTime(
  date: Date | number | string,
  options?: FormatRelativeTimeOptions,
): string {
  const locale = options?.locale ?? 'en';

  const parsed = toDate(date);
  if (parsed === null) return 'Invalid date';

  const now = Date.now();
  const diffMs = parsed.getTime() - now;
  const absDiffMs = Math.abs(diffMs);
  const isFuture = diffMs > 0;

  const SECOND = 1_000;
  const MINUTE = 60 * SECOND;
  const HOUR = 60 * MINUTE;
  const DAY = 24 * HOUR;

  // < 60 seconds: "just now"
  if (absDiffMs < MINUTE) {
    return 'just now';
  }

  // Use Intl.RelativeTimeFormat for locale-aware relative strings
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'always', style: 'long' });

  // 1–59 minutes
  if (absDiffMs < HOUR) {
    const minutes = Math.floor(absDiffMs / MINUTE);
    return isFuture ? rtf.format(minutes, 'minute') : rtf.format(-minutes, 'minute');
  }

  // 1–23 hours
  if (absDiffMs < DAY) {
    const hours = Math.floor(absDiffMs / HOUR);
    return isFuture ? rtf.format(hours, 'hour') : rtf.format(-hours, 'hour');
  }

  // 1 day (24–47h): "yesterday" / "tomorrow"
  if (absDiffMs < 2 * DAY) {
    const rtfAuto = new Intl.RelativeTimeFormat(locale, { numeric: 'auto', style: 'long' });
    return isFuture ? rtfAuto.format(1, 'day') : rtfAuto.format(-1, 'day');
  }

  // 2–6 days
  if (absDiffMs < 7 * DAY) {
    const days = Math.floor(absDiffMs / DAY);
    return isFuture ? rtf.format(days, 'day') : rtf.format(-days, 'day');
  }

  // >= 7 days: formatted calendar date
  return formatCalendarDate(parsed, locale, new Date(now));
}

function toDate(input: unknown): Date | null {
  if (input == null) return null;

  if (input instanceof Date) {
    return isNaN(input.getTime()) ? null : input;
  }

  if (typeof input === 'number') {
    if (!isFinite(input) || isNaN(input)) return null;
    return new Date(input);
  }

  if (typeof input === 'string') {
    if (input === '') return null;
    const d = new Date(input);
    return isNaN(d.getTime()) ? null : d;
  }

  return null;
}

function formatCalendarDate(date: Date, locale: string, now: Date): string {
  const sameYear = date.getFullYear() === now.getFullYear();

  const dtfOptions: Intl.DateTimeFormatOptions = sameYear
    ? { month: 'short', day: 'numeric' }
    : { month: 'short', day: 'numeric', year: 'numeric' };

  return new Intl.DateTimeFormat(locale, dtfOptions).format(date);
}
