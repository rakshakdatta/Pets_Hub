import test from "node:test";
import assert from "node:assert/strict";
import { parseDate, indiaDate, formatDate, addDays, nextOccurrence } from "../src/lib/dates.ts";
test("valid leap date and Indian display", () => { assert.equal(formatDate(parseDate("2024-02-29")), "29-02-2024"); });
test("invalid or normalized calendar dates are rejected", () => {
    for (const s of ["2023-02-29", "2024-04-31", "2024-1-01", "2024-00-10", "1899-01-01", "2201-01-01", "no"])
        assert.throws(() => parseDate(s));
});
test("India rolls over at 18:30 UTC, independently of host timezone", () => { assert.equal(indiaDate(new Date("2026-12-31T18:29:59Z")), "2026-12-31"); assert.equal(indiaDate(new Date("2026-12-31T18:30:00Z")), "2027-01-01"); });
test("day arithmetic crosses month and year boundaries", () => { assert.equal(formatDate(addDays(parseDate("2024-02-28"), 2)), "01-03-2024"); assert.equal(formatDate(addDays(parseDate("2026-12-31"), 1)), "01-01-2027"); });
test("repeat preserves cadence and skips overdue occurrences", () => { assert.equal(formatDate(nextOccurrence(parseDate("2026-01-01"), 7, new Date("2026-01-25T00:00Z"))), "29-01-2026"); });
test("completion on occurrence date moves to the next date", () => { assert.equal(formatDate(nextOccurrence(parseDate("2026-01-01"), 7, new Date("2026-01-08T00:00Z"))), "15-01-2026"); });
test("early completion preserves original cadence", () => { assert.equal(formatDate(nextOccurrence(parseDate("2026-02-01"), 7, new Date("2026-01-01T00:00Z"))), "08-02-2026"); });
test("invalid repeat values rejected", () => {
    for (const n of [0, -1, 1.5, 3651, NaN])
        assert.throws(() => nextOccurrence(parseDate("2026-01-01"), n));
});
