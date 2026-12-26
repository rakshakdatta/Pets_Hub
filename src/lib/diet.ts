import type { Prisma } from "@prisma/client";
import type { DietPlan } from "./models.ts";
import { db } from "./db.ts";
import { clockTime, optionalText, text } from "./validation.ts";
import { addDays, indiaDate, indiaTime, parseDate } from "./dates.ts";
import { splitPortions } from "./portions.ts";
import { routineEntries } from "./routine.ts";
function amount(value: unknown, label: string): number | null {
    if (value == null || value === "")
        return null;
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0 || n > 1000000 || Math.abs(Math.round(n * 100) - n * 100) > 0.00001)
        throw new Error(`${label} must be a positive number with up to two decimal places.`);
    return n;
}
export function parseDiet(data: Record<string, unknown>, fish = false): DietPlan {
    let meals: unknown;
    try {
        meals = JSON.parse(String(data.meals || "[]"));
    }
    catch {
        throw new Error("Invalid meal schedule.");
    }
    if (!Array.isArray(meals) || meals.length < 1 || meals.length > 6)
        throw new Error("Choose one to six meal slots. Their suitability must be confirmed for your pet.");
    const schedule = meals.map(m => {
        if (!m || typeof m !== "object")
            throw new Error("Invalid meal slot.");
        const time = clockTime(m.time);
        if (!time)
            throw new Error("Choose a time for every meal slot.");
        return { time, label: text(m.label, "Meal name", 1, 80) };
    }).sort((a, b) => a.time.localeCompare(b.time));
    if (new Set(schedule.map(m => m.time)).size !== schedule.length)
        throw new Error("Use different meal times.");
    const waterTimes = String(data.waterTimes || "").split(",").map(s => s.trim()).filter(Boolean).map(t => clockTime(t)!);
    if (waterTimes.length > 6 || new Set(waterTimes).size !== waterTimes.length)
        throw new Error("Use up to six different water-check times.");
    const dailyGrams = amount(data.dailyGrams, "Daily food amount"), waterMl = amount(data.waterMl, "Water reference");
    const source = optionalText(data.source, "Food label / vet reference", 500), confirmed = data.confirmed === "on";
    if ((dailyGrams !== null || waterMl !== null) && (!source || !confirmed))
        throw new Error("Confirm and record the label or vet source before entering food or water quantities.");
    if (fish && waterMl !== null)
        throw new Error("Fish need an aquarium care plan, not a drinking-water target.");
    let routine: NonNullable<DietPlan["routine"]> = [];
    try {
        const items = JSON.parse(String(data.routine || "[]"));
        if (!Array.isArray(items) || items.length > 12)
            throw new Error();
        routine = items.map(r => {
            if (!r || typeof r !== "object" || typeof r.key !== "string" || !/^[a-zA-Z0-9_-]{1,60}$/.test(r.key))
                throw new Error();
            const time = clockTime(r.time);
            if (!time)
                throw new Error();
            return { key: r.key, title: text(r.title, "Routine activity", 1, 160), time, repeatEveryDays: 1 };
        });
        if (new Set(routine.map(r => r.key)).size !== routine.length)
            throw new Error();
    }
    catch {
        throw new Error("Check the activity names and times in the routine.");
    }
    return { foodName: text(data.foodName, "Food name", 1, 160), dailyGrams, waterMl, source, confirmed, meals: schedule, waterTimes: waterTimes.sort(), notes: optionalText(data.notes, "Notes"), routine, remindersEnabled: data.createReminders === "on", generated: false, routineVersion: 1 };
}
export async function saveDiet(userId: string, petId: string, data: Record<string, unknown>, now = new Date()) {
    return db.$transaction(async (tx) => {
        // Serialize repeated submissions on this pet, including simultaneous browser tabs.
        await tx.$queryRaw `SELECT id FROM pets WHERE id = ${petId} AND user_id = ${userId} FOR UPDATE`;
        const pet = await tx.pet.findFirst({ where: { id: petId, userId } });
        if (!pet)
            throw new Error("Pet not found.");
        const plan = parseDiet(data, pet.species === "FISH");
        const previous = pet.dietPlan as unknown as DietPlan | null;
        if (data.routine === undefined)
            plan.routine = previous?.routine || [];
        plan.references = previous?.references || [];
        plan.activatedAt = previous?.activatedAt || now.toISOString();
        plan.continuousFood = previous?.continuousFood || null;
        await tx.pet.update({ where: { id: petId }, data: { dietPlan: plan as unknown as Prisma.InputJsonValue } });
        const entries = routineEntries(plan, pet.species === "FISH");
        if (data.createReminders === "on") {
            for (const entry of entries) {
                const existing = await tx.careTask.findMany({ where: { petId, planKey: entry.key, completedAt: null }, select: { id: true }, orderBy: { dueDate: "desc" } });
                const dueDate = entry.time > indiaTime(now) ? parseDate(indiaDate(now)) : addDays(parseDate(indiaDate(now)), 1);
                const task = { title: entry.title, dueTime: entry.time, repeatEveryDays: 1, source: plan.source, notes: "Editable daily routine. Quantities come from the saved label/vet reference; this is not a prescribed diet." };
                if (!existing.length)
                    await tx.careTask.create({ data: { ...task, petId, type: "CARE", dueDate, planKey: entry.key } });
                else
                    await tx.careTask.updateMany({ where: { id: { in: existing.map(t => t.id) }, completedAt: null }, data: task });
            }
            await tx.careTask.deleteMany({ where: { petId, completedAt: null, OR: [{ planKey: { startsWith: "diet:" } }, { planKey: { startsWith: "routine:" } }], NOT: { planKey: { in: entries.map(e => e.key) } } } });
        }
        else {
            await tx.careTask.deleteMany({ where: { petId, completedAt: null, OR: [{ planKey: { startsWith: "diet:" } }, { planKey: { startsWith: "routine:" } }] } });
        }
        return { message: data.createReminders === "on" ? "Plan saved and daily meal/water-check reminders arranged. Start the worker and enable device alerts. Already-delivered occurrences are not re-sent." : "Plan saved. Open reminders previously generated by this plan have been removed." };
    });
}
