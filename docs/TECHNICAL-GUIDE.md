# Technical guide

Run commands in this guide from the repository root.

A local pet-care organiser for everyday food, walks, health records and reminders. Add a pet to get an editable starter routine, then track what actually happened throughout the day.

Supports **dogs, cats, birds, fish, hamsters and rabbits**. India defaults include Asia/Kolkata time, DD-MM-YYYY dates, Indian breed choices and shopping links.

The app runs on your computer. It uses no paid API, model, hosting service or payment-card integration. External data and maps are optional; profiles, routines, records and reminders use local MySQL storage.

## Features

| Area | What it does |
| --- | --- |
| Accounts | Register and sign in; registration signs you in immediately. Passwords require at least eight characters, including uppercase, lowercase, a digit and a special character. |
| Pet profiles | Multiple pets, a breed or custom Other option, optional birth date, notes, allergies, vet and emergency contacts, and a personal profile photo. |
| Breed library | 72 starter entries across six species, including Indian Pariah dogs and Indian domestic cats, with optional external imports. Unknown facts stay empty. |
| Today | Selected pet's timeline, next activity, overdue care, food and water summary, and completion or skip actions. |
| Automatic routines | Editable species-specific meal, water and activity slots. Dogs get walk/toilet-break slots; other animals get relevant play, habitat or enclosure checks. |
| Daily food | Ordinary species-appropriate staple suggestions. Planned portions and actual consumption are recorded separately. |
| Care planner | One-time or repeating care tasks and vet-confirmed vaccine records, with source references and due dates. |
| Device reminders | A separate worker queues due tasks; browser/device notifications and a persistent inbox show them. |
| Activity history | Record food, water, walks, weight, care and notes; review completed and skipped tasks. |
| Food stock | Track packets, measured consumption, remaining stock and low-stock status. |
| Health records | Vet visits, vaccination notes, private images or PDFs, and printable summaries. |
| Nearby vets | Leaflet map, location on request, and city search when location permission is refused. |
| Food finder and shopping | Optional community food labels, species-specific essentials, shopping search links and saved favourites. No checkout or affiliate tracking. |
| Export | Owner-scoped JSON, CSV and calendar exports. |

All eight original build stages are represented: setup and schema, login, profiles, breed pages, care and vaccines, the reminder worker, vet map, and food suggestions. The initial brief is preserved in [docs/ORIGINAL-README.md](../docs/ORIGINAL-README.md); its unchecked boxes describe the initial plan, not current implementation status.

## Stack and architecture

| Part | Technology |
| --- | --- |
| Frontend | Next.js App Router, React, TypeScript, Tailwind CSS |
| Backend | Separate Node.js HTTP server using Node's native HTTP API |
| Authentication | Auth.js credentials sessions and bcrypt password hashing |
| Database | MySQL Community Server and Prisma ORM |
| Reminder process | Node.js and node-cron |
| Map | Leaflet, OpenStreetMap tiles and Overpass |
| Tests | Node's built-in test runner and assertions |

```mermaid
flowchart LR
    Browser[Browser] --> Frontend[Next.js frontend :3000]
    Frontend -->|Session and internal secret| Backend[Node.js API :4000]
    Backend --> Prisma[Prisma]
    Prisma --> DB[(Local MySQL :33318)]
    Worker[Separate reminder worker] -->|Prisma: routines and reminder queue| DB
    Backend -->|Cached optional lookups| Sources[External data APIs]
    Browser -->|Map tiles when opened| OSM[OpenStreetMap]
```

Next.js renders the interface and manages the browser session. Business operations, ownership checks, uploads and external integrations run in the separate Node backend. The worker runs independently of web requests. API responses and request cooldowns are stored in MySQL; there is no Redis or Redux.

## Local setup

### Requirements

- Node.js **22.18 or later in the 22.x line**, or **24 or later**, with npm.
- MySQL Community Server **8.0 or 8.4** binaries. On Windows, the launcher detects standard installation folders; it does not need a new Windows service.
- Git.

The following commands work in Windows PowerShell. Install dependencies and set up the database once:

```powershell
git clone https://github.com/rakshakdatta/Pets_Hub.git
cd Pets_Hub
npm ci
npm run setup
```

For an existing checkout at `D:\Projects\Pet Hub`, run the last two commands from that directory instead of cloning again.

Setup creates `.env`, generates local secrets, initialises a private MySQL data directory, creates a restricted database user, applies the checked-in migrations and seeds the breed library. It preserves existing accounts and pets when run again. There is no shared demo password; create an account in the app.

### Start everything with one command

```powershell
npm run local
```

