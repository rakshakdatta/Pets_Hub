import { db } from "./db.ts";
import { reminderWhere, dueWhere } from "./reminder-selection.ts";
import { indiaDate, indiaTime, parseDate } from "./dates.ts";
/** One SQL INSERT-SELECT. Unique care_task_id makes startup/concurrent workers idempotent. */
export async function queueReminders(now = new Date()): Promise<number> {
    const tasks = await db.careTask.findMany({ where: reminderWhere(now), select: { id: true }, orderBy: { dueDate: "asc" }, take: 500 });
    if (!tasks.length)
        return 0;
    // Recheck eligibility atomically at insertion time, including completion since selection.
    let queued = 0;
    const today = parseDate(indiaDate(now));
    const time = indiaTime(now);
    for (const { id } of tasks) {
        queued += await db.$executeRaw `
      INSERT IGNORE INTO reminder_log (id, care_task_id, queued_at, status)
      SELECT CONCAT('r_', REPLACE(UUID(), '-', '')), id, ${now}, 'QUEUED'
      FROM care_tasks
      WHERE id = ${id} AND completed_at IS NULL AND due_date <= ${today}
      AND (due_date < ${today} OR due_time IS NULL OR due_time <= ${time})
      AND (type = 'CARE' OR vet_confirmed = TRUE)
    `;
    }
    return queued;
}
export async function claimNotifications(userId: string, now = new Date()) {
    return db.$transaction(async (tx) => {
        const pending = await tx.reminderLog.findMany({
            where: { status: "QUEUED", readAt: null, task: { ...dueWhere(now), completedAt: null, pet: { userId }, OR: [{ type: "CARE" }, { type: "VACCINE", vetConfirmed: true }] } },
            include: { task: { include: { pet: { select: { name: true, id: true } } } } },
            orderBy: { queuedAt: "asc" }, take: 5
        });
        const claimed = [];
        for (const item of pending) {
            const result = await tx.reminderLog.updateMany({ where: { id: item.id, status: "QUEUED", task: { pet: { userId } } }, data: { status: "DELIVERED", deliveredAt: now } });
            if (result.count)
                claimed.push({ id: item.id, title: `${item.task.pet.name}: ${item.task.title}`, dueDate: item.task.dueDate?.toISOString().slice(0, 10), dueTime: item.task.dueTime, petId: item.task.pet.id });
        }
        return claimed;
    });
}
