import Link from "next/link";
import { backend } from "@/lib/backend";
import type { ReminderView } from "@/lib/models";
import { NotificationSettings } from "@/components/notifications";
import { readReminder } from "@/app/actions";
import { Empty } from "@/components/cards";
import { formatDate } from "@/lib/dates";
export default async function Notifications() {
    const reminders = await backend<ReminderView[]>("/notifications");
    return <>
        <div className="page-heading">
            <div>
                <span className="eyebrow">A GENTLE NUDGE, A LITTLE CARE</span>
                <h1>Notifications</h1>
                <p className="muted">Device alerts and a persistent inbox. No email.</p>
            </div>
        </div>
        <NotificationSettings />
        <section className="panel">
            <div className="section-heading">
                <h2>Your reminder inbox</h2>
                <span className="badge">{reminders.filter(r => !r.readAt).length} unread</span>
            </div>{reminders.length ? reminders.map(r => <div className={`task-row ${r.readAt ? "is-read" : ""}`} key={r.id}>
                <span className="inbox-dot" />
                <div className="task-content">
                    <strong>{r.task.pet.name} · {r.task.title}</strong>
                    <p className="muted">Due {r.task.dueDate ? formatDate(new Date(r.task.dueDate)) : "date unknown"} · {r.status === "QUEUED" ? "Queued for device" : "Delivered to browser"}{r.readAt ? " · Read" : ""}</p>{r.task.type === "VACCINE" && <small className="vet-note">Confirm with your vet</small>}<Link className="small-link" href={`/pets/${r.task.petId}`}>View pet ↗</Link>
                </div>{!r.readAt && <form action={readReminder}>
                    <input type="hidden" name="id" value={r.id} />
                    <button className="button secondary small">Mark read</button>
                </form>}</div>) : <Empty title="All quiet in your inbox">The separate worker queues dated care tasks that are due or overdue. It must be running; unconfirmed vaccine records are excluded.</Empty>}</section>
        <p className="muted footnote">Each task occurrence is claimed for device delivery at most once, across tabs. If a tab closes after claiming or the OS blocks an alert, it remains in this inbox. Browser/device delivery is best effort; notifications do not run with the browser fully closed.</p>
    </>;
}