Open **[http://127.0.0.1:3000](http://127.0.0.1:3000)**. The command starts MySQL, the Node backend, the frontend and the reminder worker. Press **Ctrl+C** to stop the processes that launcher started. Data remains in `.local/mysql-data`.

Use `127.0.0.1` consistently: switching to `localhost` changes the origin used for cookies and notification permissions.

### Start processes separately

Run each command in its own terminal, from the project root:

| Process | Command | Default address |
| --- | --- | --- |
| Database | `npm run db:start` | `127.0.0.1:33318` |
| Backend | `npm run backend` | `http://127.0.0.1:4000` |
| Frontend | `npm run dev` | `http://127.0.0.1:3000` |
| Reminders | `npm run worker` | No HTTP port |

For a local production frontend build, run `npm run build`, then use `npm start` instead of `npm run dev`. Keep the database, backend and worker running separately. No hosting or deployment is needed.

### Environment configuration

All settings are listed in [.env.example](../.env.example). Keep actual values in the ignored `.env` file.

| Setting | Purpose |
| --- | --- |
| `DATABASE_URL` | MySQL connection; generated for the managed local database by setup. |
| `AUTH_SECRET` | Auth.js session secret; generated by setup. |
| `API_INTERNAL_SECRET` | Private frontend-to-backend secret; generated by setup. |
| `AUTH_URL`, `BACKEND_URL` | Local frontend and backend addresses. |
| `MYSQL_BIN` | MySQL binaries directory if automatic detection fails. |
| `MYSQL_PORT` | Managed database port; defaults to `33318`. |
| `DOG_API_KEY`, `CAT_API_KEY` | Optional free-plan breed import keys. |
| `API_USER_AGENT` | Identifying request header; replace `YOUR_EMAIL` with your contact address. |
| `OVERPASS_URL` | Overpass server used for vet and city searches. |
| `NEXT_PUBLIC_OSM_TILE_URL` | Map tile source; changing it requires rebuilding the frontend. |
| `ALLOW_INTEGRATION_TESTS` | Leave `false` for the normal app database. |

Set `MYSQL_PORT` before the first setup if the default port is occupied. Changing an already initialised managed database's port also requires updating its ignored client configuration and `DATABASE_URL`.

To use an existing MySQL instance, set `LOCAL_MYSQL_MANAGED=false` and your own `DATABASE_URL`. Create the database and restricted user yourself, set both secrets, then run `npm run db:generate`, `npm run db:migrate` and `npm run db:seed`. In this mode the launcher uses your existing database without starting or stopping its service.

## Using the app

1. Register an account and add your pet, choosing a breed or Other.
2. Open Today to see its prepared routine. Use **Edit routine** to change meal slots, walk times or other activities.
3. Use **Add photo** under the pet picture, or upload a photo from its profile. JPEG, PNG and WebP photos up to 2 MB are supported.
4. Enter measured food or water amounts only when you have an appropriate product-label or vet reference. Unknown amounts stay empty.
5. Mark activities done or skipped. Record actual consumption to update history and, when selected, food stock.
6. Enable device alerts from Notifications. Permission is requested only after that action.
7. Open Nearby vets when needed. Choose **Use my location** or search for an Indian city.

## Routines and reminders

Starter routines use species-specific templates rather than an external model. Dogs have walk/toilet breaks and play; cats have litter checks and play; birds have enclosure and enrichment checks; fish have feeding and aquarium checks; hamsters have evening activities; rabbits have hay, water and enclosure checks.

Clock times are editable planning defaults. The app does not prescribe walking duration, calories, food grams or drinking-water millilitres. Breed and profile information provide context; they do not establish a medical or nutritional prescription. Water checks remind owners to maintain access, not limit drinking.

Routine creation is serialised per pet, preserving customised plans and history. First activation moves already-passed slots to tomorrow to avoid retroactive alerts. The worker maintains each new day's tasks and respects paused routines. More detail is in [docs/AUTOMATIC-ROUTINES.md](../docs/AUTOMATIC-ROUTINES.md).

The separate worker checks immediately at startup and then every minute. It selects incomplete tasks whose India date and optional time are due. Vaccine reminders also require vet confirmation. A unique reminder record per task and an atomic database insert prevent duplicate queue entries across worker restarts.

An authenticated tab polls every 30 seconds when device alerts are enabled. The backend atomically claims an alert before returning it, preventing two tabs from claiming the same task. The persistent inbox remains available if a toast is missed.

**Notification limits:** the computer, database and worker must run to queue reminders, and a permitted app tab must remain open to show device alerts. A minimised tab can work, but browser throttling, Windows settings or Focus Assist may delay or suppress a toast. There is no notification after the browser fully closes. Delivery uses an at-most-once claim: a crash after claiming can lose the toast. No email is sent.

## Optional external data

No API key is needed for the core app. Optional Dog API and Cat API keys belong in `.env`; authenticated imports require your own free-plan access. Anonymous breed requests returned HTTP 403 during development, and imports with personal keys have not been verified. If a provider requires payment or a card, leave that integration disabled.

| Source | Use | MySQL cache |
| --- | --- | --- |
| The Dog API / The Cat API | Optional breed metadata | 30 days |
| Dog CEO | Reference dog image | 30 days |
| GBIF | Scientific-name taxonomy lookup | 90 days |
| Open Pet Food Facts | Community product labels | 7 days |
| Overpass | Nearby vets / exact city lookup | 1 day / 30 days |

Imports and searches are explicit actions, with validated responses and cached successful results. Missing response fields stay empty. External services require internet and may be unavailable; saved data and the local starter library remain usable.

Map location permission is requested only on the vet page after a button press. Searches are bounded, with persistent cooldowns and no automatic search on map movement. OpenStreetMap tiles retain attribution, normal browser caching and Referer headers. There is no tile prefetch or offline tile download. See the [OSM tile policy](https://operations.osmfoundation.org/policies/tiles/) and [Overpass shared-resource guidance](https://dev.overpass-api.de/overpass-doc/en/preface/commons.html).

Official API contracts and care references are recorded in [docs/SOURCES.md](../docs/SOURCES.md).

## Data and security

- Passwords use bcrypt with cost 12; sessions use Auth.js encrypted HttpOnly cookies. bcrypt's 72-byte password limit is enforced.
- The Node API verifies the session and checks ownership for pets, tasks, stock, records, attachments and exports. A pet ID alone does not grant access.
- Inputs are validated on the server. Requests use origin checks, server-action protections and a private internal API secret. Basic authentication throttling persists in MySQL.
- Profile photos and record attachments are stored privately in MySQL. Upload signatures, supported types and sizes are checked; PDFs are served as attachments.
- `.env`, `.local`, logs, installed dependencies and build output are ignored by Git. `.env.example`, migrations, seed data and the dependency lockfile are included.
- JSON exports exclude password hashes and secrets. CSV exports escape spreadsheet formulas.

Core relationships are `User -> Pet -> CareTask`, with a unique reminder log per task. Pets also own activity logs, food stock, health records, assets and favourite products. Shared breed references and API caches are separate from owner data. See [prisma/schema.prisma](../prisma/schema.prisma) and [prisma/migrations](../prisma/migrations).

Birth and due dates use MySQL `DATE`; eligibility is evaluated in **Asia/Kolkata**, independently of the computer's timezone. Completion timestamps represent actual events. Task completion, activity creation and the next repeating occurrence are transactional and idempotent.

Do not delete `.local/mysql-data` to reset code: it contains your pets and accounts. Keep database backups and `.local/admin.cnf` private. JSON export is useful for inspection and portability, but automatic restore is not implemented; use MySQL backups for database recovery.

## Verification

Run from the project root:

```powershell
npm test
npm run typecheck
npm run build
```

Unit tests cover dates, leap years, India timezone boundaries, recurrence, reminder selection, input validation, portions, stock and routine templates.

Database integration and HTTP tests require a **separate test checkout/environment and a disposable database whose name ends in `_test`**, with `ALLOW_INTEGRATION_TESTS=true`. Apply migrations and seed that test database first. Never point these commands at your real pet database:

```powershell
npm run test:integration
# Start the test backend and frontend before this command:
npm run test:http
```

Integration coverage includes ownership, concurrent reminder queueing and claiming, idempotent task completion, routines, stock deductions and uploads. HTTP checks exercise real Auth.js login, 18 signed-in pages, owner isolation, origin rejection and exports. `npm run worker:preview` previews reminder selection against the configured database.

## Limits and values to verify

- Vaccine ages, doses, intervals and automatic clinical schedules are deliberately absent. Confirm local applicability, classification, dates and sources with a vet before enabling vaccine reminders.
- Exact food portions, water quantities, exercise duration and medical diets require an appropriate label or individual vet plan. Starter times and general food categories do not replace that plan.
- Breed traits not supplied by verified data remain unknown. The starter library is a general reference, not a complete veterinary encyclopedia.
- Check clinic details, hours and availability before travelling. Community map and product data can be incomplete.
- Native notification appearance depends on permission and OS settings; fully closed-browser/background push is not implemented.
- Password reset, email verification, checkout, automatic export restore and veterinary review of all content are not implemented.
- The launcher has been exercised on Windows. This is personal local software, not a hardened hosted multi-tenant service.

## Project layout

```text
src/app/             Pages, layouts, server actions and frontend API handlers
src/components/      Shared interface, map, notification and upload components
src/lib/             Validation, ownership, routines, dates and database operations
scripts/backend.ts   Separate Node HTTP backend
scripts/worker.ts    Separate reminder and routine worker
scripts/local.mjs    Local setup and process launcher
prisma/              Schema, SQL migrations and seed entry point
data/                Species starter data
tests/               Unit, database integration and HTTP checks
docs/                Original brief, sources and feature notes
.env.example         Configuration template without secrets
```

## Explaining the project in an interview

The main design choice is separating responsibilities: Next.js handles presentation and sessions, the Node API owns application operations, MySQL stores both relational data and durable queues, and a separate worker processes scheduled work.

Authentication establishes who is signed in; ownership checks decide which pet records that person can access. Database constraints and transactions handle repeated submissions and concurrent workers. Calendar dates use an explicit India timezone so reminders do not depend on the host timezone. External services are optional and cached so the core app remains useful without them.

Useful trade-offs to discuss are using MySQL instead of adding Redis, selecting deterministic editable routines instead of a model, keeping medical quantities unknown, and choosing duplicate prevention plus a persistent inbox over claiming guaranteed device-notification delivery.
