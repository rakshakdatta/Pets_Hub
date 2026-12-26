# Pets Hub — local pet care for India

Next.js App Router + TypeScript + Tailwind frontend, **separate Node.js HTTP backend**, local MySQL Community Server with Prisma, Auth.js credentials sessions with bcrypt, node-cron reminder worker, Leaflet + OpenStreetMap/Overpass.

The original feature brief is in `docs/ORIGINAL-README.md`. Your later instructions take precedence: **device notifications replace email/Brevo**, the backend is a separate Node.js process, and nothing is hosted or deployed. No Redux, Redis, paid services, payment cards, Express or Spring Boot are used. Native Node.js and browser APIs avoid additional frameworks.

## Run on this Windows computer

Node.js 22.18+ (or 24+) and MySQL Community Server 8.0/8.4 binaries are needed. The launcher detects the standard Windows MySQL installation. It creates a **separate project database**, not a Windows service, and does not change your existing MySQL installation or databases.

One-time setup, from PowerShell:

```powershell
cd 'D:\Projects\Pet Hub'
npm ci
npm run setup
```

After setup, **one command starts database + backend + frontend + reminder worker**:

```powershell
npm run local
```

Open **http://127.0.0.1:3000**, register a local account and add a pet. Keep this exact hostname rather than switching to localhost: cookies and device permissions are origin-specific. Press **Ctrl+C** in the launcher terminal to stop the processes it started. Your data stays in `.local/mysql-data`.

Individual commands, if desired (each needs its own terminal):

| Process | Command | Address |
|---|---|---|
| MySQL database | `npm run db:start` | `127.0.0.1:33318` |
| Node.js backend | `npm run backend` | `http://127.0.0.1:4000` |
| Next.js frontend | `npm run dev` | `http://127.0.0.1:3000` |
| Reminder worker | `npm run worker` | Local background queue, no HTTP port |

For the production frontend, run `npm run build`, then `npm start` instead of `npm run dev`. Database, backend and worker are still separate local processes. This is a local build, not a deployment.

`npm run setup` creates ignored `.env` secrets, initializes a private MySQL data directory, creates a restricted database account, applies migrations and seeds 72 starter entries across six species, including Indian Pariah dogs and Indian domestic cats. It stops its MySQL process after setup. Re-running setup preserves existing accounts and pets.

If auto-detection fails, set `MYSQL_BIN` in `.env` to the directory containing `mysqld.exe`, `mysql.exe` and `mysqladmin.exe`. Set `MYSQL_PORT` **before initial setup** if 33318 is occupied. Changing an initialized managed database's port also requires updating `.local/admin.cnf` and `DATABASE_URL`.

## API keys and cost

No key is needed to use local profiles, tasks, device reminders, seed references, Dog CEO, GBIF, Open Pet Food Facts or Overpass. No email key is used.

`DOG_API_KEY` and `CAT_API_KEY` are optional keys from the providers' **free** plans. Leave blank to try anonymous access; their breed endpoints may return 401/403 without a key. The app does not subscribe, charge, upgrade, add a card or call paid/pro endpoints. If a provider's free terms change or it asks for a payment card, leave that integration off and keep using local data. Populate keys only in `.env`, then restart backend. Set a contact address in `API_USER_AGENT` for courteous source requests.

Imports are explicit buttons in the breed library. API data is validated and saved in MySQL: breeds/photos for 30 days, GBIF taxonomy for 90 days, food labels for seven days, nearby vets for one day and city lookup for 30 days. Failed requests preserve saved responses. There is no API call on every breed page load. APIs and maps require internet; core local features do not.

## Device notifications

Open **Notifications → Enable device alerts** and accept the browser permission. It is never requested automatically. Enable separately on each device/browser origin. Windows notifications must also be allowed for the browser; Focus Assist can suppress toasts.

The separate `npm run worker` process checks every minute and catches up immediately at startup. A task due today in **Asia/Kolkata** or overdue is eligible if incomplete and not already queued. Vaccine tasks also require vet confirmation. A database unique key on `care_task_id` prevents duplicate queue records, even with concurrent/restarted workers.

