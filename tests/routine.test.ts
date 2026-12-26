import test from "node:test";
import assert from "node:assert/strict";
import { starterPlan } from "../src/lib/routine-template.ts";
import { routineEntries } from "../src/lib/routine.ts";
import type { Kind } from "../src/lib/models.ts";
test("every species gets food, water/habitat and specific daily care without owner setup", () => {
    for (const species of ["DOG", "CAT", "BIRD", "FISH", "HAMSTER", "RABBIT"] as Kind[]) {
        const p = starterPlan({ species });
        assert.ok(p.meals.length);
        assert.ok(p.routine?.length);
        assert.equal(p.dailyGrams, null);
        assert.equal(p.waterMl, null);
        assert.equal(p.confirmed, false);
        assert.equal(p.remindersEnabled, true);
        assert.ok(routineEntries(p, species === "FISH").every(r => /^\d{2}:\d{2}$/.test(r.time)));
    }
});
test("animal-specific templates include walks, litter, aquarium care and nocturnal feeding", () => { assert.ok(starterPlan({ species: "DOG" }).routine?.filter(r => r.title.toLowerCase().includes("walk")).length === 2); assert.ok(starterPlan({ species: "CAT" }).routine?.some(r => r.title.includes("litter"))); assert.equal(starterPlan({ species: "FISH" }).waterTimes.length, 0); assert.ok(starterPlan({ species: "HAMSTER" }).meals.every(m => m.time >= "18:00")); assert.ok(starterPlan({ species: "RABBIT" }).continuousFood?.includes("between checks")); });
