import type { Prisma } from "@prisma/client";
import { indiaDate, indiaTime, parseDate } from "./dates.ts";
export function dueWhere(now = new Date()): Prisma.CareTaskWhereInput {
    const today = parseDate(indiaDate(now));
    return { dueDate: { not: null, lte: today }, AND: [{ OR: [{ dueDate: { lt: today } }, { dueTime: null }, { dueTime: { lte: indiaTime(now) } }] }] };
}
export function reminderWhere(now = new Date()): Prisma.CareTaskWhereInput {
    return {
        completedAt: null,
        ...dueWhere(now),
        reminder: { is: null },
        OR: [{ type: "CARE" }, { type: "VACCINE", vetConfirmed: true }]
    };
}
export type ReminderCandidate = {
    dueDate: Date | null;
    dueTime?: string | null;
    completedAt: Date | null;
    type: "CARE" | "VACCINE";
    vetConfirmed: boolean;
    hasReminder: boolean;
};
export function isReminderDue(task: ReminderCandidate, now = new Date()): boolean {
    const today = parseDate(indiaDate(now));
    return task.dueDate !== null && task.dueDate <= today && (task.dueDate < today || !task.dueTime || task.dueTime <= indiaTime(now)) && task.completedAt === null && !task.hasReminder && (task.type === "CARE" || task.vetConfirmed);
}
