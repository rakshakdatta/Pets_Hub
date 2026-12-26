import { text } from "./validation.ts";
import { indiaDate, parseDate } from "./dates.ts";
export function numberValue(value: unknown, label: string, allowZero = false): number | null {
    if (value === "" || value == null)
        return null;
    if (typeof value !== "string" && typeof value !== "number")
        throw new Error(`Invalid ${label}.`);
    const n = Number(value);
    if (!Number.isFinite(n) || n < (allowZero ? 0 : .01) || n > 1000000 || Math.abs(Math.round(n * 100) - n * 100) > .00001)
        throw new Error(`${label} must be ${allowZero ? "zero or " : ""}positive, with up to two decimal places.`);
    return n;
}
export function choice(value: unknown, values: readonly string[], label: string): string {
    if (typeof value !== "string" || !values.includes(value))
        throw new Error(`Choose a valid ${label}.`);
    return value;
}
export function observedAt(value: unknown, now = new Date()): Date {
    if (value === "" || value == null)
        return now;
    const s = text(value, "Observation time", 16, 16);
    if (!/^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/.test(s))
        throw new Error("Use a valid local date and time.");
    parseDate(s.slice(0, 10));
    const d = new Date(`${s}:00+05:30`);
    if (d.getTime() > now.getTime() + 60000)
        throw new Error("An actual activity cannot be recorded in the future.");
    return d;
}
export function productUrl(value: unknown): string {
    let url: URL;
    try {
        url = new URL(text(value, "Product link", 1, 2000));
    }
    catch {
        throw new Error("Enter a valid HTTPS shopping link.");
    }
    if (url.protocol !== "https:" || url.username || url.password)
        throw new Error("Use an HTTPS shopping link without embedded credentials.");
    return url.href;
}
export function stockEstimate(remaining: number, daily: number | null, lowDays = 3, now = new Date()) {
    if (!daily || !Number.isFinite(daily) || daily <= 0)
        return { days: null, runOutDate: null, low: remaining === 0 };
    const days = Math.floor(remaining / daily);
    const date = parseDate(indiaDate(now));
    date.setUTCDate(date.getUTCDate() + days);
    return { days, runOutDate: date.toISOString().slice(0, 10), low: days <= lowDays };
}
export function csvCell(value: unknown): string {
    let s = value == null ? "" : String(value);
    if (/^[\s]*[=+@-]/.test(s))
        s = `'${s}`; // Prevent spreadsheet formula execution.
    return `"${s.replaceAll('"', '""')}"`;
}
