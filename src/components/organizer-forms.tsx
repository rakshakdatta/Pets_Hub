"use client";
import { useActionState, useState } from "react";
import { organizerAction, taskOutcomeAction } from "@/app/actions";
import type { StockView, TaskView, PetView } from "@/lib/models";
export function SaveStatus({ state }: {
    state: {
        error?: string;
        success?: string;
    };
}) { return <>{state.error && <p role="alert" className="notice error">{state.error}</p>}{state.success && <p role="status" className="notice">{state.success}</p>}</>; }
export function ActivityForm({ petId, stock, weight = false }: {
    petId: string;
    stock: StockView[];
    weight?: boolean;
}) {
    const [kind, setKind] = useState(weight ? "WEIGHT" : "FOOD"), [state, action, pending] = useActionState(organizerAction.bind(null, "/activities"), {});
    return <form action={action} className="form-stack">
        <input type="hidden" name="petId" value={petId} />
        <div className="form-grid">
            <label>What happened?<select name="kind" value={kind} onChange={e => setKind(e.target.value)}>{[["FOOD", "Food eaten"], ["WATER", "Water refreshed / measured"], ["CARE", "Care"], ["WEIGHT", "Measured weight"], ["WALK", "Walk / activity"], ["NOTE", "Note"]].map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>
            </label>
            <label>Actual amount {({ FOOD: "(g)", WATER: "(ml, if measured)", WEIGHT: "(kg)", WALK: "(minutes)" } as Record<string, string>)[kind] || "(optional)"}<input name="quantity" type="number" min="0.01" max="1000000" step="0.01" required={kind === "WEIGHT"} />
            </label>
        </div>
        <label>Description<input key={kind} name="title" required maxLength={160} defaultValue={kind === "FOOD" ? "Meal eaten" : kind === "WATER" ? "Water refreshed" : kind === "WEIGHT" ? "Measured weight" : kind === "WALK" ? "Walk" : "Care note"} />
        </label>
        <label>Observed time (India, optional)<input name="happenedAt" type="datetime-local" />
            <small>Leave blank for now. Record actual events; future plans belong in the care planner.</small>
        </label>{kind === "FOOD" && <label>Deduct the measured quantity from<select name="stockId">
            <option value="">Do not adjust stock</option>{stock.map(s => <option value={s.id} key={s.id}>{s.name} · {s.remainingGrams} g left</option>)}</select>
        </label>}<label>Note<textarea name="notes" maxLength={2000} rows={2} placeholder={kind === "WATER" ? "Say whether the amount was a refill or measured intake; these are different." : "What you observed, without guessing."} />
        </label>
        <SaveStatus state={state} />
        <button className="button" disabled={pending}>{pending ? "Saving…" : "Record activity"}</button>
    </form>;
}
export function TaskOutcome({ task, stock }: {
    task: TaskView;
    stock: StockView[];
}) {
    const [state, action, pending] = useActionState(taskOutcomeAction.bind(null, task.id), {});
    return <form className="task-outcome" action={action}>{task.completedAt ? <span className="badge">{task.skippedAt ? "Skipped" : "Done"}</span> : <>
        <div className="actions">
            <button name="outcome" value="done" className="button small" disabled={pending}>Done ✓</button>
            <button name="outcome" value="skip" className="button secondary small" disabled={pending}>Skip</button>
        </div>
        <details>
            <summary>Add actual amount / note</summary>{task.planKey?.startsWith("diet:") && <label>Actual {task.planKey.includes("meal") ? "food eaten (g)" : "water amount (ml, optional)"}<input type="number" name="quantity" min="0.01" max="1000000" step="0.01" />
            </label>}{task.planKey?.includes("meal") && <label>Deduct from stock<select name="stockId">
                <option value="">No stock adjustment</option>{stock.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
            </label>}<label>Note<textarea name="notes" maxLength={2000} rows={2} />
            </label>
            <small>Skipped tasks do not record consumption. Repeated submissions do not duplicate activity.</small>
        </details>
    </>}<SaveStatus state={state} />
    </form>;
}
export function StockForm({ pet }: {
    pet: PetView;
}) {
    const [state, action, pending] = useActionState(organizerAction.bind(null, "/stock"), {});
    return <form action={action} className="form-stack">
        <input type="hidden" name="petId" value={pet.id} />
        <label>Food / packet name<input name="name" maxLength={160} required defaultValue={pet.dietPlan?.foodName || ""} />
        </label>
        <div className="form-grid">
            <label>Currently remaining (g)<input type="number" name="remainingGrams" min="0" step="0.01" max="1000000" required />
            </label>
            <label>Confirmed daily use (g, optional)<input type="number" name="dailyGrams" min="0.01" step="0.01" max="1000000" defaultValue={pet.dietPlan?.dailyGrams || ""} />
            </label>
        </div>
        <small>Use an existing confirmed feeding amount. This estimates stock, not how much your pet should eat. If blank, the saved daily plan is used.</small>
        <div className="form-grid">
            <label>Low-stock threshold (days)<input name="lowDays" type="number" min="0" max="90" defaultValue="3" />
            </label>
            <label>Expiry date (optional)<input name="expiresOn" type="date" />
            </label>
        </div>
        <label>Notes<textarea name="notes" maxLength={1000} rows={2} />
        </label>
        <SaveStatus state={state} />
        <button className="button" disabled={pending}>Add food packet</button>
    </form>;
}
export function RecordForm({ petId }: {
    petId: string;
}) {
    const [state, action, pending] = useActionState(organizerAction.bind(null, "/records"), {});
    return <form action={action} className="form-stack">
        <input type="hidden" name="petId" value={petId} />
        <label>Record type<select name="type">
            <option value="VISIT">Vet visit</option>
            <option value="VACCINE">Vaccine certificate / entry</option>
            <option value="DOCUMENT">Document</option>
            <option value="NOTE">Health note</option>
        </select>
        </label>
        <label>Title<input name="title" maxLength={160} required />
        </label>
        <label>Record date<input name="recordDate" type="date" required />
        </label>
        <label>Vet / clinic<input name="vetName" maxLength={160} />
        </label>
        <label>Source / reference<input name="source" maxLength={500} />
        </label>
        <label>Notes<textarea name="notes" maxLength={2000} rows={3} />
        </label>
        <SaveStatus state={state} />
        <button className="button" disabled={pending}>Add health record</button>
        <small>Add attachments to the saved record below. This stores your documents; it does not interpret results or prescribe care.</small>
    </form>;
}
export { UploadForm } from "./pet-upload";
export function FavouriteForm({ petId }: {
    petId: string;
}) {
    const [state, action, pending] = useActionState(organizerAction.bind(null, "/favourites"), {});
    return <form action={action} className="form-stack">
        <input type="hidden" name="petId" value={petId} />
        <label>Favourite product name<input name="name" required maxLength={160} />
        </label>
        <label>Category<input name="category" required maxLength={80} placeholder="Food, bed, toy, harness…" />
        </label>
        <label>Product / search link<input name="url" type="url" required maxLength={2000} placeholder="https://…" />
        </label>
        <label>Fit / ingredient notes<textarea name="notes" maxLength={1000} rows={2} />
        </label>
        <SaveStatus state={state} />
        <button className="button" disabled={pending}>Save favourite</button>
    </form>;
}
export function PrintButton() { return <button className="button secondary no-print" onClick={() => window.print()}>Print / save as PDF</button>; }
