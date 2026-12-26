import type { Prisma } from "@prisma/client";
import { db } from "./db.ts";
import { starterPlan } from "./routine-template.ts";
import type { DietPlan } from "./models.ts";
import { addDays, indiaDate, indiaTime, parseDate } from "./dates.ts";
import { splitPortions } from "./portions.ts";
export function routineEntries(plan: DietPlan, fish = false) {
    const portions = splitPortions(plan.dailyGrams, plan.meals.length);
    return [
        ...plan.meals.map((m, i) => ({ key: `diet:meal:${i}`, time: m.time, title: `${m.label}: ${plan.foodName}${portions[i] !== null ? ` (${portions[i]} g)` : ""}`.slice(0, 160), repeatEveryDays: 1 })),
        ...plan.waterTimes.map((time, i) => ({ key: `diet:water:${i}`, time, title: fish ? "Check aquarium water / equipment" : "Refresh fresh drinking water", repeatEveryDays: 1 })),
        ...(plan.routine || []).map(r => ({ ...r, key: `routine:${r.key}` }))
    ];
}
export async function syncPlan(tx: Prisma.TransactionClient, pet: {
    id: string;
    species: string;
}, plan: DietPlan, now: Date, initial = false) {
    if (plan.remindersEnabled === false)
        return;
    const today = parseDate(indiaDate(now));
    for (const entry of routineEntries(plan, pet.species === "FISH")) {
        const firstDay = plan.activatedAt && indiaDate(new Date(plan.activatedAt)) === indiaDate(now);
        const dueDate = (initial && entry.time <= indiaTime(now)) || (firstDay && entry.time <= indiaTime(new Date(plan.activatedAt!))) ? addDays(today, 1) : today;
        const exists = await tx.careTask.findFirst({ where: { petId: pet.id, planKey: entry.key, dueDate } });
        if (!exists)
            await tx.careTask.create({ data: { petId: pet.id, type: "CARE", title: entry.title, dueDate, dueTime: entry.time, planKey: entry.key, repeatEveryDays: entry.repeatEveryDays, source: plan.source, notes: "Editable starter routine. Portions follow the saved label/vet reference; water remains available between checks." } });
    }
}
export async function ensureRoutine(userId: string, petId: string, now = new Date()) {
    await db.$transaction(async (tx) => {
        await tx.$queryRaw `SELECT id FROM pets WHERE id=${petId} AND user_id=${userId} FOR UPDATE`;
        const pet = await tx.pet.findFirst({ where: { id: petId, userId }, include: { breed: true } });
        if (!pet)
            throw new Error("Pet not found.");
        const saved = pet.dietPlan as unknown as DietPlan | null;
        if (saved?.routineVersion === 1) {
            await syncPlan(tx, pet, saved, now);
            return;
        }
        const starter = starterPlan(pet), plan: DietPlan = saved ? { ...saved, routine: saved.routine || starter.routine, routineVersion: 1, remindersEnabled: saved.remindersEnabled ?? true, references: saved.references || starter.references, activatedAt: now.toISOString() } : { ...starter, activatedAt: now.toISOString() };
        await tx.pet.update({ where: { id: petId }, data: { dietPlan: plan as unknown as Prisma.InputJsonValue } });
        await syncPlan(tx, pet, plan, now, true);
    });
}
export async function syncAllRoutines(now = new Date()) {
    const pets = await db.pet.findMany({ select: { id: true, userId: true } });
    for (const p of pets)
        await ensureRoutine(p.userId, p.id, now);
    return pets.length;
}
