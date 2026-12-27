<p align="center"><img src="src/app/icon.svg" alt="Pets Hub paw icon" width="64"></p>

<h1 align="center">Pets Hub</h1>

<p align="center"><strong>Everyday care, planned around your pets.</strong></p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white">
  <img alt="Node.js backend" src="https://img.shields.io/badge/Backend-Node.js-339933?logo=node.js&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/Language-TypeScript-3178C6?logo=typescript&logoColor=white">
  <img alt="MySQL" src="https://img.shields.io/badge/Database-MySQL-4479A1?logo=mysql&logoColor=white">
</p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#testing">Testing</a> ·
  <a href="docs/TECHNICAL-GUIDE.md">Technical guide</a>
</p>

Pets Hub is a local pet-care organiser for profiles, daily routines, health records and device reminders. Add a pet, get an editable starter routine, and track meals, walks and everyday care in one place.

Built for **dogs, cats, birds, fish, hamsters and rabbits**, with India defaults including Asia/Kolkata time, DD-MM-YYYY dates, Indian breed choices and shopping links.

![Pets Hub Today dashboard](docs/screenshots/today.jpg)

*Today's care plan, shown with fictional demo data.*

## Features

| Area | What you can do |
| --- | --- |
| **Pet profiles** | Manage multiple pets, choose a breed or Other, upload a profile photo, and save vet and emergency contacts. |
| **Today** | Follow a time-ordered care timeline, see what is next, and mark activities done or skipped. |
| **Prepared routines** | Start with editable meals, water checks and species-specific activities, including dog walk slots. |
| **Food and stock** | Keep everyday food choices, measured consumption, remaining food and low-stock status together. |
| **Health records** | Organise visits, vaccination notes, private attachments and printable summaries. |
| **Device reminders** | Queue due care through a separate worker, with browser/device alerts and a persistent inbox. |
| **Breed library** | Browse 72 starter entries, including Indian Pariah dogs and Indian domestic cats. |
| **Nearby vets** | Search an OpenStreetMap view using requested location access or an Indian city name. |
| **Shopping and exports** | Explore species-specific product search links, save favourites, and export your own records. |

## Screenshots

The three screenshots use a separate demo account with fictional pets; no personal pet records are shown.

| Pet profiles | Prepared daily routine |
| --- | --- |
| [![Pet profiles](docs/screenshots/pets.jpg)](docs/screenshots/pets.jpg) | [![Daily routine](docs/screenshots/daily-routine.jpg)](docs/screenshots/daily-routine.jpg) |

## A day with Pets Hub

1. **Add your pet.** Choose its species and breed, then add a photo if you want.
2. **Review the starter routine.** Adjust meal slots, walks, play or enclosure checks through **Edit routine**.
3. **Record actual care.** Keep completed activities and measured consumption separate from the plan.
4. **Stay organised.** Review history, food stock, health records and upcoming tasks.

Starter routines are planning templates. Food quantities, water amounts, exercise duration and vaccine schedules require appropriate product-label or vet guidance; unknown values stay empty.

## Quick start

**Requirements:** Git, Node.js 22.18+ within the 22.x line or Node.js 24+, and MySQL Community Server 8.0/8.4 binaries. The local launcher has been tested on Windows.

```powershell
git clone https://github.com/rakshakdatta/Pets_Hub.git
cd Pets_Hub
npm ci
npm run setup
npm run local
```

Open **[Pets Hub](http://127.0.0.1:3000)** and create an account. Setup generates local secrets, applies Prisma migrations and seeds the starter library. **Core features work without API keys.**

For subsequent sessions, start all four processes with:

```powershell
npm run local
```

| Process | Local address |
| --- | --- |
| Next.js frontend | `http://127.0.0.1:3000` |
| Node.js backend | `http://127.0.0.1:4000` |
| Managed MySQL database | `127.0.0.1:33318` |
| Reminder worker | Separate process; no HTTP port |

Ctrl+C stops processes started by the launcher. Your database stays in the ignored `.local/mysql-data` folder. Use `127.0.0.1` consistently because sessions and notification permissions depend on the browser origin.

The launcher uses a separate project database rather than changing existing MySQL services. Set `MYSQL_BIN` in `.env` if it cannot find your MySQL installation. [Detailed setup and individual commands](docs/TECHNICAL-GUIDE.md#local-setup).

## Architecture

```mermaid
flowchart LR
    Browser[Browser] --> Frontend[Next.js frontend]
    Frontend --> API[Separate Node.js API]
    API --> Prisma[Prisma]
    Prisma --> Database[(MySQL)]
    Worker[Reminder worker] -->|Routines and reminder queue| Database
    API -->|Cached requests| Sources[Optional data APIs]
```

Next.js handles presentation and the Auth.js browser session. The separate Node API handles database operations, server validation, ownership checks, uploads and integrations. A node-cron worker maintains routines and queues reminders independently of page requests.

MySQL stores relational records, API caches and persistent reminder state. Transactions, unique constraints and atomic claims prevent repeated submissions or multiple tabs from duplicating the same reminder occurrence.

## Stack

| Component | Technology |
| --- | --- |
| Interface | Next.js App Router, React, TypeScript, Tailwind CSS |
| Backend | Native Node.js HTTP server |
| Authentication | Auth.js credentials sessions and bcrypt |
| Persistence | MySQL Community Server and Prisma |
| Scheduling | Separate Node.js worker with node-cron |
| Maps | Leaflet, OpenStreetMap and Overpass |
| Tests | Node's built-in test runner |

## Configuration and integrations

Keep actual credentials in ignored `.env`. [.env.example](.env.example) documents the settings; setup generates the required local application and database secrets.

Optional integrations include Dog/Cat breed imports, Dog CEO reference images, GBIF taxonomy, Open Pet Food Facts labels and Overpass vet searches. Results are cached in MySQL. Dog and Cat API keys are optional; use only the providers' free access if enabling those imports.

Location is requested only after **Use my location** on the vet page. City search is available if permission is refused. Map searches are bounded, with attribution, caching and no tile prefetch. [Integration details and references](docs/SOURCES.md).

## Testing

```powershell
npm test
npm run typecheck
npm run build
```

Unit coverage includes date calculations, India timezone boundaries, recurrence, reminder selection, input validation, portions and routine templates.

The repository also includes database and HTTP checks for ownership, reminder concurrency, idempotent completion, uploads and exports. These require a **separate `_test` database** with `ALLOW_INTEGRATION_TESTS=true`; keep them away from your real pet records. [Verification guide](docs/TECHNICAL-GUIDE.md#verification).

## Scope and data care

- The app runs locally; hosting or deployment is not required.
- Device alerts require the computer, database, worker and a permitted app tab to remain running. Fully closed-browser push is not implemented.
- Vaccine ages, doses and intervals are not generated. Confirm applicable care and numerical amounts with a vet or an appropriate product label.
- Pet records, tasks, uploads and exports are owner-scoped. Profile photos and documents are stored privately in MySQL.
- Shopping uses search links and favourites; checkout is not implemented.
- Keep `.env`, `.local`, backups and provider keys private. The local database is not part of the repository.

Detailed notification guarantees, medical-content limits and remaining features are preserved in the [technical guide](docs/TECHNICAL-GUIDE.md#limits-and-values-to-verify).

---

**Further reading:** [Technical guide](docs/TECHNICAL-GUIDE.md) · [Automatic routines](docs/AUTOMATIC-ROUTINES.md) · [Official references](docs/SOURCES.md)
