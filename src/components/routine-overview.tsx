import Link from "next/link";
import type { PetView } from "@/lib/models";
import { PetPhotoButton } from "./pet-photo-button";
import { PetAvatar } from "./pet-avatar";
import { speciesLabel } from "./icons";
import { everydayFood } from "@/lib/everyday-food";
import { splitPortions } from "@/lib/portions";
export function clockLabel(value: string) { const [h, m] = value.split(":").map(Number); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`; }
export function RoutineHero({ pet, done, total }: {
    pet: PetView;
    done: number;
    total: number;
}) {
    return <section className="routine-hero">
        <div className="routine-hero-copy">
            <span className="routine-kicker">
                <span />DAILY PLAN</span>
            <h1>{pet.name}’s daily plan.<br />
                <em>Food, activity & care.</em>
            </h1>
            <p>Your routine is ready to follow.<br className="desktop-only" /> Change the times whenever you need to.</p>
            <div className="routine-hero-actions">
                <Link href={`/diet?pet=${pet.id}&edit=1`} className="button light">Edit routine <span>↗</span>
                </Link>
                <span className="routine-progress">{total ? `${done} of ${total} done today` : "Your next day is ready"}</span>
            </div>
        </div>
        <div className="routine-hero-pet">
            <div className="routine-pet-orbit" />
            <PetPhotoButton petId={pet.id} petName={pet.name} photoId={pet.photoId} />
            <PetAvatar species={pet.species} breedName={pet.customBreed || pet.breed?.name} photo={pet.photoId ? `/api/assets/${pet.photoId}` : pet.breed?.traits.photo} />
            <div className="routine-pet-label">
                <span>BREED</span>
                <strong>{pet.customBreed || pet.breed?.name || speciesLabel[pet.species]}</strong>
            </div>
        </div>
    </section>;
}
export function FoodSummary({ pet }: {
    pet: PetView;
}) {
    const p = pet.dietPlan;
    if (!p)
        return null;
    const parts = splitPortions(p.dailyGrams, p.meals.length);
    return <section className="routine-card food-summary">
        <div className="routine-card-heading">
            <span className="routine-icon food-icon">◒</span>
            <div>
                <span className="eyebrow">ON THE MENU</span>
                <h2>Everyday food</h2>
            </div>
            <span className="subtle-badge">{p.meals.length} {pet.species === "RABBIT" || pet.species === "BIRD" ? "checks" : "slots"}</span>
        </div>
        <h3>{p.foodName}</h3>
        <p className="routine-card-note">{p.continuousFood || "Species-appropriate food for the everyday routine."}</p>
        <div className="meal-summary-list">{p.meals.map((m, i) => <div key={i}>
            <span>{m.label}</span>
            <strong>{clockLabel(m.time)}{parts[i] !== null && <small> · {parts[i]} g</small>}</strong>
        </div>)}</div>
        <div className="routine-card-footer">
            <span>{p.dailyGrams ? `${p.dailyGrams} g/day · confirmed source saved` : "Portion: follow the food label / your vet’s plan"}</span>
            <Link href={`/diet?pet=${pet.id}&edit=1`}>Edit ↗</Link>
        </div>
    </section>;
}
export function WaterSummary({ pet }: {
    pet: PetView;
}) {
    const p = pet.dietPlan, fish = pet.species === "FISH";
    return <section className="routine-card water-summary">
        <div className="routine-card-heading">
            <span className="routine-icon water-icon">♧</span>
            <div>
                <span className="eyebrow">{fish ? "HABITAT CARE" : "ALWAYS WITHIN REACH"}</span>
                <h2>{fish ? "Aquarium checks" : "Fresh water, all day"}</h2>
            </div>
        </div>
        <p>{fish ? "Your routine includes aquarium equipment and behaviour checks, rather than a drinking-water target." : "Keep clean drinking water available between these check-ins."}</p>{!fish && <div className="water-time-chips">{p?.waterTimes.map(t => <span key={t}>{clockLabel(t)}</span>)}</div>}{p?.waterMl && <small>Recorded intake reference: {p.waterMl} ml · not a water limit</small>}</section>;
}
export function RoutineNotes({ pet }: {
    pet: PetView;
}) {
    const ref = everydayFood(pet.species, pet.customBreed || pet.breed?.name);
    return <div className="routine-notes">
        <span>ⓘ</span>
        <div>
            <strong>Made to be a starting point.</strong>
            <p>Clock times are editable suggestions. Keep familiar food and adjust care to age, health and the product label. {pet.species === "DOG" ? "Walks have no preset duration; puppies and dogs with health restrictions need individual advice. " : ""}{pet.allergies ? `Check ingredients against recorded allergies: ${pet.allergies}. ` : ""}<a href={ref.source} target="_blank" rel="noreferrer">Care reference ↗</a>
            </p>
        </div>
    </div>;
}
