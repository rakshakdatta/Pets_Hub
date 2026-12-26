import Link from "next/link";
import { organizerContext } from "@/lib/pet-context";
import { DietForm } from "@/components/diet-form";
import { FoodSummary, WaterSummary, RoutineNotes, clockLabel } from "@/components/routine-overview";
import { PetTabs } from "@/components/organizer-common";
import { Empty } from "@/components/cards";
export default async function Diet({ searchParams }: {
    searchParams: Promise<{
        pet?: string;
        edit?: string;
    }>;
}) {
    const q = await searchParams, { pets, pet } = await organizerContext(q.pet);
    if (!pet)
        return <Empty title="A routine is ready once we know your pet" href="/pets/new" button="Add a pet">Pets Hub will prepare food, water and animal-specific activities automatically.</Empty>;
    const editing = q.edit === "1";
    return <>
        <div className="page-heading">
            <div>
                <span className="eyebrow">{editing ? "MAKE IT YOUR OWN" : "PREPARED BY PETS HUB"}</span>
                <h1>{editing ? "Edit" : "Your"} daily routine</h1>
                <p className="muted">{editing ? "Adjust the prepared food, water, walks and care times." : "A simple, editable plan for " + pet.name + " — ready without a setup form."}</p>
            </div>
            <Link className="button secondary" href={editing ? `/diet?pet=${pet.id}` : `/diet?pet=${pet.id}&edit=1`}>{editing ? "← View routine" : "Edit routine ↗"}</Link>
        </div>
        <PetTabs pets={pets} pet={pet} path="/diet" />
        {editing ? <div className="routine-editor">
            <DietForm key={pet.id} pet={pet} />
        </div> : <>
            <div className="routine-plan-grid">
                <FoodSummary pet={pet} />
                <WaterSummary pet={pet} />
            </div>
            <section className="routine-card">
                <div className="routine-section-heading">
                    <div>
                        <span className="eyebrow">{pet.species === "DOG" ? "WALKS, PLAY & COMFORT" : "MORE THAN MEALTIMES"}</span>
                        <h2>Care for a happy {pet.species.toLowerCase()}</h2>
                    </div>
                    <Link href={`/diet?pet=${pet.id}&edit=1`}>Edit activities ↗</Link>
                </div>
                <div className="routine-activity-grid">{pet.dietPlan?.routine?.map(r => <article key={r.key}>
                    <span className="routine-activity-icon">✦</span>
                    <div>
                        <strong>{r.title}</strong>
                        <small>{clockLabel(r.time)} · Daily</small>
                    </div>
                </article>)}</div>
            </section>
            <div className="routine-read-actions">
                <Link href={`/today?pet=${pet.id}`} className="button">See today’s timeline →</Link>
                <Link href={`/shop?pet=${pet.id}`} className="text-link">Shop everyday essentials ↗</Link>
            </div>
            <RoutineNotes pet={pet} />
        </>}
    </>;
}
