# Pets Hub

A personal, India-based pet care app for dogs, cats, birds, fish, hamsters and rabbits. It runs locally and must cost nothing.

## Features

1. Pet profiles for all six species
2. Breed or species information (lifespan, size, temperament, diet, unsafe foods, housing)
3. Care tasks and vaccine tracking, core and optional
4. Email reminders
5. Nearby vet map
6. Food suggestions with shopping search links

Not in scope: hosting, video calls with vets, affiliate links, diagnosis or prescriptions.

## Stack

| Part | Choice |
|---|---|
| App | Next.js (App Router) + TypeScript |
| Styling | Tailwind CSS |
| Database | MySQL Community Server (local) |
| Database access | Prisma |
| Login | Auth.js with email and password, hashed with bcrypt |
| Reminders | node-cron worker + Brevo (free plan) |
| Maps | Leaflet + OpenStreetMap (Overpass API) |

No Redux and no Redis for now.

## Data sources

| Data | Source |
|---|---|
| Dog breeds and photos | The Dog API, Dog CEO |
| Cat breeds | The Cat API |
| Bird and fish names | GBIF |
| Pet food | Open Pet Food Facts, plus hand-written entries |
| Rabbit, hamster, bird and fish care | Hand-written JSON seed files |
| Indie dogs and Indian domestic cats | Hand-written |
| Vaccines | Hand-written from WSAVA guidelines, checked with a vet |

API results are saved in MySQL so the app does not call them on every page load.

## Data model (first draft)

- `users`: id, name, email (unique), password_hash
- `breeds`: id, species, name, source, traits (JSON)
- `pets`: id, user_id, species, breed_id (optional), name, birth_date
- `care_tasks`: id, pet_id, type, title, due_date, repeat_every_days (optional), is_core, completed_at
- `reminder_log`: id, care_task_id (unique), sent_at

One user has many pets. One pet has many care tasks. One breed has many pets. A care task has at most one reminder log entry.

Completing a repeating task creates the next one.

## Vaccines

| Species | Core |
|---|---|
| Dog | Distemper, adenovirus, parvovirus, rabies (India) |
| Cat | Panleukopenia, calicivirus, herpesvirus, rabies (India) |
| Rabbit | Ask a local vet what is available and advised |
| Hamster, pet bird, fish | No routine schedule in this app |

Ages and intervals are not filled in yet. Take them from the WSAVA guidelines and a vet, and record the source. Show "Confirm with your vet" beside every schedule.

## India settings

- Time zone: Asia/Kolkata
- Date format: DD-MM-YYYY
- Currency: INR

## Known limits

- Reminders are sent only while the laptop and worker are running. The worker sends overdue ones when it starts.
- Internet is needed for APIs, maps and email.
- OpenStreetMap may be missing some vet clinics.

## Build stages

- [ ] 1. Project setup, MySQL, Prisma schema
- [ ] 2. Login
- [ ] 3. Pet profiles
- [ ] 4. Breed data and pages
- [ ] 5. Care tasks and vaccines
- [ ] 6. Reminder worker
- [ ] 7. Vet map
- [ ] 8. Food suggestions
