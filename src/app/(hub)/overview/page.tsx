import Link from "next/link";
import { backend } from "@/lib/backend";
import { requireUser } from "@/lib/session";
import { indiaDate, formatDate } from "@/lib/dates";
import type { DashboardView } from "@/lib/models";
import { PetCard, TaskRow, Empty } from "@/components/cards";
import { Paw } from "@/components/icons";
export default async function Overview() {
    const [user, data] = await Promise.all([requireUser(), backend<DashboardView>("/dashboard")]);
    return <>
        <div className="page-heading">
            <div>
                <span className="eyebrow">YOUR DAILY DOSE OF PAWSITIVITY</span>
                <h1>Hello, {user.name.split(" ")[0]} <span className="wave">☀</span>
                </h1>
                <p className="muted">A good day starts with a little care.</p>
            </div>
            <span className="date-chip">◷ {formatDate(new Date(indiaDate()))}</span>
        </div>
        <section className="hero">
            <div>
                <span className="eyebrow">HAPPY PETS. HAPPY YOU.</span>
                <h2>Their whole world<br />starts with <em>you.</em>
                </h2>
                <p>Keep the little things together.<br />We’ll help you remember what matters.</p>
                <Link className="button light" href={data.pets.length ? "/tasks/new" : "/pets/new"}>{data.pets.length ? "Plan a little care" : "Meet your first pet"}<span>↗</span>
                </Link>
            </div>
            <div className="hero-art" aria-hidden="true">
                <div className="hero-orbit" />
                <Paw className="hero-paw" />
                <span className="hero-dog">🐕</span>
                <span className="hero-cat">🐈</span>
                <span className="floating-heart">♡</span>
                <span className="art-label">a home full of love ✧</span>
            </div>
        </section>
        <div className="stats-grid">
            <div className="stat">
                <span className="stat-icon peach">♡</span>
                <div>
                    <span className="muted">Happy companions</span>
                    <strong>{data.pets.length.toString().padStart(2, "0")}</strong>
                </div>
                <small>In your little family</small>
            </div>
            <div className="stat">
                <span className="stat-icon yellow">✓</span>
                <div>
                    <span className="muted">Open care tasks</span>
                    <strong>{data.totalOpen.toString().padStart(2, "0")}</strong>
                </div>
                <small>A little attention goes a long way</small>
            </div>
            <div className="stat">
                <span className="stat-icon mint">✧</span>
                <div>
                    <span className="muted">Care moments completed</span>
                    <strong>{data.completed.toString().padStart(2, "0")}</strong>
                </div>
                <small>Every small act counts</small>
            </div>
        </div>
        <section>
            <div className="section-heading">
                <div>
                    <span className="eyebrow">THE HEART OF YOUR HOME</span>
                    <h2>Meet your companions</h2>
                </div>
                <Link className="text-link" href="/pets/new">Add a pet +</Link>
            </div>{data.pets.length ? <div className="pet-grid">{data.pets.slice(0, 4).map(p => <PetCard pet={p} key={p.id} />)}</div> : <div className="panel">
                <Empty title="Your little family starts here" href="/pets/new" button="Add your first pet">Dogs, cats, birds, fish, hamsters and rabbits are all welcome.</Empty>
            </div>}</section>
        <div className="dashboard-columns">
            <section className="panel">
                <div className="section-heading">
                    <div>
                        <span className="eyebrow">A LITTLE LOVE ON THE LIST</span>
                        <h2>Due today & overdue</h2>
                    </div>
                    <Link className="small-link" href="/tasks">View all ↗</Link>
                </div>{data.tasks.length ? data.tasks.map(t => <TaskRow task={t} key={t.id} compact />) : <Empty title="A calm moment">No dated tasks are due. Add a care task when you’re ready.</Empty>}</section>
            <aside className="care-note">
                <span className="eyebrow">GOOD TO KNOW</span>
                <div className="care-note-icon" aria-hidden="true">🌿</div>
                <h2>Care is personal.<br />So is every pet.</h2>
                <p>Vaccine reference entries start without a schedule. Your vet can confirm what’s right for your companion.</p>
                <Link className="text-link" href="/tasks?filter=vaccines">Review vaccine records ↗</Link>
                <div className="note-divider" />
                <p>{data.reminders.length ? `${data.reminders.length} unread reminder${data.reminders.length > 1 ? "s" : ""} in your inbox.` : "Turn on device alerts for a gentle care reminder."}</p>
                <Link className="text-link" href="/notifications">Open notifications ↗</Link>
            </aside>
        </div>
    </>;
}
