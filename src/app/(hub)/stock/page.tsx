import { organizerContext } from "@/lib/pet-context";
import { PetTabs, RemoveItem } from "@/components/organizer-common";
import { StockForm } from "@/components/organizer-forms";
import { Empty } from "@/components/cards";
import { formatDate } from "@/lib/dates";
export default async function Stock({ searchParams }: {
    searchParams: Promise<{
        pet?: string;
    }>;
}) {
    const { pets, pet, data } = await organizerContext((await searchParams).pet);
    if (!pet || !data)
        return <Empty title="Add a pet to track food stock" href="/pets/new">Keep everyday food available.</Empty>;
    return <>
        <div className="page-heading">
            <div>
                <span className="eyebrow">ORDINARY FOOD. FEWER LAST-MINUTE RUNS.</span>
                <h1>{pet.name}’s food stock</h1>
                <p className="muted">Remaining stock changes only when you record an actual food amount and choose its packet.</p>
            </div>
        </div>
        <PetTabs pets={pets} pet={pet} path="/stock" />
        <div className="dashboard-columns">
            <section>{data.stock.length ? data.stock.map(s => <article key={s.id} className="panel">
                <div className="section-heading">
                    <h2>{s.name}</h2>{s.estimate.low && <span className="badge">Low stock</span>}</div>
                <p>
                    <strong>{s.remainingGrams} g</strong> remaining</p>
                <p className="muted">{s.estimate.days === null ? "Add a confirmed daily usage rate or a daily food plan to estimate when it runs out." : `Approximately ${s.estimate.days < 1 ? "less than one" : s.estimate.days} day${s.estimate.days === 1 ? "" : "s"} left · estimated run-out ${formatDate(new Date(s.estimate.runOutDate!))}`}</p>{s.expiresOn && <p className="muted">Expiry: {formatDate(new Date(s.expiresOn))}</p>}{s.notes && <p>{s.notes}</p>}<RemoveItem kind="stock" id={s.id} />
            </article>) : <div className="panel">
                <Empty title="Add the food you already have">Record a packet’s current quantity, then deduct measured meals as you log them.</Empty>
            </div>}<p className="notice">Run-out dates are estimates at the confirmed rate, not feeding advice. Track different foods separately; no packet is reduced automatically just because a meal was planned.</p>
            </section>
            <aside className="panel">
                <h2>Add a food packet</h2>
                <StockForm pet={pet} />
            </aside>
        </div>
    </>;
}
