import Link from "next/link";
import { organizerContext } from "@/lib/pet-context";
import { PetTabs } from "@/components/organizer-common";
import { TaskOutcome, ActivityForm } from "@/components/organizer-forms";
import { RoutineHero, FoodSummary, WaterSummary, RoutineNotes, clockLabel } from "@/components/routine-overview";
import { Empty } from "@/components/cards";
import { indiaDate, indiaTime, formatDate } from "@/lib/dates";
export default async function Today({ searchParams }: {
    searchParams: Promise<{
        pet?: string;
        view?: string;
    }>;
}) {
    const q = await searchParams, { pets, pet, data } = await organizerContext(q.pet);
    if (!pet || !data)
        return <div className="panel">
            <Empty title="Their routine starts with a profile" href="/pets/new" button="Add a pet">We’ll prepare everyday food, water and species-specific care automatically.</Empty>
        </div>;
    const today = indiaDate(), tomorrow = new Date(new Date(today + "T00:00:00Z").getTime() + 86400000).toISOString().slice(0, 10);
    const dated = data.tasks.filter(t => t.dueDate?.slice(0, 10) === today), done = dated.filter(t => t.completedAt && !t.skippedAt).length;
    const ordered = [...data.tasks].sort((a, b) => (a.dueDate || "").localeCompare(b.dueDate || "") || (a.dueTime || "00:00").localeCompare(b.dueTime || "00:00"));
    const next = ordered.find(t => !t.completedAt && t.dueDate && ((t.dueDate.slice(0, 10) === today && (t.dueTime || "00:00") >= indiaTime()) || t.dueDate.slice(0, 10) > today));
    const visible = ordered.filter(t => (t.dueDate?.slice(0, 10) === today || t.dueDate?.slice(0, 10) === tomorrow) && (q.view === "meals" ? t.planKey?.startsWith("diet:meal:") : q.view === "care" ? !t.planKey?.startsWith("diet:meal:") : true));
    const overdue = ordered.filter(t => !t.completedAt && t.dueDate && t.dueDate.slice(0, 10) < today);
    const low = data.stock.filter(s => s.estimate.low).length;
    return <>
        <div className="routine-page-top">
            <div>
                <span className="eyebrow">A LITTLE CARE, EVERY DAY</span>
                <h2>Your daily companion</h2>
            </div>
            <span className="date-chip">◷ {formatDate(new Date(today))} · IST</span>
        </div>
        <PetTabs pets={pets} pet={pet} path="/today" />
        <RoutineHero pet={pet} done={done} total={dated.length} />
        <div className="routine-status-row">
            <div>
                <span className="status-symbol">◷</span>
                <span>
                    <small>NEXT UP</small>
                    <strong>{next ? next.title.split(": ")[0] : "A quiet moment"}</strong>
                </span>
                <time>{next?.dueTime ? clockLabel(next.dueTime) : "All caught up"}</time>
            </div>
            <div>
                <span className="status-symbol">✓</span>
                <span>
                    <small>TODAY’S CARE</small>
                    <strong>{dated.length ? `${done} done · ${dated.filter(t => !t.completedAt).length} left` : "Ready for tomorrow"}</strong>
                </span>
            </div>
            <Link href={`/stock?pet=${pet.id}`}>
                <span className="status-symbol">◒</span>
                <span>
                    <small>FOOD CUPBOARD</small>
                    <strong>{low ? `${low} packet${low > 1 ? "s" : ""} running low` : "Your food stock"}</strong>
                </span>
                <span>↗</span>
            </Link>
        </div>
        <div className="routine-content-grid">
            <section className="routine-card day-timeline">
                <div className="routine-section-heading">
                    <div>
                        <span className="eyebrow">SMALL MOMENTS. HAPPY COMPANIONS.</span>
                        <h2>Today & next up</h2>
                    </div>
                    <Link href={`/diet?pet=${pet.id}&edit=1`}>Edit ↗</Link>
                </div>
                <div className="routine-filter-tabs">{[["", "All care"], ["meals", "Food"], ["care", "Activities & water"]].map(([v, n]) => <Link className={(q.view || "") === v ? "selected" : ""} key={v} href={`/today?pet=${pet.id}${v ? `&view=${v}` : ""}`}>{n}</Link>)}</div>
                <div className="routine-timeline-list">{visible.map(t => {
                    const meal = t.planKey?.includes("meal"), water = t.planKey?.includes("water"), future = (t.dueDate?.slice(0, 10) || today) > today;
                    return <article className={`routine-timeline-item ${t.completedAt ? "finished" : ""}`} key={t.id}>
                        <div className="timeline-clock">
                            <strong>{t.dueTime ? clockLabel(t.dueTime) : "Any time"}</strong>
                            <small>{future ? "Tomorrow" : "Today"}</small>
                        </div>
                        <span className={`timeline-dot ${meal ? "meal" : water ? "water" : "care"}`}>{t.completedAt ? "✓" : meal ? "◒" : water ? "♧" : "✦"}</span>
                        <div className="timeline-task-body">
                            <span className="timeline-category">{meal ? "FOOD" : water ? "WATER" : t.type === "VACCINE" ? "VET-CONFIRMED CARE" : "DAILY ACTIVITY"}</span>
                            <h3>{t.title}</h3>{t.type === "VACCINE" && <small className="vet-note">Confirm with your vet</small>}<TaskOutcome task={t} stock={data.stock} />
                        </div>
                    </article>;
                })}</div>
                {!visible.length && <p className="routine-card-note">Your routine is paused. <Link href={`/diet?pet=${pet.id}&edit=1`}>Edit and enable it here.</Link>
                </p>}
                {overdue.length > 0 && <details className="routine-overdue">
                    <summary>{overdue.length} earlier care item{overdue.length > 1 ? "s" : ""} to review</summary>{overdue.map(t => <div key={t.id} className="task-row">
                        <div className="task-content">
                            <strong>{t.title}</strong>
                            <p className="muted">From {t.dueDate?.slice(0, 10).split("-").reverse().join("-")}</p>
                            <TaskOutcome task={t} stock={data.stock} />
                        </div>
                    </div>)}</details>}
            </section>
            <aside className="routine-side">
                <FoodSummary pet={pet} />
                <WaterSummary pet={pet} />
                <div className="routine-quick-links">
                    <Link href={`/history?pet=${pet.id}`}>Activity history <span>↗</span>
                    </Link>
                    <Link href={`/pets/${pet.id}`}>Profile & emergency contacts <span>↗</span>
                    </Link>
                    <Link href={`/shop?pet=${pet.id}`}>Shop everyday essentials <span>↗</span>
                    </Link>
                </div>
            </aside>
        </div>
        <details className="manual-log-panel">
            <summary>
                <span>+ Log an extra activity</span>
                <small>Something outside the routine? Record it here.</small>
            </summary>
            <div>
                <ActivityForm petId={pet.id} stock={data.stock} />
            </div>
        </details>
        <RoutineNotes pet={pet} />
    </>;
}
