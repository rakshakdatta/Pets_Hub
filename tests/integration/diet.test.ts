import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { db } from "../../src/lib/db.ts";
import { saveDiet, parseDiet } from "../../src/lib/diet.ts";
import { savePet } from "../../src/lib/pets.ts";
import { queueReminders } from "../../src/lib/reminders.ts";
if (process.env.ALLOW_INTEGRATION_TESTS !== "true" || !new URL(process.env.DATABASE_URL!).pathname.endsWith("_test"))
    throw new Error("Use a dedicated _test database.");
let user: string, other: string, pet: string;
const plan = { foodName: "Complete everyday dog food", dailyGrams: "100", source: "Test label reference", confirmed: "on", meals: JSON.stringify([{ label: "Breakfast", time: "08:00" }, { label: "Dinner", time: "18:00" }]), waterTimes: "09:00, 17:00", createReminders: "on" };
before(async () => { user = (await db.user.create({ data: { name: "Diet test", email: `diet-${Date.now()}@example.invalid`, passwordHash: "test-only" } })).id; other = (await db.user.create({ data: { name: "Other", email: `diet-other-${Date.now()}@example.invalid`, passwordHash: "test-only" } })).id; const f = new FormData(); f.set("name", "Other breed dog"); f.set("species", "DOG"); f.set("breedId", "OTHER"); f.set("customBreed", "My mixed dog"); pet = await savePet(user, f); });
after(async () => { await db.user.deleteMany({ where: { id: { in: [user, other].filter(Boolean) } } }); await db.$disconnect(); });
test("Other breed is private and persisted", async () => assert.equal((await db.pet.findUniqueOrThrow({ where: { id: pet } })).customBreed, "My mixed dog"));
test("quantities require a source and confirmation; fish reject drinking targets", () => { assert.throws(() => parseDiet({ ...plan, confirmed: "" })); assert.throws(() => parseDiet({ ...plan, source: "" })); assert.throws(() => parseDiet({ ...plan, waterMl: "100" }, true)); assert.throws(() => parseDiet({ ...plan, meals: JSON.stringify([{ label: "Meal", time: "25:00" }]) })); });
test("diet plans enforce ownership and resubmissions do not duplicate reminders", async () => { await assert.rejects(saveDiet(other, pet, plan)); await saveDiet(user, pet, plan, new Date("2026-12-27T00:00Z")); await saveDiet(user, pet, plan, new Date("2026-12-27T00:00Z")); assert.equal(await db.careTask.count({ where: { petId: pet, planKey: { startsWith: "diet:" } } }), 4); });
test("worker queues at India meal time, not at midnight", async () => { await queueReminders(new Date("2026-12-27T02:29Z")); assert.equal(await db.reminderLog.count({ where: { task: { petId: pet } } }), 0); await queueReminders(new Date("2026-12-27T02:30Z")); assert.equal(await db.reminderLog.count({ where: { task: { petId: pet } } }), 1); });
test("turning plan reminders off removes only open generated tasks", async () => { await saveDiet(user, pet, { ...plan, createReminders: "" }); assert.equal(await db.careTask.count({ where: { petId: pet, planKey: { startsWith: "diet:" }, completedAt: null } }), 0); });
