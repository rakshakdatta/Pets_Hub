import test from "node:test";
import assert from "node:assert/strict";
import { isReminderDue, reminderWhere, dueWhere, type ReminderCandidate } from "../src/lib/reminder-selection.ts";
import { parseDate } from "../src/lib/dates.ts";
const now = new Date("2026-12-26T19:00Z"); // 27 December in India
const task: ReminderCandidate = { dueDate: parseDate("2026-12-27"), completedAt: null, type: "CARE", vetConfirmed: false, hasReminder: false };
test("today in India and overdue tasks selected", () => { assert.ok(isReminderDue(task, now)); assert.ok(isReminderDue({ ...task, dueDate: parseDate("2025-01-01") }, now)); });
test("future dates excluded", () => assert.equal(isReminderDue({ ...task, dueDate: parseDate("2026-12-28") }, now), false));
test("undated, completed and previously queued tasks excluded", () => { assert.equal(isReminderDue({ ...task, dueDate: null }, now), false); assert.equal(isReminderDue({ ...task, completedAt: now }, now), false); assert.equal(isReminderDue({ ...task, hasReminder: true }, now), false); });
test("vaccines require vet confirmation", () => { assert.equal(isReminderDue({ ...task, type: "VACCINE" }, now), false); assert.ok(isReminderDue({ ...task, type: "VACCINE", vetConfirmed: true }, now)); });
test("database predicate uses the same rules as selection", () => { assert.deepEqual(reminderWhere(now), { completedAt: null, ...dueWhere(now), reminder: { is: null }, OR: [{ type: "CARE" }, { type: "VACCINE", vetConfirmed: true }] }); });
test("meal reminders wait for their India time and overdue timed tasks catch up", () => { const moment = new Date("2026-12-27T03:00Z"); assert.ok(isReminderDue({ ...task, dueTime: "08:30" }, moment)); assert.equal(isReminderDue({ ...task, dueTime: "08:31" }, moment), false); assert.ok(isReminderDue({ ...task, dueDate: parseDate("2026-12-26"), dueTime: "23:59" }, moment)); });
