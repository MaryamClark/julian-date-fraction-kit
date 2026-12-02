"use strict";

/**
 * Julian Date Fraction Parser
 *
 * A Julian Date (JD) is a continuous count of days since noon UTC on
 * 1 January 4713 BC (proleptic Julian calendar). Astronomers frequently keep
 * a timestamp as a single double-precision float: the integer part is the
 * day, the fractional part is the fraction of a day elapsed since noon.
 *
 * This module splits such a float into a day number and a time-of-day in
 * seconds, without ever rounding through a wall clock. The split is done with
 * plain arithmetic so that it is exact for the values a double can actually
 * represent.
 *
 * Design decision: the fractional part is measured from noon, matching the
 * JD convention. A value of .0 is noon, .5 is midnight. We do not re-base to
 * midnight, because every astronomical catalogue stores JD, and re-basing
 * would silently shift every value by twelve hours.
 */

/**
 * Error thrown for inputs that are not finite numbers.
 *
 * We use a dedicated class rather than TypeError so that callers can catch
 * parsing problems without accidentally swallowing unrelated type errors.
 */
export class JulianDateError extends Error {
  constructor(message) {
    super(message);
    this.name = "JulianDateError";
  }
}

const SECONDS_PER_DAY = 86400;

/**
 * Parse a continuous Julian date float into its day and time-of-day parts.
 *
 * The returned `day` is the integer part of the input, i.e. the Julian Day
 * Number at noon. The returned `secondsOfDay` is the fraction of the day
 * elapsed since noon, scaled to seconds in [0, 86400).
 *
 * The split is computed as `value - day`, which for IEEE-754 doubles is the
 * exact fractional remainder of the representable value. We deliberately do
 * not compute `value % 1`: for negative inputs the remainder operator returns
 * a negative fraction, which would make `secondsOfDay` negative and break the
 * invariant that time-of-day is non-negative. Using `value - Math.floor(value)`
 * gives a fraction in [0, 1) for every finite input.
 *
 * @param {number} value Continuous Julian date (e.g. 2451545.0 for J2000).
 * @returns {{ day: number, secondsOfDay: number }}
 * @throws {JulianDateError} If `value` is not a finite number.
 */
export function parseJulianDate(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new JulianDateError(
      `Julian date must be a finite number, received ${describe(value)}`
    );
  }

  const day = Math.floor(value);
  const fraction = value - day;
  const secondsOfDay = fraction * SECONDS_PER_DAY;

  return { day, secondsOfDay };
}

/**
 * Render a value for an error message without assuming it has a useful
 * `toString`. Symbols throw on string coercion, so we special-case them.
 */
function describe(value) {
  if (typeof value === "symbol") {
    return value.toString();
  }
  if (typeof value === "string") {
    return JSON.stringify(value);
  }
  return String(value);
}
