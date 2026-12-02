"use strict";

/**
 * julian-date-fraction-kit
 *
 * Public entry point. Re-exports the parser and the structural error type so
 * that consumers only need a single import path.
 */

export { parseJulianDate, JulianDateError } from "./core.js";
