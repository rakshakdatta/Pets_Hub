import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { createHash, timingSafeEqual } from "node:crypto";
import bcrypt from "bcrypt";
import { getToken } from "next-auth/jwt";
import { db } from "../src/lib/db.ts";
import { email, password, loginPassword, text, SPECIES } from "../src/lib/validation.ts";
import { saveDiet } from "../src/lib/diet.ts";
import { takeSlot } from "../src/lib/rate-limit.ts";
import { savePet, saveTask, finishTask } from "../src/lib/pets.ts";
import { organizerRoute } from "../src/lib/organizer.ts";
import { ensureRoutine } from "../src/lib/routine.ts";
import { vaccineTemplates, VACCINE_SOURCE } from "../src/lib/vaccines.ts";
import { claimNotifications } from "../src/lib/reminders.ts";
import { syncBreeds, searchCities, findVets, foodProducts } from "../src/lib/integrations.ts";
import { indiaDate, parseDate } from "../src/lib/dates.ts";
const secret = process.env.API_INTERNAL_SECRET;
if (!secret || secret.length < 32 || !process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 32)
    throw new Error("Run npm run setup to create local secrets first.");
const dummyHash = await bcrypt.hash("dummy-not-an-account-password", 12);
const apiUrl = new URL(process.env.BACKEND_URL || "http://127.0.0.1:4000");
if (apiUrl.hostname !== "127.0.0.1" || apiUrl.protocol !== "http:")
    throw new Error("BACKEND_URL must be a loopback HTTP URL.");