An authenticated tab polls every 30 seconds only when device alerts are enabled. The Node backend atomically claims notifications before returning them, so two tabs cannot display the same occurrence twice. Each toast links to its pet. Reminders remain in the persistent, owner-scoped inbox until marked read; completion marks the reminder read too.

**Limits:** the laptop, database and worker must run to queue reminders. A permitted app tab must remain open (it may be minimized) to show device alerts. There is no push server, service-worker push subscription or background notification after the browser fully closes. Browser throttling may delay polling. Delivery is **at most once**, not guaranteed exactly once: a crash after a claim or OS suppression can hide a toast; use the persistent inbox as the source of truth. No email is sent.

## Features and medical gaps

- Create, read, edit and delete your own pets, including unknown birth dates/breeds and personal notes. Species is fixed after creation so species-specific care records cannot become misleading.
- Browse/search six-species starter care, import dog/cat breed metadata, fetch an explicitly labelled Labrador photo from Dog CEO and verify bird/fish scientific names in GBIF. Missing lifespan/size facts stay empty rather than guessed. Local care text is a conservative general reference, not individualized medical advice.
- Add/edit/delete everyday care and vaccine records, core/optional classification, due dates, source references and optional repeating intervals. Completing a repeated task creates one next occurrence, preserving the original cadence and skipping missed intervals. Repeated completion submissions are idempotent.
- New dog/cat profiles include the README's core vaccine reference entries plus risk-dependent discussion entries. Rabbit profiles include a local-vet availability review. No routine schedule is supplied for hamsters, birds or fish. These entries start **without dates or intervals**.
- Every vaccine record says **Confirm with your vet**. Dates/intervals require an explicit vet-confirmed checkbox and a recorded source. The app supplies **no vaccine ages, doses or intervals**. WSAVA classification can depend on geography, age and risk; review it with your India-based vet, especially leptospirosis and FeLV. The README's core list is a starting reference, not a complete clinical plan.
- Nearby vets: location is requested only on the vet map and only on button press. If refused, use city search. A small local city list avoids unnecessary API calls; other exact Indian city names are resolved via Overpass. Searches use a bounded 5 km radius; the map never auto-searches as you pan.
- Food suggestions provide species-specific shopping categories, non-affiliate India shopping search links and optional community product labels. No prices, nutritional scoring, therapeutic diets or portion sizes are fabricated. Check species/life-stage labels and current INR prices yourself.

### Values for you to verify

1. For each vaccine: applicable product, core/risk-dependent classification for your location, initial age, doses, intervals, due dates and any required documentation. Enter only the dates/intervals/source your vet confirms; there is no dose calculator.
2. Rabbit vaccine availability and suitability in your area.
3. Species/breed-specific lifespan and size entries not yet provided by verified imported data.
4. Individual diet, housing and food suitability. The starter library is intentionally small; it is not a veterinary-reviewed encyclopedia.
5. Clinic location, opening hours, phone and availability before travel.

## OpenStreetMap usage

Overpass receives only manual, bounded searches, with an identifying User-Agent, a persistent global five-second cooldown, response caching and no bulk scraping or automatic retries. No third-party geocoder was added. Tiles load only while a user views the map, directly from the documented HTTPS URL; browser cache headers and the normal Referer are retained. Visible attribution and a map-issue link are present. No tile prefetch, offline download or tile cache bypass exists. `OVERPASS_URL` and `NEXT_PUBLIC_OSM_TILE_URL` allow changing providers without source edits (rebuild frontend for a changed public tile URL).

