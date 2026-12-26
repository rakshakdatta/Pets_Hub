export const TIME_ZONE = "Asia/Kolkata";
const DAY_MS = 86400000;
/** Calendar dates are stored as UTC midnight in a MySQL DATE, never local timestamps. */
export function parseDate(value: string): Date {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value))
        throw new Error("Use a valid calendar date.");
    const d = new Date(`${value}T00:00:00.000Z`);
    if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== value || value < "1900-01-01" || value > "2200-12-31") {
        throw new Error("Use a date between 1900 and 2200.");
    }
    return d;
}
export function indiaDate(now = new Date()): string {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
    const p = (key: string) => parts.find(x => x.type === key)!.value;
    return `${p("year")}-${p("month")}-${p("day")}`;
}
export function dateInput(d: Date | null | undefined): string { return d ? d.toISOString().slice(0, 10) : ""; }
export function indiaTime(now = new Date()): string {
    return new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now);
}
export function formatDate(d: Date | null | undefined): string {
    if (!d)
        return "Awaiting confirmation";
    return dateInput(d).split("-").reverse().join("-");
}
export function addDays(date: Date, days: number): Date {
    if (!Number.isInteger(days) || days < 1 || days > 110000)
        throw new Error("Invalid day offset.");
    return parseDate(new Date(date.getTime() + days * DAY_MS).toISOString().slice(0, 10));
}
/** Keep original cadence and skip missed occurrences, rather than producing a backlog. */
export function nextOccurrence(due: Date, every: number, completed = new Date()): Date {
    if (!Number.isInteger(every) || every < 1 || every > 3650)
        throw new Error("Repeat must be 1–3650 days.");
    const today = parseDate(indiaDate(completed));
    const elapsed = Math.floor((today.getTime() - due.getTime()) / DAY_MS);
    return addDays(due, Math.max(1, Math.floor(elapsed / every) + 1) * every);
}