const taskInclude = { pet: { include: { breed: true } }, reminder: true } as const;
function send(res: ServerResponse, status: number, data: unknown) {
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
    res.end(JSON.stringify(data));
}
async function body(req: IncomingMessage, limit = 65536): Promise<Record<string, unknown>> {
    if (!req.headers["content-type"]?.startsWith("application/json"))
        throw new Error("JSON body required.");
    let bytes = 0;
    const chunks: Buffer[] = [];
    for await (const chunk of req) {
        bytes += chunk.length;
        if (bytes > limit)
            throw new Error("Request too large.");
        chunks.push(Buffer.from(chunk));
    }
    try {
        const parsed: unknown = JSON.parse(Buffer.concat(chunks).toString());
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
            throw new Error();
        return parsed as Record<string, unknown>;
    }
    catch {
        throw new Error("Invalid JSON body.");
    }
}
function form(data: Record<string, unknown>) {
    const f = new FormData();
    for (const [key, value] of Object.entries(data)) {
        if (typeof value !== "string" && value !== null)
            throw new Error("Form fields must be text.");
        if (value !== null)
            f.set(key, value as string);
    }
    return f;
}
async function userFor(req: IncomingMessage) {
    const headers = new Headers();
    if (req.headers.cookie)
        headers.set("cookie", req.headers.cookie);
    const token = await getToken({ req: new Request("http://127.0.0.1:4000", { headers }), secret: process.env.AUTH_SECRET!, cookieName: "authjs.session-token", secureCookie: false });
    if (!token?.sub)
        return null;
    return db.user.findUnique({ where: { id: token.sub }, select: { id: true, name: true, email: true } });
}
const server = createServer(async (req, res) => {
    try {
        const url = new URL(req.url || "/", apiUrl);
        const path = url.pathname;
        const method = req.method || "GET";
        if (path === "/health" && method === "GET") {
            await db.$queryRaw `SELECT 1`;
            return send(res, 200, { status: "ready", service: "Pets Hub Node API" });
        }
        const provided = req.headers["x-pets-internal"];
        if (typeof provided !== "string" || Buffer.byteLength(provided) !== Buffer.byteLength(secret!) || !timingSafeEqual(Buffer.from(provided), Buffer.from(secret!)))
            return send(res, 403, { error: "Forbidden." });
        if (path === "/auth/register" && method === "POST") {
            const data = await body(req);
            const name = text(data.name, "Name", 1, 80), address = email(data.email), pass = password(data.password);
            if (!await takeSlot("register:global", 3000))
                return send(res, 429, { error: "Please wait a few seconds before trying again." });
            try {
                await db.user.create({ data: { name, email: address, passwordHash: await bcrypt.hash(pass, 12) } });
            }
            catch (error) {
                if (error && typeof error === "object" && "code" in error && error.code === "P2002")
                    return send(res, 409, { error: "Cannot create this account. Try signing in or use a different email." });
                throw error;
            }
            return send(res, 201, { ok: true });
        }
        if (path === "/auth/verify" && method === "POST") {
            const data = await body(req), address = email(data.email), pass = loginPassword(data.password);
            const key = createHash("sha256").update(address).digest("hex");
            if (!await takeSlot(`login:${key}`, 1500) || !await takeSlot("login:global", 300))
                return send(res, 429, { error: "Please wait before signing in again." });
            const user = await db.user.findUnique({ where: { email: address } });
            const ok = await bcrypt.compare(pass, user?.passwordHash ?? dummyHash);
            return send(res, 200, ok && user ? { id: user.id, name: user.name, email: user.email } : null);
        }
        const user = await userFor(req);
        if (!user)
            return send(res, 401, { error: "Sign in to continue." });
        const organized = await organizerRoute(user.id, path, method, url, () => body(req, path === "/assets" ? 7100000 : 65536));
        if (organized) {
            if ("binary" in organized && organized.binary) {
                res.writeHead(200, { "Content-Type": organized.mime!, "Content-Disposition": `${"inline" in organized && organized.inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(organized.name!)}`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" });
                res.end(organized.binary);
                return;
            }
            return send(res, "status" in organized ? organized.status! : 200, organized.data);
        }
        if (path === "/me" && method === "GET")
            return send(res, 200, user);
        if (path === "/dashboard" && method === "GET") {
            const [pets, tasks, reminders, totalOpen, completed] = await Promise.all([
                db.pet.findMany({ where: { userId: user.id }, include: { breed: true }, orderBy: { createdAt: "desc" } }),
                db.careTask.findMany({ where: { pet: { userId: user.id }, completedAt: null, dueDate: { not: null, lte: parseDate(indiaDate()) } }, include: taskInclude, orderBy: { dueDate: "asc" }, take: 8 }),
                db.reminderLog.findMany({ where: { task: { pet: { userId: user.id } }, readAt: null }, include: { task: { include: taskInclude } }, orderBy: { queuedAt: "desc" }, take: 5 }),
                db.careTask.count({ where: { pet: { userId: user.id }, completedAt: null } }),
                db.careTask.count({ where: { pet: { userId: user.id }, completedAt: { not: null }, skippedAt: null } })
            ]);
            return send(res, 200, { pets, tasks, reminders, totalOpen, completed });
        }
        if (path === "/pets" && method === "GET")
            return send(res, 200, await db.pet.findMany({ where: { userId: user.id }, include: { breed: true }, orderBy: { createdAt: "desc" } }));
        if (path === "/pets" && method === "POST") {
            const id = await savePet(user.id, form(await body(req)));
            const pet = await db.pet.findFirstOrThrow({ where: { id, userId: user.id } });
            // Schedule-free reference entries. Optional/risk-dependent entries need a vet review.
            await db.careTask.createMany({ data: vaccineTemplates.filter(v => v.species === pet.species).map(v => ({ petId: id, type: "VACCINE", title: v.title, isCore: v.isCore, source: VACCINE_SOURCE, notes: "Confirm with your vet. Age, dose, date and interval are not supplied by this app." })) });
            await ensureRoutine(user.id, id);
            return send(res, 201, { id });
        }
        const dietRoute = path.match(/^\/pets\/([a-zA-Z0-9_-]+)\/diet$/);
        if (dietRoute && method === "PUT")
            return send(res, 200, await saveDiet(user.id, dietRoute[1], await body(req)));
        const petRoute = path.match(/^\/pets\/([a-zA-Z0-9_-]+)$/);
        if (petRoute) {
            const id = petRoute[1];
            if (method === "GET") {
                const pet = await db.pet.findFirst({ where: { id, userId: user.id }, include: { breed: true, tasks: { include: taskInclude, orderBy: { dueDate: "asc" } } } });
                return send(res, pet ? 200 : 404, pet ?? { error: "Pet not found." });
            }
            if (method === "PUT")
                return send(res, 200, { id: await savePet(user.id, form(await body(req)), id) });
            if (method === "DELETE") {
                await db.pet.deleteMany({ where: { id, userId: user.id } });
                return send(res, 200, { ok: true });
            }
        }
        if (path === "/tasks" && method === "GET")
            return send(res, 200, await db.careTask.findMany({ where: { pet: { userId: user.id } }, include: taskInclude, orderBy: [{ completedAt: "asc" }, { dueDate: "asc" }] }));
        if (path === "/tasks" && method === "POST")
            return send(res, 201, { id: await saveTask(user.id, form(await body(req))) });
        const taskRoute = path.match(/^\/tasks\/([a-zA-Z0-9_-]+)(\/(?:complete|skip))?$/);
        if (taskRoute) {
            const id = taskRoute[1];
            if (taskRoute[2] && method === "POST") {
                await finishTask(user.id, id, taskRoute[2] === "/skip", await body(req));
                return send(res, 200, { ok: true });
            }
            if (method === "GET") {
                const task = await db.careTask.findFirst({ where: { id, pet: { userId: user.id } }, include: taskInclude });
                return send(res, task ? 200 : 404, task ?? { error: "Task not found." });
            }
            if (method === "PUT")
                return send(res, 200, { id: await saveTask(user.id, form(await body(req)), id) });
            if (method === "DELETE") {
                await db.careTask.deleteMany({ where: { id, pet: { userId: user.id } } });
                return send(res, 200, { ok: true });
            }
        }
        if (path === "/breeds" && method === "GET")
            return send(res, 200, await db.breed.findMany({ orderBy: [{ species: "asc" }, { name: "asc" }] }));
        if (path === "/breeds/sync" && method === "POST")
            return send(res, 200, { message: await syncBreeds((await body(req)).source) });
        if (path === "/notifications" && method === "GET")
            return send(res, 200, await db.reminderLog.findMany({ where: { task: { pet: { userId: user.id } } }, include: { task: { include: taskInclude } }, orderBy: { queuedAt: "desc" } }));
        if (path === "/notifications/claim" && method === "POST")
            return send(res, 200, await claimNotifications(user.id));
        const readRoute = path.match(/^\/notifications\/([a-zA-Z0-9_-]+)\/read$/);
        if (readRoute && method === "POST") {
            await db.reminderLog.updateMany({ where: { id: readRoute[1], task: { pet: { userId: user.id } } }, data: { readAt: new Date() } });
            return send(res, 200, { ok: true });
        }
        if (path === "/maps/cities" && method === "POST")
            return send(res, 200, await searchCities((await body(req)).city));
        if (path === "/maps/vets" && method === "POST") {
            const b = await body(req);
            return send(res, 200, await findVets(b.lat, b.lon));
        }
        if (path === "/food" && method === "POST")
            return send(res, 200, await foodProducts((await body(req)).species));
        return send(res, 404, { error: "Route not found." });
    }
    catch (error) {
        const known = error instanceof Error && error.name === "Error" && !("code" in error);
        // Prisma, JWT and network internals are never returned to the browser.
        send(res, known ? 400 : 500, { error: known ? error.message : "The local backend could not complete this request. Check MySQL and your setup." });
    }
});
server.requestTimeout = 45000;
server.headersTimeout = 10000;
server.listen(Number(apiUrl.port || 4000), "127.0.0.1", () => console.log(`Pets Hub Node backend: ${apiUrl.origin}`));
for (const signal of ["SIGINT", "SIGTERM"] as const)
    process.on(signal, () => server.close(async () => { await db.$disconnect(); process.exit(0); }));
