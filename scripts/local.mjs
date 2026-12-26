import { spawn } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes } from "node:crypto";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);
const local = join(root, ".local");
mkdirSync(local, { recursive: true });
const action = process.argv[2] || "start";
const win = process.platform === "win32";
const children = [];
const delay = ms => new Promise(r => setTimeout(r, ms));
let ownedDatabase = false, mysqlBin = "", logHandle;

function run(file, args, input, silent = false) {
  return new Promise((ok, no) => {
    const child = spawn(file, args, { cwd: root, windowsHide: true, stdio: [input ? "pipe" : "ignore", silent ? "pipe" : "inherit", silent ? "pipe" : "inherit"] });
    let output = "";
    child.stdout?.on("data", c => { output += c; });
    child.stderr?.on("data", c => { output += c; });
    child.on("error", no);
    if (input) child.stdin.end(input);
    child.on("exit", code => code === 0 ? ok(output) : no(new Error(`Command failed (${file}, exit ${code}). ${silent ? "Check your MySQL setup; no credentials are printed." : "See output above."}`)));
  });
}
function nodeCommand(file, args = []) { return run(process.execPath, ["--experimental-strip-types", file, ...args]); }
function envSet(name, value) {
  let content = readFileSync(".env", "utf8");
  const line = `${name}=${JSON.stringify(value)}`;
  const regex = new RegExp(`^${name}=.*$`, "m");
  content = regex.test(content) ? content.replace(regex, () => line) : `${content}\n${line}\n`;
  writeFileSync(".env", content);
  process.env[name] = value;
}
function loadEnvironment() {
  if (!existsSync(".env")) writeFileSync(".env", readFileSync(".env.example", "utf8"));
  process.loadEnvFile(".env");
}
function binary(name) { return join(mysqlBin, win ? `${name}.exe` : name); }
function detectMysql() {
  const candidates = [process.env.MYSQL_BIN, ...(win ? ["C:/Program Files/MySQL/MySQL Server 8.4/bin", "C:/Program Files/MySQL/MySQL Server 8.0/bin"] : ["/usr/bin", "/usr/local/mysql/bin", "/opt/homebrew/opt/mysql/bin"])].filter(Boolean);
  mysqlBin = candidates.find(p => existsSync(join(p, win ? "mysqld.exe" : "mysqld"))) || "";
  if (!mysqlBin) throw new Error("Install free MySQL Community Server (no account/card), then set MYSQL_BIN in .env to its bin folder.");
}
async function ping() {
  try { await run(binary("mysqladmin"), [`--defaults-extra-file=${join(local, "admin.cnf")}`, "--connect-timeout=2", "ping"], null, true); return true; }
  catch { return false; }
}
async function startDatabase() {
  if (process.env.LOCAL_MYSQL_MANAGED === "false") { console.log("Using the existing MySQL from DATABASE_URL."); return; }
  detectMysql();
  const port = Number(process.env.MYSQL_PORT || 33318);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error("Choose a MYSQL_PORT between 1024 and 65535.");
  const data = join(local, "mysql-data"), cfg = join(local, "admin.cnf");
  let first = !existsSync(join(data, "mysql"));
  if (first && action !== "setup") throw new Error("Run npm run setup once before starting the app.");
  if (first) {
    mkdirSync(data, { recursive: true });
    await run(binary("mysqld"), ["--no-defaults", "--initialize-insecure", `--datadir=${data}`], null, true);
    writeFileSync(cfg, `[client]\nhost=127.0.0.1\nport=${port}\nuser=root\nprotocol=tcp\n`);
  }
  if (!existsSync(cfg)) throw new Error("Managed DB credentials are missing. Restore .local/admin.cnf or configure an existing MySQL manually.");
  if (await ping()) {
    const actual = (await run(binary("mysql"), [`--defaults-extra-file=${cfg}`, "-N", "-e", "SELECT @@datadir"], null, true)).trim();
    if (resolve(actual).toLowerCase() !== resolve(data).toLowerCase()) throw new Error("That port belongs to another database. Choose another MYSQL_PORT.");
    console.log("Pets Hub MySQL already running.");
  } else {
    const { openSync } = await import("node:fs");
    logHandle = openSync(join(local, "mysql-process.log"), "a");
    const child = spawn(binary("mysqld"), ["--no-defaults", `--datadir=${data}`, `--port=${port}`, "--bind-address=127.0.0.1", "--mysqlx=OFF", `--log-error=${join(local, "mysql-error.log")}`], { cwd: root, windowsHide: true, stdio: ["ignore", logHandle, logHandle] });
    child.on("error", () => {});
    ownedDatabase = true;
    for (let i = 0; i < 40 && !await ping(); i++) { if (child.exitCode !== null) throw new Error("MySQL did not start. See .local/mysql-error.log. The port may be occupied."); await delay(500); }
    if (!await ping()) throw new Error("MySQL startup timed out; see .local/mysql-error.log.");
  }
  if (first) {
    const rootPass = randomBytes(32).toString("hex"), appPass = randomBytes(32).toString("hex");
    await run(binary("mysql"), [`--defaults-extra-file=${cfg}`], `CREATE DATABASE IF NOT EXISTS pets_hub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\nCREATE USER 'pets_hub'@'127.0.0.1' IDENTIFIED BY '${appPass}';\nGRANT ALL PRIVILEGES ON pets_hub.* TO 'pets_hub'@'127.0.0.1';\nALTER USER 'root'@'localhost' IDENTIFIED BY '${rootPass}';\n`, true);
    writeFileSync(cfg, `[client]\nhost=127.0.0.1\nport=${port}\nuser=root\npassword=${rootPass}\nprotocol=tcp\n`);
    envSet("DATABASE_URL", `mysql://pets_hub:${appPass}@127.0.0.1:${port}/pets_hub`);
  }
  console.log(`Pets Hub MySQL: 127.0.0.1:${port} (private .local data folder)`);
}
async function stop() {
  for (const child of children) {
    if (child.exitCode === null) {
      if (win) { try { await run("taskkill.exe", ["/PID", String(child.pid), "/T", "/F"], null, true); } catch {} }
      else child.kill("SIGTERM");
    }
  }
  if (ownedDatabase && mysqlBin) { try { await run(binary("mysqladmin"), [`--defaults-extra-file=${join(local, "admin.cnf")}`, "shutdown"], null, true); } catch {} }
}
let stopping = false;
async function shutdown(code = 0) { if (stopping) return; stopping = true; await stop(); process.exit(code); }
process.on("SIGINT", () => shutdown()); process.on("SIGTERM", () => shutdown());
try {
  loadEnvironment();
  if (action === "setup") {
    for (const key of ["AUTH_SECRET", "API_INTERNAL_SECRET"]) if (!process.env[key]) envSet(key, randomBytes(32).toString("base64url"));
    await startDatabase();
    await nodeCommand("node_modules/prisma/build/index.js", ["generate"]);
    await nodeCommand("node_modules/prisma/build/index.js", ["migrate", "deploy"]);
    await nodeCommand("prisma/seed.ts", [/* Native TS support in Node 22.18+. */]);
    console.log("Setup complete. Start everything with: npm run local");
    await shutdown();
  } else {
    await startDatabase();
    if (action === "database") {
      console.log("Database running. Keep this terminal open; Ctrl+C stops it.");
      setInterval(() => {}, 60_000);
    } else if (action === "start") {
      for (const [file, args] of [["scripts/backend.ts", []], ["scripts/worker.ts", []], ["node_modules/next/dist/bin/next", ["dev", "--hostname", "127.0.0.1"]]]) {
        // Next re-launches its dev server with NODE_OPTIONS; --env-file cannot be
        // forwarded that way. The launcher has already loaded .env for all children.
        const flags = file.endsWith(".ts") ? ["--experimental-strip-types"] : [];
        const child = spawn(process.execPath, [...flags, file, ...args], { cwd: root, env: process.env, windowsHide: true, stdio: "inherit" });
        children.push(child);
        child.on("error", () => shutdown(1));
        child.on("exit", code => { if (!stopping) { console.error(`A Pets Hub process exited (${code}). Stopping the others.`); shutdown(code || 1); } });
      }
      console.log("Frontend: http://127.0.0.1:3000 • Node backend: http://127.0.0.1:4000 • Ctrl+C stops all processes started here.");
    } else throw new Error("Use setup, start, or database.");
  }
} catch (error) { console.error(error.message); await shutdown(1); }
