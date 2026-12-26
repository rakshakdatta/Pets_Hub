import { organizerContext } from "@/lib/pet-context";
import { ActivityList, WeightHistory } from "@/components/organizer-common";
import { PrintButton } from "@/components/organizer-forms";
import { Empty } from "@/components/cards";
import { formatDate } from "@/lib/dates";
export default async function Summary({ searchParams }: {
    searchParams: Promise<{
        pet?: string;
    }>;
}) {
    const { pet, data } = await organizerContext((await searchParams).pet);
    if (!pet || !data)
        return <Empty title="Select a pet to print a summary" href="/pets">Your private care summary appears here.</Empty>;
    return <article className="print-summary">
        <div className="page-heading">
            <div>
                <span className="eyebrow">OWNER-RECORDED INFORMATION · PETS HUB</span>
                <h1>{pet.name} · Vet visit summary</h1>
                <p>{pet.customBreed || pet.breed?.name || pet.species} · Birth date: {pet.birthDate ? formatDate(new Date(pet.birthDate)) : "Unknown"}</p>
            </div>
            <PrintButton />
        </div>
        <section className="panel">
            <h2>Important details</h2>
            <p>Owner-reported allergies / ingredients to avoid: {pet.allergies || "Not recorded"}</p>
            <p>Usual vet: {pet.usualVet || "Not recorded"} · {pet.vetPhone || ""}</p>
            <p>Emergency contact: {pet.emergencyName || "Not recorded"} · {pet.emergencyPhone || ""}</p>
            <p className="pre-line">{pet.notes}</p>
        </section>
        <section className="panel">
            <h2>Current food & water plan</h2>
            <p>{pet.dietPlan?.foodName || "Not recorded"}</p>
            <p>Daily food: {pet.dietPlan?.dailyGrams ? `${pet.dietPlan.dailyGrams} g (owner-confirmed)` : "No quantity recorded"}</p>
            <p>Water monitoring reference: {pet.dietPlan?.waterMl ? `${pet.dietPlan.waterMl} ml, not a water restriction` : "Not recorded"}</p>
            <p>Source: {pet.dietPlan?.source || "Not recorded"}</p>
        </section>
        <section className="panel">
            <h2>Weight measurements</h2>
            <WeightHistory activities={data.activities} />
        </section>
        <section className="panel">
            <h2>Health records</h2>{data.records.map(r => <div className="record-print" key={r.id}>
                <h3>{formatDate(new Date(r.recordDate))} · {r.title}</h3>
                <p>{r.vetName}</p>
                <p className="pre-line">{r.notes}</p>
                <p className="muted">{r.source}</p>
                <small>Attachments: {r.assets.map(a => a.name).join(", ") || "None"}</small>
            </div>)}</section>
        <section className="panel">
            <h2>Recent actual care</h2>
            <ActivityList activities={data.activities.slice(0, 30)} />
        </section>
        <p className="footnote">This summary contains owner-entered observations and documents. It is not a diagnosis or a prescription. Confirm vaccine schedules and clinical decisions with the vet. Attach original documents separately when needed.</p>
    </article>;
}
