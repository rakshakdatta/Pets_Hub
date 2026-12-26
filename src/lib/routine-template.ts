import type { DietPlan, Kind } from "./models.ts";
import { everydayFood } from "./everyday-food.ts";
export type RoutineItem = {
    key: string;
    title: string;
    time: string;
    repeatEveryDays: number;
};
export type RoutinePet = {
    species: Kind;
    customBreed?: string | null;
    breed?: {
        name: string;
    } | null;
    lifeStage?: string | null;
};
export function starterPlan(pet: RoutinePet): DietPlan {
    const ref = everydayFood(pet.species, pet.customBreed || pet.breed?.name), young = pet.lifeStage === "YOUNG";
    const meals: Record<Kind, {
        label: string;
        time: string;
    }[]> = {
        DOG: young ? [{ label: "Morning meal", time: "07:00" }, { label: "Midday meal", time: "11:00" }, { label: "Afternoon meal", time: "15:00" }, { label: "Evening meal", time: "19:00" }] : [{ label: "Breakfast", time: "08:00" }, { label: "Dinner", time: "19:00" }],
        CAT: [{ label: "Morning meal", time: "07:30" }, { label: "Midday meal", time: "13:00" }, { label: "Evening meal", time: "19:30" }],
        BIRD: [{ label: "Refresh usual species-specific food", time: "08:00" }, { label: "Check food and remove leftovers", time: "18:00" }],
        FISH: [{ label: "Check label-guided feeding", time: "08:30" }],
        HAMSTER: [{ label: "Evening food / foraging check", time: "19:30" }],
        RABBIT: [{ label: "Refresh hay and usual greens", time: "08:00" }, { label: "Top up hay; check usual pellet portion", time: "18:00" }]
    };
    const care: Record<Kind, [
        string,
        string,
        string
    ][]> = {
        DOG: [["morning", "Morning walk / toilet break", "06:30"], ["play", "Play and enrichment", "16:30"], ["evening", "Evening walk / toilet break", "21:00"]],
        CAT: [["litter", "Check litter area", "08:30"], ["play", "Play and enrichment", "18:00"], ["settle", "Quiet evening check-in", "21:00"]],
        BIRD: [["environment", "Check enclosure and perches", "09:00"], ["enrichment", "Safe enrichment / interaction", "16:00"], ["settle", "Prepare a quiet resting space", "20:00"]],
        FISH: [["equipment", "Check filter, equipment and fish behaviour", "09:00"], ["evening", "Evening aquarium check", "19:00"]],
        HAMSTER: [["environment", "Quiet water-dispenser / enclosure check", "08:00"], ["enrichment", "Evening enrichment; let a sleeping hamster rest", "20:30"]],
        RABBIT: [["hay", "Check hay remains available", "13:00"], ["enrichment", "Safe exploration and enrichment", "17:00"], ["environment", "Check enclosure and resting area", "20:00"]]
    };
    return { foodName: ref.options[0], dailyGrams: null, waterMl: null, source: null, confirmed: false, meals: meals[pet.species], waterTimes: pet.species === "FISH" ? [] : ["07:00", "18:30"], notes: "Keep the familiar food while checking suitability. These editable clock times are a starter timetable, not a clinical schedule. Follow the product label for portions and individual feeding frequency.", generated: true, routineVersion: 1, remindersEnabled: true, routine: care[pet.species].map(([key, title, time]) => ({ key, title, time, repeatEveryDays: 1 })), references: [ref.source, ...(pet.species === "DOG" ? ["https://www.bluecross.org.uk/advice/dog/food-and-weight/feeding-your-dog"] : [])], continuousFood: pet.species === "RABBIT" ? "Hay / suitable grass stays available between checks; these slots are not the only feeding opportunities." : null };
}
