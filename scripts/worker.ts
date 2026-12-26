import cron from "node-cron";
import { db } from "../src/lib/db.ts";
import { queueReminders } from "../src/lib/reminders.ts";
import { reminderWhere } from "../src/lib/reminder-selection.ts";
import { syncAllRoutines } from "../src/lib/routine.ts";
if (process.argv.includes("--preview")) {
    console.log(`Eligible overdue/today tasks: ${await db.careTask.count({ where: reminderWhere() })}. No reminders queued.`);
    await db.$disconnect();
}
else {
    let running = false;
    const tick = async () => {
        if (running)
            return;
        running = true;
        try {
            await syncAllRoutines();
            console.log(`${new Date().toISOString()} queued ${await queueReminders()} device reminders`);
        }
        catch {
            console.error("Reminder worker could not reach MySQL. Check DATABASE_URL and migrations. Will try next minute.");
        }
        finally {
            running = false;
        }
    };
    await tick(); // Catch up immediately after startup, even after laptop downtime.
    const job = cron.schedule("* * * * *", tick, { timezone: "Asia/Kolkata", noOverlap: true });
    console.log("Pets Hub worker running locally. Device notifications require an open, permitted app tab.");
    for (const signal of ["SIGINT", "SIGTERM"] as const)
        process.on(signal, async () => { await job.stop(); await db.$disconnect(); process.exit(0); });
}
