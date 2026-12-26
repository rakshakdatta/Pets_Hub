export function splitPortions(total: number | null, count: number): (number | null)[] {
    if (!Number.isInteger(count) || count < 1 || count > 6)
        throw new Error("Choose one to six meal slots.");
    if (total == null)
        return Array(count).fill(null);
    if (!Number.isFinite(total) || total <= 0)
        return Array(count).fill(null);
    const cents = Math.round(total * 100), base = Math.floor(cents / count), remainder = cents % count;
    return Array.from({ length: count }, (_, i) => (base + (i < remainder ? 1 : 0)) / 100);
}