Policies: [OSM tiles](https://operations.osmfoundation.org/policies/tiles/), [Overpass shared resources](https://dev.overpass-api.de/overpass-doc/en/preface/commons.html). Data is © OpenStreetMap contributors, ODbL; service availability and clinic coverage are not guaranteed.

## Verification commands

```powershell
npm test
npm run typecheck
npm run build
npm run worker:preview
```

Tests cover leap/invalid dates, midnight in India, recurrence cadence and validation, plus reminder inclusion/exclusion. Database integration tests also cover ownership, breed/species matching, unconfirmed vaccine rejection, concurrent queueing/claiming and idempotent recurrence. They require an **isolated database ending in `_test`**, its own `.env` and `ALLOW_INTEGRATION_TESTS=true`; never point them at your real pet database.

```powershell
npm run test:integration
# With test database + backend + frontend already running:
npm run test:http
```

The HTTP smoke test creates temporary users, signs in through real Auth.js endpoints, checks 10 signed-in pages, cross-owner API rejection and CSRF origin rejection, then deletes its temporary users.

## How to explain this in an interview

**Four local processes.** Next.js renders the UI and handles the Auth.js browser session. A native Node HTTP API owns database operations and integrations. MySQL persists relational data and cached JSON. A separate node-cron worker queues due reminders even when no request is being served.

**Authentication and authorization differ.** The Node API verifies passwords with bcrypt (cost 12); Auth.js then issues an encrypted HttpOnly session cookie. Next.js forwards that cookie and a private internal secret to the loopback-only Node API. The API independently verifies the session and checks the user against MySQL. Every pet/task operation includes its owner in the query. IDs alone never grant access. Native browser requests cannot call private backend routes without the server-only internal secret; mutating Next.js proxy routes also check Origin, and server actions receive Next.js's CSRF protections. There is persistent basic login throttling and no CORS exposure.

**Dates are calendar dates.** Birth/due dates use MySQL DATE and UTC-midnight JavaScript representations. Eligibility compares against the current date in Asia/Kolkata, not the host computer's timezone. UI dates are DD-MM-YYYY. Completion is a timestamp; creating the next repeated occurrence and marking the old one complete happen in a transaction, with a unique predecessor constraint as a second safeguard.

**Notifications use a durable outbox.** The worker queues eligible tasks once using an atomic INSERT-SELECT and a unique task ID. Browser delivery uses an atomic conditional update. This deliberately trades guaranteed toast delivery for preventing duplicate occurrences. The persistent inbox provides recovery from browser/OS delivery gaps.

**Prisma owns schema history.** The checked-in initial SQL migration creates users, breeds, pets, care_tasks, reminder_log, api_cache and rate_buckets. Pet/task relationships cascade on deletion. Seed upserts are repeatable and do not create shared demo passwords. MySQL also provides persistent API caches and cooldowns, so no Redis is needed.

**External services are optional.** The core uses hand-written seed data. Explicit imports normalize documented fields and preserve unknowns. Cached successful responses and a stale-data fallback protect the app from network outages. No diagnosis, prescriptions, paid API calls, affiliate links, hosting or deployment are implemented.

## Maintenance and data

Keep `.env` and `.local/admin.cnf` private; never commit them. `.local` also contains database files and must not be deleted to reset code. The app database account has privileges only on its own database. Back up with MySQL `mysqldump` using a private client option file; restore into a separate database to verify a backup. Protect local data with your Windows user account and disk encryption. This is personal local software, not a hardened multi-tenant hosted service. Password reset, email verification, mobile/background push and veterinary sign-off of content are not included.

To use an already configured MySQL instance instead of the managed folder, set `LOCAL_MYSQL_MANAGED=false` and your own `DATABASE_URL` in `.env`. Create its database/user yourself, generate `AUTH_SECRET` and `API_INTERNAL_SECRET`, then run `npm run db:generate`, `npm run db:migrate`, `npm run db:seed`. In that mode `npm run local` starts the three app processes and uses your existing database; it does not start or stop your MySQL service.


## Latest requested changes

See [Daily care update](docs/DAILY-CARE-UPDATE.md) for the new 8+ character password rules, automatic signup/login, 72 breed choices and Other, breed-aware icons, daily staple food and timed water/meal planning, and species-specific shopping categories. Timed tasks wait until their HH:mm time in Asia/Kolkata; the start-of-day rule applies only when no time is set.



## Daily organizer

The home page is now Today. See [Organizer update](docs/ORGANIZER-UPDATE.md) for activity logs, measured food-stock deductions, richer profiles, private attachments, printable summaries, exports and pet-aware shopping. Existing completion history is preserved; new activity logs begin with actions recorded after this update.

