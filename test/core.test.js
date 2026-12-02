"use strict";

import { test } from "node:test";
import assert from "node:assert/strict";

import { parseJulianDate, JulianDateError } from "../src/index.js";

// A tolerance for float comparisons. The split is exact for the values we
// construct below, but secondsOfDay is a product of a float and 86400, so a
// small epsilon keeps the tests honest without hiding real errors.
const EPS = 1e-9;

function assertClose(actual, expected, message) {
  assert.ok(
    Math.abs(actual - expected) < EPS,
    message ?? `expected ${actual} to be within ${EPS} of ${expected}`
  );
}

test("splits an integer Julian date into a whole day and zero seconds", () => {
  const result = parseJulianDate(2451545.0);
  assert.equal(result.day, 2451545);
  assertClose(result.secondsOfDay, 0);
});

test("maps a half-day fraction to noon plus 43200 seconds", () => {
  // 0.5 of a day after noon is midnight, 43200 seconds later.
  const result = parseJulianDate(2451545.5);
  assert.equal(result.day, 2451545);
  assertClose(result.secondsOfDay, 43200);
});

test("maps the largest fraction below one to just under a full day", () => {
  const value = 2451545.999999;
  const result = parseJulianDate(value);
  assert.equal(result.day, 2451545);
  assertClose(result.secondsOfDay, (value - 2451545) * 86400);
});

test("uses floor for negative values so secondsOfDay stays non-negative", () => {
  // -1.25 is one and a quarter days before the epoch. The integer part is
  // -2, leaving 0.75 of a day since noon.
  const result = parseJulianDate(-1.25);
  assert.equal(result.day, -2);
  assertClose(result.secondsOfDay, 0.75 * 86400);
});

test("keeps a negative integer as its own day with zero seconds", () => {
  const result = parseJulianDate(-3);
  assert.equal(result.day, -3);
  assertClose(result.secondsOfDay, 0);
});

test("rejects NaN", () => {
  assert.throws(() => parseJulianDate(NaN), JulianDateError);
});

test("rejects positive infinity", () => {
  assert.throws(() => parseJulianDate(Infinity), JulianDateError);
});

test("rejects negative infinity", () => {
  assert.throws(() => parseJulianDate(-Infinity), JulianDateError);
});

test("rejects non-number inputs", () => {
  assert.throws(() => parseJulianDate("2451545.0"), JulianDateError);
  assert.throws(() => parseJulianDate(null), JulianDateError);
  assert.throws(() => parseJulianDate(undefined), JulianDateError);
  assert.throws(() => parseJulianDate({}), JulianDateError);
});

test("the thrown error carries the JulianDateError name", () => {
  try {
    parseJulianDate(NaN);
    assert.fail("expected parseJulianDate to throw");
  } catch (err) {
    assert.ok(err instanceof JulianDateError);
    assert.equal(err.name, "JulianDateError");
  }
});

test("round-trips a day and seconds back to the original value", () => {
  const original = 2451545.25;
  const { day, secondsOfDay } = parseJulianDate(original);
  const rebuilt = day + secondsOfDay / 86400;
  assertClose(rebuilt, original);
});
