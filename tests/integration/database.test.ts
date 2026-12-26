import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { db } from "../../src/lib/db.ts";
import { savePet, saveTask, completeTask } from "../../src/lib/pets.ts";
import { queueReminders, claimNotifications } from "../../src/lib/reminders.ts";
import { parseDate } from "../../src/lib/dates.ts";
if (process.env.ALLOW_INTEGRATION_TESTS !== "true" || !new URL(process.env.DATABASE_URL!).pathname.endsWith("_test"))
    throw new Error("Integration tests require a dedicated database ending in _test and ALLOW_INTEGRATION_TESTS=true.");
let a: string, b: string, pet: string, otherPet: string;
const form = (data: Record<string, string>) => { const f = new FormData(); Object.entries(data).forEach(([k, v]) => f.set(k, v)); return f; };
before(async () => {
    a = (await db.user.create({ data: { name: "Test A", email: `test-a-${Date.now()}@example.invalid`, passwordHash: "not-a-real-password" } })).id;
    b = (await db.user.create({ data: { name: "Test B", email: `test-b-${Date.now()}@example.invalid`, passwordHash: "not-a-real-password" } })).id;
    pet = await savePet(a, form({ name: "Test Indie", species: "DOG" }));
    otherPet = await savePet(b, form({ name: "Test Rabbit", species: "RABBIT" }));
});
after(async () => { await db.user.deleteMany({ where: { id: { in: [a, b].filter(Boolean) } } }); await db.$disconnect(); });
test("MySQL rejects cross-owner pet edits and task creation", async () => { await assert.rejects(savePet(b, form({ name: "Stolen", species: "DOG" }), pet)); await assert.rejects(saveTask(b, form({ petId: pet, title: "Bad", type: "CARE", dueDate: "2026-01-01" }))); });
test("MySQL rejects species/breed mismatches and unconfirmed vaccine dates", async () => { const breed = await db.breed.findFirstOrThrow({ where: { species: "CAT" } }); await assert.rejects(savePet(a, form({ name: "Bad breed", species: "DOG", breedId: breed.id }))); await assert.rejects(saveTask(a, form({ petId: pet, title: "Rabies", type: "VACCINE", dueDate: "2026-01-01" }))); });
test("concurrent worker startup queues each eligible task only once", async () => {
    const due = await saveTask(a, form({ petId: pet, title: "Queue once", type: "CARE", dueDate: "2026-01-01" }));
    const future = await saveTask(a, form({ petId: pet, title: "Future", type: "CARE", dueDate: "2200-01-01" }));
    const unknown = await saveTask(a, form({ petId: pet, title: "Unconfirmed", type: "VACCINE" }));
    await Promise.all([queueReminders(new Date("2026-12-26T00:00Z")), queueReminders(new Date("2026-12-26T00:00Z"))]);
    assert.equal(await db.reminderLog.count({ where: { careTaskId: due } }), 1);
    assert.equal(await db.reminderLog.count({ where: { careTaskId: { in: [future, unknown] } } }), 0);
});
test("notification claims are atomic across tabs and scoped to owner", async () => {
    const id = await saveTask(b, form({ petId: otherPet, title: "Other owner", type: "CARE", dueDate: "2026-01-01" }));
    await queueReminders(new Date("2026-12-26T00:00Z"));
    const results = await Promise.all([claimNotifications(a), claimNotifications(a)]);
    const ids = results.flat().map(x => x.id);
    assert.equal(ids.length, new Set(ids).size);
    assert.ok(results.flat().every(x => x.petId === pet));
    const log = await db.reminderLog.findUniqueOrThrow({ where: { careTaskId: id } });
    assert.equal(log.status, "QUEUED");
});
test("task completion is idempotent and creates exactly one future occurrence", async () => {
    const id = await saveTask(a, form({ petId: pet, title: "Repeat", type: "CARE", dueDate: "2026-01-01", repeatEveryDays: "7" }));
    await assert.rejects(completeTask(b, id));
    await completeTask(a, id, new Date("2026-01-25T00:00Z"));
    await completeTask(a, id, new Date("2026-01-25T00:00Z"));
    const next = await db.careTask.findMany({ where: { previousTaskId: id } });
    assert.equal(next.length, 1);
    assert.equal(next[0].dueDate?.getTime(), parseDate("2026-01-29").getTime());
});
