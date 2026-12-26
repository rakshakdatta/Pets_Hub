import { db } from "./db.ts";
import { nextOccurrence } from "./dates.ts";
import { birthDate, optionalText, species, text, interval, optionalDate, clockTime } from "./validation.ts";
import { numberValue, choice } from "./organizer-validation.ts";
import { consumeStock } from "./stock.ts";
export async function savePet(userId: string, form: FormData, id?: string) {
    const kind = species(form.get("species"));
    const chosen = optionalText(form.get("breedId"), "Breed", 100);
    const breedId = chosen === "OTHER" ? null : chosen;
    const customBreed = chosen === "OTHER" ? text(form.get("customBreed"), "Other breed / species", 1, 160) : null;
    if (breedId && !await db.breed.findFirst({ where: { id: breedId, species: kind } }))
        throw new Error("Choose a breed for this species.");
    const extra = (key: string, max = 160) => optionalText(form.get(key), key, max);
    const lifeStage = extra("lifeStage", 20), sizeLabel = extra("sizeLabel", 20);
    if (lifeStage)
        choice(lifeStage, ["YOUNG", "ADULT", "SENIOR", "UNKNOWN"], "life stage");
    if (sizeLabel)
        choice(sizeLabel, ["SMALL", "MEDIUM", "LARGE", "UNKNOWN"], "size");
    const data = { name: text(form.get("name"), "Pet name", 1, 80), species: kind, breedId, customBreed, birthDate: birthDate(form.get("birthDate")), notes: optionalText(form.get("notes"), "Notes"), allergies: extra("allergies", 2000), usualVet: extra("usualVet"), vetPhone: extra("vetPhone", 40), emergencyName: extra("emergencyName"), emergencyPhone: extra("emergencyPhone", 40), lifeStage, sizeLabel, measurements: extra("measurements", 500) };
    if (id) {
        const old = await db.pet.findFirst({ where: { id, userId }, select: { species: true } });
        if (old && old.species !== kind)
            throw new Error("Species cannot be changed on an existing profile, because its care and vaccine records are species-specific. Create a new profile instead.");
        const result = await db.pet.updateMany({ where: { id, userId }, data });
        if (!result.count)
            throw new Error("Pet not found.");
        return id;
    }
    return (await db.pet.create({ data: { ...data, userId } })).id;
}
export async function saveTask(userId: string, form: FormData, id?: string) {
    const petId = text(form.get("petId"), "Pet", 1, 100);
    if (!await db.pet.findFirst({ where: { id: petId, userId } }))
        throw new Error("Pet not found.");
    const type = form.get("type");
    if (type !== "CARE" && type !== "VACCINE")
        throw new Error("Choose care or vaccine.");
    const repeatEveryDays = interval(form.get("repeatEveryDays"));
    const dueDate = optionalDate(form.get("dueDate"));
    const dueTime = clockTime(form.get("dueTime"));
    if (dueTime && !dueDate)
        throw new Error("Set a due date before choosing a time.");
    const source = optionalText(form.get("source"), "Source", 500);
    const vetConfirmed = type === "VACCINE" && form.get("vetConfirmed") === "on";
    if (type === "CARE" && !dueDate)
        throw new Error("Care tasks need a due date.");
    if (repeatEveryDays && !dueDate)
        throw new Error("Set a due date before repeating a task.");
    if (type === "VACCINE" && (dueDate || repeatEveryDays) && (!vetConfirmed || !source))
        throw new Error("Record your vet's confirmation and source before setting a vaccine date or interval.");
    const data = { title: text(form.get("title"), "Title", 1, 160), type: type as "CARE" | "VACCINE", petId, dueDate, dueTime, repeatEveryDays, source, vetConfirmed, isCore: form.get("isCore") === "on", notes: optionalText(form.get("notes"), "Notes") };
    if (id) {
        await db.$transaction(async (tx) => {
            const task = await tx.careTask.findFirst({ where: { id, pet: { userId }, completedAt: null }, include: { reminder: true } });
            if (!task)
                throw new Error("Open task not found.");
            if (task.reminder && (task.petId !== petId || task.dueDate?.getTime() !== dueDate?.getTime()))
                throw new Error("A reminder already exists for this occurrence. Complete or delete it and create a new task to reschedule.");
            await tx.careTask.update({ where: { id }, data });
        });
        return id;
    }
    return (await db.careTask.create({ data })).id;
}
export async function finishTask(userId: string, id: string, skipped: boolean, details: Record<string, unknown> = {}, now = new Date()) {
    const notes = optionalText(details.notes, "Activity note", 2000), quantity = skipped ? null : numberValue(details.quantity, "actual amount"), stockId = skipped ? null : optionalText(details.stockId, "Stock", 100);
    const candidate = await db.careTask.findFirst({ where: { id, pet: { userId } }, select: { petId: true } });
    if (!candidate)
        throw new Error("Task not found.");
    return db.$transaction(async (tx) => {
        await tx.$queryRaw `SELECT id FROM pets WHERE id=${candidate.petId} AND user_id=${userId} FOR UPDATE`;
        const task = await tx.careTask.findFirst({ where: { id, pet: { userId } } });
        if (!task)
            throw new Error("Task not found.");
        if (task.completedAt)
            return; // Resubmission is idempotent.
        const result = await tx.careTask.updateMany({ where: { id, completedAt: null, pet: { userId } }, data: { completedAt: now, skippedAt: skipped ? now : null } });
        if (!result.count)
            return;
        const kind = task.planKey?.startsWith("diet:meal:") ? "FOOD" : task.planKey?.startsWith("diet:water:") ? "WATER" : "CARE";
        if (stockId && kind !== "FOOD")
            throw new Error("Only measured food can deduct food stock.");
        await consumeStock(tx, task.petId, stockId, quantity);
        await tx.activityLog.create({ data: { petId: task.petId, taskId: id, stockId, kind, title: task.title, status: skipped ? "SKIPPED" : "DONE", quantity, unit: quantity === null ? null : kind === "FOOD" ? "g" : kind === "WATER" ? "ml" : null, notes, happenedAt: now } });
        await tx.reminderLog.updateMany({ where: { careTaskId: id }, data: { readAt: now } });
        if (task.repeatEveryDays && task.dueDate) {
            await tx.careTask.create({ data: {
                    petId: task.petId, type: task.type, title: task.title,
                    dueDate: nextOccurrence(task.dueDate, task.repeatEveryDays, now),
                    repeatEveryDays: task.repeatEveryDays, dueTime: task.dueTime, planKey: task.planKey, isCore: task.isCore, source: task.source,
                    vetConfirmed: task.vetConfirmed, notes: task.notes, previousTaskId: task.id
                } });
        }
    });
}
export async function completeTask(userId: string, id: string, now = new Date()) { return finishTask(userId, id, false, {}, now); }
