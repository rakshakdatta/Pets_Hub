# Daily organizer update

The local app now opens on **Today**, with a persistent pet selector. Select the pet, see its time-ordered tasks, record actual care, then review its history.

- **Today:** meals, water checks, care and dated vaccine tasks appear together. Done and Skip close one occurrence and record its outcome. Repeating tasks create the next occurrence without duplicating the action. Optional measured amounts and notes distinguish actual consumption from planned portions.
- **Activity history:** food, water events, care, walks, measured weight and notes. The weekly summary counts recorded events; it does not diagnose or infer missing measurements. The timeline shows the latest 1,000 entries. CSV export includes all recorded activity. Weight history has a simple chart and exact measurements in a table.
- **Food stock:** add packets with their actual remaining grams, optional expiry and a confirmed daily usage rate. If no rate is entered, the saved food plan is used. Without either, the run-out estimate stays empty. A meal deducts stock only when its actual amount and packet are explicitly selected. Atomic database updates prevent concurrent deductions from making stock negative. Add another packet when restocking; removing a packet preserves its historical activity.
- **Pet profile:** personal photo, owner-reported allergies, usual vet and phone, emergency contact, owner-selected life stage/size and fit measurements. Record weight through Activity history. Unknown values remain unknown. Uploaded personal photos override breed illustrations.
- **Health records:** a dated timeline of vet visits, certificates, documents and notes. Add an image/PDF attachment to a saved record. Image types are PNG/JPEG/WebP, with a 2 MB limit for pet photos; record attachments may also be PDF, up to 5 MB. The backend checks file signatures and ownership. Files remain in local MySQL, not a public folder; PDF documents download as attachments.
- **Vet summary:** open from Health records or the pet profile and use Print / save as PDF. It includes emergency details, the saved food/water plan, weights, record notes and recent activity. Original attachments are named in the printout and can be downloaded separately.
- **Exports:** private JSON archive for one pet or all your pets, including attachments as base64; activity CSV; open dated care as an ICS calendar snapshot. These exports contain no password hashes or application secrets. JSON is a personal archive, not an automatic restore feature. Keep exported health data private. The private SQL backup in `.local/before-organizer.sql` preserves pre-update database data.
- **Shopping:** the selected pet carries into shopping. Filters use species, owner-selected life stage, size and category. Fit and ingredient notes are visible, and favourite product/search links are saved per pet. Results are not medically vetted, ingredient-checked or guaranteed to fit. Purchases and current INR prices stay on retailer sites; no affiliate codes or automatic checkout are added.

All additions use the existing Next.js, Node.js, Prisma and MySQL stack. No new dependency, paid service, hosting, push provider or deployment was introduced. Browser notification limits remain: the worker and a permitted app tab must run; Windows may suppress or delay toasts.

Validation completed: 25 unit tests, 15 isolated MySQL integration tests, type check and production build. Real HTTP checks covered 18 authenticated pages, signup/login, private PDF/photo upload and download, cross-owner file/export rejection, food logging with stock deduction, and JSON/CSV/calendar downloads.

Start as before:

```powershell
cd 'D:\Projects\Pet Hub'
npm run local
```

Open http://127.0.0.1:3000. Your existing accounts, pets, schedules and plans are preserved by an additive migration. Existing completed tasks remain in the care planner; the new activity log records actions made after this update, without fabricating historical consumption.
