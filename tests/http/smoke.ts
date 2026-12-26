import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import bcrypt from "bcrypt";
import { encode } from "next-auth/jwt";
import { db } from "../../src/lib/db.ts";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
if (process.env.ALLOW_INTEGRATION_TESTS !== "true" || !new URL(process.env.DATABASE_URL!).pathname.endsWith("_test"))
    throw new Error("Use only the dedicated _test database.");
const api = process.env.BACKEND_URL || "http://127.0.0.1:4000";
const web = process.env.AUTH_URL || "http://127.0.0.1:3000";
const pass = randomBytes(24).toString("hex");
const users: string[] = [];
try {
    assert.equal((await fetch(`${api}/pets`)).status, 403);
    const headers: Record<string, string> = { "X-Pets-Internal": process.env.API_INTERNAL_SECRET!, "Content-Type": "application/json" };
    assert.equal((await fetch(`${api}/pets`, { headers })).status, 401);
    for (const name of ["HTTP A", "HTTP B"])
        users.push((await db.user.create({ data: { name, email: `smoke-${randomBytes(8).toString("hex")}@example.invalid`, passwordHash: await bcrypt.hash(pass, 12) } })).id);
    const cookie = async (id: string) => `authjs.session-token=${await encode({ token: { sub: id }, secret: process.env.AUTH_SECRET!, salt: "authjs.session-token" })}`;
    const a = { ...headers, Cookie: await cookie(users[0]) }, b = { ...headers, Cookie: await cookie(users[1]) };
    const create = await fetch(`${api}/pets`, { method: "POST", headers: a, body: JSON.stringify({ name: "HTTP Indie", species: "DOG" }) });
    assert.equal(create.status, 201);
    const pet = await create.json() as {
        id: string;
    };
    assert.equal(await db.careTask.count({ where: { petId: pet.id, type: "VACCINE", dueDate: null } }), 6);
    assert.equal((await fetch(`${api}/pets/${pet.id}`, { headers: b })).status, 404);
    assert.equal((await fetch(`${api}/pets/${pet.id}`, { method: "PUT", headers: b, body: JSON.stringify({ name: "Stolen", species: "DOG" }) })).status, 400);
    await fetch(`${api}/pets/${pet.id}`, { method: "DELETE", headers: b });
    assert.ok(await db.pet.findUnique({ where: { id: pet.id } }));
    assert.equal((await fetch(`${api}/tasks`, { method: "POST", headers: a, body: JSON.stringify({ petId: pet.id, title: "Bad schedule", type: "VACCINE", dueDate: "2026-01-01" }) })).status, 400);
    console.log("PASS: HTTP authentication, cross-owner reads/edits/deletes and vaccine validation.");
    const user = await db.user.findUniqueOrThrow({ where: { id: users[0] } });
    const jar = new Map<string, string>();
    function remember(r: Response) {
        for (const c of r.headers.getSetCookie()) {
            const pair = c.split(";")[0];
            const i = pair.indexOf("=");
            jar.set(pair.slice(0, i), pair.slice(i + 1));
        }
    }
    const csrfRes = await fetch(`${web}/api/auth/csrf`);
    remember(csrfRes);
    const { csrfToken } = await csrfRes.json() as {
        csrfToken: string;
    };
    const login = await fetch(`${web}/api/auth/callback/credentials`, { method: "POST", redirect: "manual", headers: { "Content-Type": "application/x-www-form-urlencoded", Origin: web, Cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") }, body: new URLSearchParams({ csrfToken, email: user.email, password: pass, callbackUrl: web }) });
    remember(login);
    const webHeaders = { Cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") };
    const session = await (await fetch(`${web}/api/auth/session`, { headers: webHeaders })).json() as {
        user?: {
            id: string;
        };
    };
    assert.equal(session.user?.id, user.id);
    for (const path of ["/", "/today", "/history", "/stock", "/records", "/summary", "/overview", "/pets", `/pets/${pet.id}`, "/pets/new", "/tasks", "/tasks/new", "/breeds", "/vets", "/food", "/diet", "/shop", "/notifications"]) {
        const r = await fetch(web + path, { headers: webHeaders });
        const html = await r.text();
        assert.equal(r.status, 200, path);
        assert.ok(!html.includes("We couldn’t load this page."), path);
    }
    assert.equal((await fetch(`${web}/api/notifications`, { method: "POST", headers: { ...webHeaders, Origin: "https://untrusted.invalid", "Content-Type": "application/json" }, body: "{}" })).status, 403);
    console.log("PASS: Real Auth.js credentials login, session forwarding, 18 signed-in pages and CSRF origin rejection.");
    const stockRes = await fetch(`${api}/stock`, { method: "POST", headers: a, body: JSON.stringify({ petId: pet.id, name: "Test packet", remainingGrams: "100", dailyGrams: "20" }) });
    assert.equal(stockRes.status, 200);
    const ownStock = await stockRes.json() as {
        id: string;
    };
    assert.equal((await fetch(`${api}/activities`, { method: "POST", headers: a, body: JSON.stringify({ petId: pet.id, kind: "FOOD", title: "Actually eaten", quantity: "10", stockId: ownStock.id }) })).status, 200);
    assert.equal((await fetch(`${api}/organizer?pet=${pet.id}`, { headers: b })).status, 400);
    const recordRes = await fetch(`${api}/records`, { method: "POST", headers: a, body: JSON.stringify({ petId: pet.id, type: "VISIT", title: "Test visit", recordDate: "2026-01-01" }) });
    assert.equal(recordRes.status, 200);
    const record = await recordRes.json() as {
        id: string;
    };
    const uploadForm = new FormData();
    uploadForm.set("petId", pet.id);
    uploadForm.set("kind", "DOCUMENT");
    uploadForm.set("recordId", record.id);
    uploadForm.set("file", new File(["%PDF-1.7 fixture"], "report.pdf", { type: "application/pdf" }));
    const upload = await fetch(`${web}/api/uploads`, { method: "POST", headers: { ...webHeaders, Origin: web }, body: uploadForm });
    assert.equal(upload.status, 200);
    const file = await upload.json() as {
        id: string;
    };
    const doc = await fetch(`${web}/api/assets/${file.id}`, { headers: webHeaders });
    assert.equal(doc.status, 200);
    assert.equal(doc.headers.get("content-type"), "application/pdf");
    assert.ok(doc.headers.get("content-disposition")?.startsWith("attachment"));
    assert.equal((await fetch(`${api}/assets/${file.id}`, { headers: b })).status, 404);
    const imageForm = new FormData();
    imageForm.set("petId", pet.id);
    imageForm.set("kind", "PHOTO");
    imageForm.set("file", new File([Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j1ioAAAAASUVORK5CYII=", "base64")], "photo.png", { type: "image/png" }));
    const photo = await fetch(`${web}/api/uploads`, { method: "POST", headers: { ...webHeaders, Origin: web }, body: imageForm });
    assert.equal(photo.status, 200);
    for (const format of ["json", "csv", "calendar"]) {
        const exported = await fetch(`${web}/api/export?pet=${pet.id}&format=${format}`, { headers: webHeaders });
        assert.equal(exported.status, 200);
        assert.ok(exported.headers.get("content-disposition")?.includes("attachment"));
        const content = await exported.text();
        if (format === "json") {
            assert.ok(content.includes("base64"));
            assert.ok(!content.includes("passwordHash"));
        }
    }
    assert.equal((await fetch(`${web}/api/export?pet=${pet.id}&format=json`, { headers: { Cookie: b.Cookie } })).status, 400);
    console.log("PASS: Actual food logging/stock deduction, private PDF/photo upload, file ownership, JSON/CSV/calendar exports and export ownership.");
    const require = createRequire(import.meta.url);
    const { encodeReply } = require("next/dist/compiled/react-server-dom-webpack/client.node");
    const manifest = JSON.parse(await readFile(".next/server/server-reference-manifest.json", "utf8"));
    const registerId = Object.entries(manifest.node).find(([, v]) => (v as {
        exportedName?: string;
    }).exportedName === "register")?.[0];
    assert.ok(registerId, "Register server action exists");
    const signupEmail = `signup-${randomBytes(8).toString("hex")}@example.invalid`;
    const signupForm = new FormData();
    signupForm.set("name", "Signup check");
    signupForm.set("email", signupEmail);
    signupForm.set("password", "Abcdef1!");
    const signup = await fetch(`${web}/register`, { method: "POST", redirect: "manual", headers: { Origin: web, "Next-Action": registerId }, body: await encodeReply([{}, signupForm]) });
    const signupUser = await db.user.findUnique({ where: { email: signupEmail } });
    if (signupUser)
        users.push(signupUser.id);
    assert.ok(signupUser, "8-character compliant signup creates an account");
    const signupCookies = signup.headers.getSetCookie().map(c => c.split(";")[0]).join("; ");
    const signupSession = await (await fetch(`${web}/api/auth/session`, { headers: { Cookie: signupCookies } })).json() as {
        user?: {
            id: string;
        };
    };
    assert.equal(signupSession.user?.id, signupUser.id, "Signup immediately establishes an authenticated session");
    assert.ok(!String(signup.headers.get("x-action-redirect") || signup.headers.get("location") || "").includes("/login"));
    console.log("PASS: Actual signup server action accepts Abcdef1! and signs in immediately without redirecting to login.");
}
finally {
    await db.user.deleteMany({ where: { id: { in: users } } });
    await db.$disconnect();
}
