import Link from "next/link";
import type { PetView, TaskView } from "@/lib/models";
import { speciesIcon, speciesLabel } from "./icons";
import { formatDate, indiaDate } from "@/lib/dates";
import { completeAction, deleteTask } from "@/app/actions";
import { PetAvatar } from "./pet-avatar";
export function PetCard({ pet }: {
    pet: PetView;
}) {
    return <Link href={`/pets/${pet.id}`} className={`pet-card species-${pet.species.toLowerCase()}`}>
        <div className="pet-portrait">
            <PetAvatar species={pet.species} breedName={pet.customBreed || pet.breed?.name} photo={pet.photoId ? `/api/assets/${pet.photoId}` : pet.breed?.traits.photo} />
            <span className="portrait-orbit" />
        </div>
        <div className="pet-card-body">
            <span className="eyebrow">{speciesLabel[pet.species]}</span>
            <h3>{pet.name}<span aria-hidden="true">↗</span>
            </h3>
            <p className="muted">{pet.customBreed || pet.breed?.name || "Breed / species not recorded"}</p>
        </div>
    </Link>;
}
export function TaskRow({ task, compact = false }: {
    task: TaskView;
    compact?: boolean;
}) {
    const date = task.dueDate?.slice(0, 10);
    const overdue = !!date && date < indiaDate() && !task.completedAt;
    return <div className="task-row">
        <div className="task-species">
            <PetAvatar species={task.pet.species} breedName={task.pet.customBreed || task.pet.breed?.name} />
        </div>
        <div className="task-content">
            <div className="task-title">{task.title}{task.type === "VACCINE" && <span className="badge">{task.isCore ? "Core" : "Vet review / optional"}</span>}</div>
            <p className="muted">
                <Link href={`/pets/${task.petId}`}>{task.pet.name}</Link>
                <span> · </span>
                <span className={overdue ? "overdue" : ""}>{task.skippedAt ? `Skipped ${formatDate(new Date(task.skippedAt))}` : task.completedAt ? `Completed ${formatDate(new Date(task.completedAt))}` : date ? `${overdue ? "Overdue · " : "Due "}${formatDate(new Date(task.dueDate!))}${task.dueTime ? ` at ${task.dueTime} IST` : ""}` : "Date awaiting vet confirmation"}</span>{task.repeatEveryDays ? ` · Every ${task.repeatEveryDays} days` : ""}</p>{task.type === "VACCINE" && <small className="vet-note">Confirm with your vet{task.vetConfirmed ? " · Confirmation recorded" : " · Not scheduled"}</small>}</div>
        {!task.completedAt && <div className="task-actions">{task.dueDate && <form action={completeAction}>
            <input type="hidden" name="id" value={task.id} />
            <button className="round-button" aria-label={`Complete ${task.title}`} title="Mark complete">✓</button>
        </form>}<Link className="small-link" href={`/tasks/${task.id}/edit`}>Edit</Link>{!compact && <form action={deleteTask}>
            <input type="hidden" name="id" value={task.id} />
            <button className="small-link danger">Delete</button>
        </form>}</div>}
    </div>;
}
export function Empty({ title, children, href, button }: {
    title: string;
    children: React.ReactNode;
    href?: string;
    button?: string;
}) {
    return <div className="empty">
        <div className="empty-symbol" aria-hidden="true">✧</div>
        <h3>{title}</h3>
        <p className="muted">{children}</p>{href && <Link href={href} className="button">{button || "Get started"} →</Link>}</div>;
}
