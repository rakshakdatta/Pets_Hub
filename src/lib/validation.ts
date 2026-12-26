import { indiaDate, parseDate } from "./dates.ts";
export const SPECIES = ["DOG", "CAT", "BIRD", "FISH", "HAMSTER", "RABBIT"] as const;
export type SpeciesName = typeof SPECIES[number];
export function text(value: unknown, label: string, min = 1, max = 160): string {
    if (typeof value !== "string")
        throw new Error(`${label} is required.`);
    const s = value.trim();
    if (s.length < min || s.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(s))
        throw new Error(`${label} must be ${min}–${max} characters.`);
    return s;
}
export function optionalText(value: unknown, label: string, max = 1000) { return value === null || value === undefined || value === "" ? null : text(value, label, 0, max) || null; }
export function email(value: unknown): string {
    const s = text(value, "Email", 3, 254).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s))
        throw new Error("Enter a valid email address.");
    return s;
}
export function password(value: unknown): string {
    if (typeof value !== "string" || value.length < 8 || new TextEncoder().encode(value).length > 72 || !/[A-Z]/.test(value) || !/[a-z]/.test(value) || !/[0-9]/.test(value) || !/[^A-Za-z0-9\s]/.test(value))
        throw new Error("Use at least 8 characters, including an uppercase letter, lowercase letter, digit and special character (maximum 72 UTF-8 bytes).");
    return value;
}
/** Existing accounts keep working even if they predate the new signup policy. */
export function loginPassword(value: unknown): string {
    if (typeof value !== "string" || !value || new TextEncoder().encode(value).length > 72)
        throw new Error("Enter your password.");
    return value;
}
export function clockTime(value: unknown): string | null {
    if (value === "" || value == null)
        return null;
    if (typeof value !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value))
        throw new Error("Use a valid time in HH:mm format.");
    return value;
}
export function species(value: unknown): SpeciesName {
    if (!SPECIES.includes(value as SpeciesName))
        throw new Error("Choose a supported species.");
    return value as SpeciesName;
}
export function optionalDate(value: unknown): Date | null {
    return !value ? null : parseDate(text(value, "Date", 10, 10));
}
export function birthDate(value: unknown): Date | null {
    const d = optionalDate(value);
    if (d && d > parseDate(indiaDate()))
        throw new Error("Birth date cannot be in the future.");
    return d;
}
export function interval(value: unknown): number | null {
    if (value === null || value === "" || value === undefined)
        return null;
    const s = String(value);
    const n = Number(s);
    if (!/^\d+$/.test(s) || !Number.isInteger(n) || n < 1 || n > 3650)
        throw new Error("Repeat must be a whole number between 1 and 3650 days.");
    return n;
}
export function coordinate(value: unknown, lat: boolean): number {
    if (typeof value !== "number" || !Number.isFinite(value) || Math.abs(value) > (lat ? 90 : 180))
        throw new Error("Invalid coordinates.");
    return value;
}
