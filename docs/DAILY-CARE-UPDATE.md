# Daily care update

- New passwords require at least eight characters, an uppercase letter, a lowercase letter, a digit and a special character. The 72 UTF-8 byte bcrypt limit remains. Login accepts valid older account passwords; signup rules do not lock out existing users.
- Signup now creates the Auth.js session immediately and opens the overview. An actual HTTP server-action test verified a compliant eight-character password and automatic login.
- The offline starter catalogue now has 72 breed/species choices across all six species. Other allows a private custom breed/species name without adding user text to the shared breed library.
- Cards, task rows and profiles use species-aware original illustrations, with breed-dependent colours/ears/markings where supported. A verified breed reference photo is used if imported. Illustrations are approximate; they do not identify your individual animal.
- Daily food & water uses the selected pet and breed to offer ordinary staple food categories, not a different special food every day. It provides five steps: choose a staple, record confirmed quantities/source, arrange meals, arrange water checks, save and enable reminders.
- Daily gram quantities are supplied by the owner from a product label or vet plan. Equal meal splitting preserves the total to two decimal places; it does not calculate nutritional needs. Water millilitres are an optional vet-provided monitoring reference, never a ration. Unknown quantities stay empty. Fish use aquarium checks rather than a drinking-water target.
- Meal and water-check reminders support HH:mm in Asia/Kolkata. They are queued when due, not at midnight. Saving a plan updates its open generated occurrences rather than duplicating them. Completing a routine creates its next daily occurrence, retaining the time. Disabling plan reminders removes only its open generated tasks.
- Shop essentials provides species-specific search links for housing, beds, collars/harnesses/leads where appropriate, toys, bowls, grooming, carriers and aquarium accessories. No purchase is made by the app; prices remain on retailers' sites and links have no affiliate codes.

The additive migration adds custom_breed and diet_plan to pets, plus due_time and plan_key to care_tasks. Existing accounts and pets are preserved. A pre-migration backup is in the private `.local/before-daily-plans.sql` file.

Verification: 21 unit tests and 10 isolated MySQL integration tests passed. Type checking and the production build passed. Real HTTP checks passed for login, automatic signup/login, owner boundaries and 12 authenticated pages including Daily food & water and Shop essentials. OS-level toast appearance still depends on your browser permission and Windows notification settings.

General care references: [RSPCA dog diet](https://www.rspca.org.uk/adviceandwelfare/pets/dogs/diet), [Blue Cross cat food](https://www.bluecross.org.uk/advice/cat/food-and-weight/cat-food), [RSPCA rabbit diet](https://www.rspca.org.uk/adviceandwelfare/pets/rabbits/diet), and the species references linked in the planner. These general sources are not individualized food or water prescriptions.

Start all services with `npm run local` in `D:\Projects\Pet Hub`. Open http://127.0.0.1:3000, then Daily food & water. Device notifications require the worker and an open permitted app tab.
