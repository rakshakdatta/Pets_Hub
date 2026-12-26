import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { db } from "../../src/lib/db.ts";
import { ensureRoutine } from "../../src/lib/routine.ts";
import { saveDiet } from "../../src/lib/diet.ts";
import { finishTask } from "../../src/lib/pets.ts";
if (process.env.ALLOW_INTEGRATION_TESTS !== "true" || !new URL(process.env.DATABASE_URL!).pathname.endsWith("_test"))
    throw new Error("Use a dedicated _test database.");
let user: string, pet: string;
const start = new Date("2026-12-26T18:00:00Z");
before(async () => { user = (await db.user.create({ data: { name: "Routine", email: `routine-${Date.now()}@example.invalid`, passwordHash: "test-only" } })).id; pet = (await db.pet.create({ data: { userId: user, name: "Ready dog", species: "DOG" } })).id; });
after(async () => { await db.user.deleteMany({ where: { id: user } }); await db.$disconnect(); });
test("initial routine is prepared once without retroactive notification tasks", async () => { await Promise.all([ensureRoutine(user, pet, start), ensureRoutine(user, pet, start)]); const p = await db.pet.findUniqueOrThrow({ where: { id: pet } }); assert.ok(p.dietPlan); const tasks = await db.careTask.findMany({ where: { petId: pet } }); assert.equal(tasks.length, 7); assert.ok(tasks.every(t => t.dueDate?.toISOString().slice(0, 10) === "2026-12-27")); });
test("the worker can materialize each new day's routine without duplicating completed recurrence", async () => { await ensureRoutine(user, pet, new Date("2026-12-27T04:00Z")); assert.equal(await db.careTask.count({ where: { petId: pet } }), 7); const first = await db.careTask.findFirstOrThrow({ where: { petId: pet, planKey: "diet:meal:0" } }); await finishTask(user, first.id, false, {}, new Date("2026-12-27T04:00Z")); await ensureRoutine(user, pet, new Date("2026-12-28T04:00Z")); assert.equal(await db.careTask.count({ where: { petId: pet, planKey: "diet:meal:0", dueDate: new Date("2026-12-28T00:00Z") } }), 1); });
test("owner edits persist and pausing a routine is respected by the worker", async () => { const body = { foodName: "My existing complete food", meals: JSON.stringify([{ label: "Edited breakfast", time: "09:00" }]), routine: JSON.stringify([{ key: "walk", title: "My walk", time: "16:00" }]), waterTimes: "10:00", createReminders: "" }; await saveDiet(user, pet, body, start); await ensureRoutine(user, pet, new Date("2026-12-29T04:00Z")); assert.equal(await db.careTask.count({ where: { petId: pet, completedAt: null } }), 0); assert.equal((await db.pet.findUniqueOrThrow({ where: { id: pet } })).dietPlan && JSON.parse(JSON.stringify((await db.pet.findUniqueOrThrow({ where: { id: pet } })).dietPlan)).foodName, "My existing complete food"); });
