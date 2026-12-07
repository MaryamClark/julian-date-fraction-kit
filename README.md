# julian-date-fraction-kit

Splits a continuous Julian date float into a whole-day number and a time-of-day in seconds.

```js
import { parseJulianDate } from "julian-date-fraction-kit";

const { day, secondsOfDay } = parseJulianDate(2451545.5);
// day === 2451545
// secondsOfDay === 43200
```

## Why this exists

Astronomical data is full of Julian dates stored as a single double-precision
float: the integer part is the day number, the fraction is the elapsed part of
a day. Code that needs to display, compare, or schedule on those timestamps
constantly re-implements the same split, and usually gets one of two things
wrong.

The first mistake is using `value % 1` to get the fraction. That returns a
negative fraction for negative inputs, so a Julian date before the epoch
yields a negative time-of-day and breaks any invariant you built on top of it.
The second is re-basing the fraction to midnight, which shifts every value by
twelve hours relative to the JD convention.

This library makes one decision and states it plainly: the fraction is measured
from noon, because that is what a Julian date means. The day is `Math.floor(value)`,
so the time-of-day is always in `[0, 86400)` seconds, for negative values too.

## The awkward edge

Julian dates near the representable limit lose precision in the fraction. A
double has about 15–16 significant decimal digits, so a value like
`2451545.000000001` cannot actually store that last nanosecond — the fraction
is already quantised by the time it reaches this function. We do not paper over
that; `secondsOfDay` is the exact scaled remainder of whatever float you pass
in, which is the best a `number` can offer.

## API

### `parseJulianDate(value: number): { day: number, secondsOfDay: number }`

Returns the integer day and the seconds since noon. Throws `JulianDateError`
if `value` is not a finite number.

### `JulianDateError`

Error subclass thrown for non-finite or non-numeric input. Its `name` is
`"JulianDateError"`.

## Performance

The window keeps a bounded buffer, so `push` is constant time and memory does not
grow with the length of the stream. `peak` and `trough` are linear in the window
size, which is the trade that keeps `push` cheap.

