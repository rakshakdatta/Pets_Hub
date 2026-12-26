import Link from "next/link";
import type { PetView, ActivityView } from "@/lib/models";
import { indiaDate, formatDate } from "@/lib/dates";
import { removeOrganizer } from "@/app/actions";
export function PetTabs({ pets, pet, path }: {
    pets: PetView[];
    pet: PetView;
    path: string;
}) { return <div className="tabs no-print">{pets.map(p => <Link key={p.id} href={`${path}?pet=${p.id}`} className={p.id === pet.id ? "selected" : ""}>{p.name}</Link>)}</div>; }
export function RemoveItem({ id, kind }: {
    id: string;
    kind: string;
}) {
    return <form action={removeOrganizer} className="no-print">
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="id" value={id} />
        <button className="small-link danger">Remove</button>
    </form>;
}
export function ActivityList({ activities }: {
    activities: ActivityView[];
}) {
    return <>{activities.length ? activities.map(a => <article className="task-row" key={a.id}>
        <span className="badge">{a.kind}</span>
        <div className="task-content">
            <strong>{a.title}</strong>
            <p className="muted">{new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }).format(new Date(a.happenedAt))} · {a.status}{a.quantity !== null ? ` · ${a.quantity} ${a.unit || ""}` : " · Amount not recorded"}</p>{a.notes && <p className="pre-line">{a.notes}</p>}</div>
    </article>) : <p className="muted">No recorded activity yet.</p>}</>;
}
export function WeightHistory({ activities }: {
    activities: ActivityView[];
}) {
    const entries = activities.filter(a => a.kind === "WEIGHT" && a.quantity !== null).sort((a, b) => a.happenedAt.localeCompare(b.happenedAt));
    if (!entries.length)
        return <p className="muted">No measured weights recorded. Add a weight activity to start the history.</p>;
    const values = entries.map(e => Number(e.quantity)), min = Math.min(...values), range = Math.max(...values) - min || 1;
    const points = values.map((v, i) => `${20 + i * 360 / Math.max(1, values.length - 1)},${100 - (v - min) * 75 / range}`).join(" ");
    return <>
        <svg className="weight-chart" viewBox="0 0 400 125" role="img" aria-label="Recorded weight over time; exact measurements are in the table">
            <polyline points={points} fill="none" stroke="#245d49" strokeWidth="3" />{values.map((v, i) => <circle key={i} cx={20 + i * 360 / Math.max(1, values.length - 1)} cy={100 - (v - min) * 75 / range} r="4" fill="#245d49">
                <title>{entries[i].quantity} kg · {indiaDate(new Date(entries[i].happenedAt))}</title>
            </circle>)}</svg>
        <table className="simple-table">
            <thead>
                <tr>
                    <th>Recorded date</th>
                    <th>Weight</th>
                </tr>
            </thead>
            <tbody>{entries.slice(-12).reverse().map(a => <tr key={a.id}>
                <td>{formatDate(new Date(indiaDate(new Date(a.happenedAt))))}</td>
                <td>{a.quantity} kg</td>
            </tr>)}</tbody>
        </table>
        <small className="muted">Recorded measurements only; no diagnosis or ideal-weight calculation.</small>
    </>;
}
