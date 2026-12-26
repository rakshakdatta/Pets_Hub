import test from "node:test";
import assert from "node:assert/strict";
import { email, password, loginPassword, species, interval, coordinate, clockTime } from "../src/lib/validation.ts";
test("normalizes email and rejects malformed input", () => { assert.equal(email(" A@B.IN "), "a@b.in"); assert.throws(() => email("nobody")); });
test("8+ password policy requires all four character types", () => {
    assert.equal(password("Abcdef1!"), "Abcdef1!");
    assert.equal(password("LongerPassword8!"), "LongerPassword8!");
    for (const s of ["Abcde1!", "abcdefgh1!", "ABCDEFGH1!", "Abcdefgh!", "Abcdefgh1", "Abcdef1 "])
        assert.throws(() => password(s));
});
test("bcrypt byte limit and old-account login supported", () => { assert.throws(() => password("A1!" + "🐕".repeat(19))); assert.equal(loginPassword("old-password"), "old-password"); });
test("time values validated", () => { assert.equal(clockTime("08:30"), "08:30"); assert.equal(clockTime(""), null); assert.throws(() => clockTime("24:00")); assert.throws(() => clockTime("9:00")); });
test("species, integers and coordinates checked", () => { assert.throws(() => species("TIGER")); assert.equal(interval(""), null); assert.throws(() => interval("1.5")); assert.throws(() => coordinate(91, true)); assert.throws(() => coordinate(NaN, false)); assert.throws(() => coordinate("12", true)); });
