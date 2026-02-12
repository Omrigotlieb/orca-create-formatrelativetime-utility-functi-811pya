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
  _date: Date | number | string,
  _options?: FormatRelativeTimeOptions,
): string {
  // TODO: implement
  throw new Error('Not implemented');
}
