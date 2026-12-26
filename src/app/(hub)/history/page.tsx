import Link from "next/link";
import { organizerContext } from "@/lib/pet-context";
import { PetTabs, ActivityList, WeightHistory } from "@/components/organizer-common";
import { ActivityForm } from "@/components/organizer-forms";
import { Empty } from "@/components/cards";
import { indiaDate } from "@/lib/dates";
export default async function History({ searchParams }: {
    searchParams: Promise<{
        pet?: string;
        kind?: string;
    }>;
}) {
    const q = await searchParams, { pets, pet, data } = await organizerContext(q.pet);
    if (!pet || !data)
        return <Empty title="Add a pet to build a history" href="/pets/new">Your recorded care will appear here.</Empty>;
    const recent = data.activities.filter(a => new Date(a.happenedAt).getTime() >= Date.now() - 7 * 86400000);
    const list = q.kind ? data.activities.filter(a => a.kind === q.kind) : data.activities;
    return <>
        <div className="page-heading">
            <div>
                <span className="eyebrow">PLANNED CARE → RECORDED CARE</span>
                <h1>{pet.name}’s history</h1>
                <p className="muted">Last seven days at a glance. The timeline shows up to 1,000 latest entries; CSV exports all entries.</p>
            </div>
            <a className="button secondary" href={`/api/export?format=csv&pet=${pet.id}`}>Export CSV ↧</a>
        </div>
        <PetTabs pets={pets} pet={pet} path="/history" />
        <div className="summary-strip">{["FOOD", "WATER", "CARE", "WALK"].map(k => <span key={k}>
            <strong>{recent.filter(a => a.kind === k && a.status !== "SKIPPED").length}</strong> {k.toLowerCase()} events</span>)}</div>
        <div className="dashboard-columns">
            <section className="panel">
                <div className="tabs">{["", "FOOD", "WATER", "WEIGHT", "CARE", "WALK", "NOTE"].map(k => <Link key={k} className={(q.kind || "") === k ? "selected" : ""} href={`/history?pet=${pet.id}${k ? `&kind=${k}` : ""}`}>{k || "All"}</Link>)}</div>
                <ActivityList activities={list} />
            </section>
            <aside>
                <section className="panel">
                    <h2>Weight history</h2>
                    <WeightHistory activities={data.activities} />
                </section>
                <section className="panel">
                    <h2>Add an observation</h2>
                    <ActivityForm petId={pet.id} stock={data.stock} weight={q.kind === "WEIGHT"} />
                </section>
            </aside>
        </div>
    </>;
}
