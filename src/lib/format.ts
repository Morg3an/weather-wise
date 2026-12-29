const MISSING = "–";

/** Whole number with its unit, or a dash when the value is missing. */
export function formatNumber(value: number | null, unit: string) {
  return value === null ? MISSING : `${Math.round(value)}${unit}`;
}

/** Date in the city's own timezone, or in UTC when the offset is missing. */
export function formatDate(
  timestamp: number | null,
  timezoneOffset: number | null,
  options: Intl.DateTimeFormatOptions
) {
  if (timestamp === null) return MISSING;
  // Shift to the city's clock, then format as UTC so the visitor's timezone never applies.
  return new Date((timestamp + (timezoneOffset ?? 0)) * 1000).toLocaleDateString(
    "en-US",
    { ...options, timeZone: "UTC" }
  );
}
