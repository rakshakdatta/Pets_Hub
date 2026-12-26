import { syncAllRoutines } from "../src/lib/routine.ts";
import { db } from "../src/lib/db.ts";
try {
    console.log(`Prepared editable routines for ${await syncAllRoutines()} pets. Existing diets and history preserved.`);
}
finally {
    await db.$disconnect();
}
