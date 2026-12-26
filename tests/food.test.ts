import test from "node:test";
import assert from "node:assert/strict";
import { splitPortions } from "../src/lib/portions.ts";
import { everydayFood } from "../src/lib/everyday-food.ts";
test("splits an owner-confirmed amount without losing the total", () => { const parts = splitPortions(100, 3); assert.deepEqual(parts, [33.34, 33.33, 33.33]); assert.equal(parts.reduce<number>((s, n) => s + Math.round(n! * 100), 0), 10000); assert.deepEqual(splitPortions(null, 2), [null, null]); });
test("daily choices stay species-specific and do not prescribe quantities", () => { assert.ok(everydayFood("CAT", "Persian").options.every(o => o.includes("cat food"))); assert.ok(everydayFood("FISH", "Guppy").options[0].includes("guppies")); assert.ok(everydayFood("BIRD", "Canary").options[0].includes("canaries")); assert.ok(everydayFood("DOG", "Pug").breedNote.includes("smaller")); assert.ok(everydayFood("RABBIT").options[0].includes("hay")); });
