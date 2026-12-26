# Automatically prepared routines

Pets Hub prepares a species-specific starter food and care routine when a pet is added. The worker also prepares existing pets and maintains each new calendar day's routine. Owners see the plan immediately and can choose **Edit routine**; they no longer need to create a plan first.

Dogs receive meal slots, water checks, morning/evening walk or toilet-break slots, and enrichment. Cats receive food, water, litter-area checks and play. Birds receive species-specific food checks, water, enclosure/perch checks and enrichment. Fish receive label-guided feeding and aquarium/equipment checks. Hamster feeding and interaction use evening slots; a sleeping hamster is not woken for play. Rabbits have hay/food and water checks, enclosure care and enrichment, with hay/appropriate grass remaining available between checks.

Exact clock times are editable planning defaults, not veterinary prescriptions. The app does not invent grams, calories, drinking-water millilitres, vaccine schedules or walk durations. Food remains ordinary species-appropriate staple feed; its product label and the individual vet plan determine portions and feeding frequency. Puppies, pets with health restrictions, pregnancy or other special needs require suitable adjustments. For puppies, outdoor access must follow the vet's vaccination guidance.

Existing food choices, confirmed portions and history are preserved. Routine creation and completion serialize on the pet's database row, avoiding duplicate occurrences during simultaneous requests. The first activation schedules already-passed slots for tomorrow rather than sending a burst of retroactive alerts. Subsequent days are maintained by the separate worker. Pausing the routine is respected; saving edits updates open generated tasks without replaying delivered reminders.

Today now has a prepared-routine hero, next-up status, a time-ordered care timeline, food/water summary cards and a collapsed extra-activity form. Earlier overdue care remains available in a disclosure. The Daily routine page is a read-only overview by default; forms are shown only after choosing Edit. Logged consumption remains separate from planned portions.

References: [Blue Cross dog feeding](https://www.bluecross.org.uk/advice/dog/food-and-weight/feeding-your-dog), [Blue Cross cat food](https://www.bluecross.org.uk/advice/cat/food-and-weight/cat-food), [RSPCA birds](https://www.rspca.org.uk/adviceandwelfare/pets/birds), [RSPCA fish](https://www.rspca.org.uk/adviceandwelfare/pets/fish), [Blue Cross hamster care](https://www.bluecross.org.uk/advice/hamster/hamster-care), [RSPCA rabbit diet](https://www.rspca.org.uk/adviceandwelfare/pets/rabbits/diet). These references support general species-care choices, not a universal timetable or individual prescription.

The implementation uses the existing stack and local processes. No AI model, external routine-generation service, additional dependency or hosting was introduced.
