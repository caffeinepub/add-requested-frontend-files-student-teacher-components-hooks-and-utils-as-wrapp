/**
 * Converts a bigint nanosecond timestamp to a JavaScript Date object
 */
export function nanoToDate(nanoTimestamp: bigint): Date {
  return new Date(Number(nanoTimestamp) / 1000000);
}

/**
 * Formats a bigint nanosecond timestamp as a localized date string
 */
export function formatDate(
  nanoTimestamp: bigint,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = nanoToDate(nanoTimestamp);
  return date.toLocaleDateString("en-US", options);
}

/**
 * Formats a bigint nanosecond timestamp as a localized date and time string
 */
export function formatDateTime(
  nanoTimestamp: bigint,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = nanoToDate(nanoTimestamp);
  const defaultOptions: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    ...options,
  };
  return date.toLocaleString("en-US", defaultOptions);
}

/**
 * Formats a bigint nanosecond timestamp as a localized time string
 */
export function formatTime(
  nanoTimestamp: bigint,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = nanoToDate(nanoTimestamp);
  const defaultOptions: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
    ...options,
  };
  return date.toLocaleTimeString("en-US", defaultOptions);
}

/**
 * Converts a JavaScript Date to a bigint nanosecond timestamp
 */
export function dateToNano(date: Date): bigint {
  return BigInt(date.getTime() * 1000000);
}
