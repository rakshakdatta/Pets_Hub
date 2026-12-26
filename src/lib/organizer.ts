import { db } from "./db.ts";
import { indiaDate, parseDate, addDays } from "./dates.ts";
import { optionalDate, optionalText, text } from "./validation.ts";
import { choice, numberValue, observedAt, productUrl, stockEstimate, csvCell } from "./organizer-validation.ts";
import { consumeStock } from "./stock.ts";
import { saveAsset } from "./assets.ts";
import type { DietPlan } from "./models.ts";
const assetInfo = { id: true, name: true, mime: true, size: true, kind: true, createdAt: true, recordId: true } as const;
export async function ownedPet(userId: string, petId: string) {
    const p = await db.pet.findFirst({ where: { id: petId, userId }, include: { breed: true } });
    if (!p)
        throw new Error("Pet not found.");
    return p;
}
export async function organizerData(userId: string, petId: string) {
    const pet = await ownedPet(userId, petId), today = indiaDate(), start = new Date(`${today}T00:00:00+05:30`), end = new Date(start.getTime() + 86400000);
    const [tasks, activities, stock, records, favourites] = await Promise.all([
        db.careTask.findMany({ where: { petId, OR: [{ completedAt: null, dueDate: { lte: addDays(parseDate(today), 1) } }, { completedAt: { gte: start, lt: end } }] }, include: { pet: { include: { breed: true } } }, orderBy: [{ dueDate: "asc" }, { dueTime: "asc" }] }),
        db.activityLog.findMany({ where: { petId }, orderBy: { happenedAt: "desc" }, take: 1000 }),
        db.foodStock.findMany({ where: { petId }, orderBy: { createdAt: "desc" } }),
        db.healthRecord.findMany({ where: { petId }, include: { assets: { select: assetInfo } }, orderBy: [{ recordDate: "desc" }, { id: "desc" }] }),
        db.favouriteProduct.findMany({ where: { petId }, orderBy: { createdAt: "desc" } })
    ]);
    const plan = pet.dietPlan as unknown as DietPlan | null;
    return { pet, tasks, activities, records, favourites, stock: stock.map(s => ({ ...s, estimate: stockEstimate(Number(s.remainingGrams), s.dailyGrams ? Number(s.dailyGrams) : plan?.dailyGrams ?? null, s.lowDays) })) };
}
export async function logActivity(userId: string, data: Record<string, unknown>) {
    const petId = text(data.petId, "Pet", 1, 100);
    await ownedPet(userId, petId);
    const kind = choice(data.kind, ["FOOD", "WATER", "CARE", "WEIGHT", "WALK", "NOTE"], "activity") as "FOOD" | "WATER" | "CARE" | "WEIGHT" | "WALK" | "NOTE";
    const quantity = numberValue(data.quantity, "actual amount"), stockId = optionalText(data.stockId, "Stock", 100);
    if (kind === "WEIGHT" && quantity === null)
        throw new Error("Enter the measured weight in kilograms.");
    if (stockId && kind !== "FOOD")
        throw new Error("Only food activities can deduct food stock.");
    return db.$transaction(async (tx) => { await consumeStock(tx, petId, stockId, quantity); return tx.activityLog.create({ data: { petId, kind, quantity, stockId, title: text(data.title, "Activity", 1, 160), unit: quantity === null ? null : { FOOD: "g", WATER: "ml", WEIGHT: "kg", WALK: "min", CARE: "", NOTE: "" }[kind] || null, notes: optionalText(data.notes, "Notes", 2000), happenedAt: observedAt(data.happenedAt) } }); });
}
export async function saveStock(userId: string, data: Record<string, unknown>) {
    const petId = text(data.petId, "Pet", 1, 100);
    await ownedPet(userId, petId);
    const remainingGrams = numberValue(data.remainingGrams, "remaining grams", true), dailyGrams = numberValue(data.dailyGrams, "confirmed daily use");
    if (remainingGrams === null)
        throw new Error("Enter the quantity currently in the packet.");
    const lowDays = Number(data.lowDays ?? 3);
    if (!Number.isInteger(lowDays) || lowDays < 0 || lowDays > 90)
        throw new Error("Choose a low-stock threshold from 0 to 90 days.");
    return db.foodStock.create({ data: { petId, name: text(data.name, "Food name", 1, 160), remainingGrams, dailyGrams, lowDays, expiresOn: optionalDate(data.expiresOn), notes: optionalText(data.notes, "Notes") } });
}
export async function saveRecord(userId: string, data: Record<string, unknown>) {
    const petId = text(data.petId, "Pet", 1, 100);
    await ownedPet(userId, petId);
    const recordDate = optionalDate(data.recordDate);
    if (!recordDate)
        throw new Error("Choose the record date.");
    if (recordDate > parseDate(indiaDate()))
        throw new Error("A past health record cannot be dated in the future. Use the care planner for appointments.");
    return db.healthRecord.create({ data: { petId, type: choice(data.type, ["VISIT", "VACCINE", "DOCUMENT", "NOTE"], "record type"), title: text(data.title, "Record title", 1, 160), recordDate, vetName: optionalText(data.vetName, "Vet name", 160), source: optionalText(data.source, "Source", 500), notes: optionalText(data.notes, "Notes", 2000) } });
}
export async function saveFavourite(userId: string, data: Record<string, unknown>) { const petId = text(data.petId, "Pet", 1, 100); await ownedPet(userId, petId); return db.favouriteProduct.create({ data: { petId, name: text(data.name, "Product name", 1, 160), category: text(data.category, "Category", 1, 80), url: productUrl(data.url), notes: optionalText(data.notes, "Notes") } }); }
export async function deleteOrganizerItem(userId: string, kind: string, id: string) {
    const where = { id, pet: { userId } };
    if (kind === "stock")
        await db.foodStock.deleteMany({ where });
    else if (kind === "records")
        await db.healthRecord.deleteMany({ where });
    else if (kind === "favourites")
        await db.favouriteProduct.deleteMany({ where });
    else if (kind === "assets")
        await db.$transaction(async (tx) => { await tx.pet.updateMany({ where: { userId, photoId: id }, data: { photoId: null } }); await tx.petAsset.deleteMany({ where }); });
    else
        throw new Error("Item not found.");
    return { ok: true };
}
function icsText(s: string) { return s.replaceAll("\\", "\\\\").replaceAll("\n", "\\n").replaceAll(",", "\\,").replaceAll(";", "\\;").replaceAll("\r", ""); }
export async function calendarExport(userId: string, petId: string) {
    const pet = await ownedPet(userId, petId), tasks = await db.careTask.findMany({ where: { petId, completedAt: null, dueDate: { not: null } }, orderBy: { dueDate: "asc" } });
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Pets Hub//Local Care//EN", "CALSCALE:GREGORIAN"];
    for (const t of tasks) {
        const date = t.dueDate!.toISOString().slice(0, 10);
        lines.push("BEGIN:VEVENT", `UID:${t.id}@pets-hub.local`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`);
        if (t.dueTime)
            lines.push(`DTSTART:${new Date(`${date}T${t.dueTime}:00+05:30`).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`);
        else
            lines.push(`DTSTART;VALUE=DATE:${date.replaceAll("-", "")}`);
        lines.push(`SUMMARY:${icsText(`${pet.name}: ${t.title}`)}`, `DESCRIPTION:${icsText(`${t.type === "VACCINE" ? "Confirm with your vet. " : ""}${t.source || "Owner-arranged care"}`)}`, "END:VEVENT");
    }
    return [...lines, "END:VCALENDAR", ""].join("\r\n");
}
export async function dataExport(userId: string, petId?: string) {
    if (petId)
        await ownedPet(userId, petId);
    const pets = await db.pet.findMany({ where: { userId, ...(petId ? { id: petId } : {}) }, include: { breed: true, tasks: { include: { reminder: true } }, activities: true, stock: true, records: true, favourites: true, assets: true } });
    return { format: "pets-hub-personal-export", version: 1, exportedAt: new Date().toISOString(), pets: pets.map(p => ({ ...p, assets: p.assets.map(a => ({ ...a, bytes: undefined, base64: Buffer.from(a.bytes).toString("base64") })) })) };
}
export async function activityCsv(userId: string, petId: string) { await ownedPet(userId, petId); const list = await db.activityLog.findMany({ where: { petId }, orderBy: { happenedAt: "desc" } }); return [["Time (UTC)", "Kind", "Title", "Status", "Amount", "Unit", "Notes"], ...list.map(a => [a.happenedAt.toISOString(), a.kind, a.title, a.status, a.quantity, a.unit, a.notes])].map(row => row.map(csvCell).join(",")).join("\r\n"); }
export async function organizerRoute(userId: string, path: string, method: string, url: URL, read: () => Promise<Record<string, unknown>>) {
    if (path === "/organizer" && method === "GET")
        return { data: await organizerData(userId, text(url.searchParams.get("pet"), "Pet", 1, 100)) };
    if (path === "/activities" && method === "POST")
        return { data: await logActivity(userId, await read()) };
    if (path === "/stock" && method === "POST")
        return { data: await saveStock(userId, await read()) };
    if (path === "/records" && method === "POST")
        return { data: await saveRecord(userId, await read()) };
    if (path === "/favourites" && method === "POST")
        return { data: await saveFavourite(userId, await read()) };
    if (path === "/assets" && method === "POST") {
        const b = await read();
        return { data: await saveAsset(userId, text(b.petId, "Pet", 1, 100), b) };
    }
    const remove = path.match(/^\/(stock|records|favourites|assets)\/([a-zA-Z0-9_-]+)$/);
    if (remove && method === "DELETE")
        return { data: await deleteOrganizerItem(userId, remove[1], remove[2]) };
    const asset = path.match(/^\/assets\/([a-zA-Z0-9_-]+)$/);
    if (asset && method === "GET") {
        const a = await db.petAsset.findFirst({ where: { id: asset[1], pet: { userId } } });
        if (!a)
            return { status: 404, data: { error: "File not found." } };
        return { binary: Buffer.from(a.bytes), mime: a.mime, name: a.name, inline: a.kind === "PHOTO" };
    }
    const petId = url.searchParams.get("pet");
    if (path === "/export" && method === "GET")
        return { data: await dataExport(userId, petId || undefined) };
    if (path === "/calendar" && method === "GET")
        return { binary: Buffer.from(await calendarExport(userId, text(petId, "Pet", 1, 100))), mime: "text/calendar; charset=utf-8", name: "pets-hub-calendar.ics" };
    if (path === "/activity.csv" && method === "GET")
        return { binary: Buffer.from(await activityCsv(userId, text(petId, "Pet", 1, 100))), mime: "text/csv; charset=utf-8", name: "pets-hub-activity.csv" };
    return null;
}
