import Link from "next/link";
import { backend } from "@/lib/backend";
import type { TaskView } from "@/lib/models";
import { TaskRow, Empty } from "@/components/cards";
export default async function Tasks({ searchParams }: {
    searchParams: Promise<{
        filter?: string;
    }>;
}) {
    const { filter = "open" } = await searchParams;
    const all = await backend<TaskView[]>("/tasks");
    const list = all.filter(t => filter === "completed" ? !!t.completedAt : filter === "vaccines" ? t.type === "VACCINE" : !t.completedAt);
    return <>
        <div className="page-heading">
            <div>
                <span className="eyebrow">SMALL ROUTINES. BIG DIFFERENCE.</span>
                <h1>Care planner</h1>
                <p className="muted">Make a little space for what matters.</p>
            </div>
            <Link href="/tasks/new" className="button">Add care task +</Link>
        </div>
        <div className="tabs">{[["open", "Open tasks"], ["vaccines", "Vaccine records"], ["completed", "Completed"]].map(([key, label]) => <Link key={key} className={filter === key ? "selected" : ""} href={`/tasks?filter=${key}`}>{label}</Link>)}</div>{filter === "vaccines" && <p className="notice">Confirm with your vet beside every schedule. Ages, intervals and doses are intentionally not supplied. Rabbit vaccines require local advice; no routine schedule is supplied for hamsters, birds or fish.</p>}<div className="panel">{list.length ? list.map(t => <TaskRow key={t.id} task={t} />) : <Empty title={filter === "completed" ? "Your care moments will live here" : "A little room on your list"} href="/tasks/new" button="Create a care task">Add a task for a companion, or review another tab.</Empty>}</div>
    </>;
}
