"use client";
import { useActionState, useState } from "react";
import { petAction, taskAction, syncAction } from "@/app/actions";
import type { BreedView, Kind, PetView, TaskView } from "@/lib/models";
import { SPECIES } from "@/lib/validation";
import { speciesLabel } from "./icons";
import Link from "next/link";
import { PetAvatar } from "./pet-avatar";
export function PetForm({ breeds, pet }: {
    breeds: BreedView[];
    pet?: PetView;
}) {
    const [kind, setKind] = useState<Kind>(pet?.species || "DOG");
    const [choice, setChoice] = useState(pet?.customBreed ? "OTHER" : pet?.breedId || "");
    const [custom, setCustom] = useState(pet?.customBreed || "");
    const selectedBreed = breeds.find(b => b.id === choice);
    const [state, action, pending] = useActionState(petAction.bind(null, pet?.id || null), {});
    return <form action={action} className="panel form-stack max-form">
        <div className="form-grid">
            <label>Pet name<input name="name" required maxLength={80} defaultValue={pet?.name} placeholder="What do you call your best friend?" />
            </label>
            <label>Species<select name="species" value={kind} onChange={e => { setKind(e.target.value as Kind); setChoice(""); setCustom(""); }}>{SPECIES.map(s => <option key={s} value={s}>{speciesLabel[s]}</option>)}</select>
            </label>
        </div>
        <div className="avatar-preview">
            <PetAvatar species={kind} breedName={choice === "OTHER" ? custom : selectedBreed?.name} photo={selectedBreed?.traits.photo} />
            <small>Species / breed reference icon. Illustrations are stylised.</small>
        </div>
        <label>Breed or species<select name="breedId" value={choice} onChange={e => setChoice(e.target.value)}>
            <option value="">Unknown</option>{breeds.filter(b => b.species === kind).map(b => <option key={b.id} value={b.id}>{b.name}</option>)}<option value="OTHER">Other — enter a breed / species</option>
        </select>
        </label>
        {choice === "OTHER" && <label>Other breed / species<input name="customBreed" value={custom} onChange={e => setCustom(e.target.value)} maxLength={160} required placeholder="Enter your pet’s breed or species" />
        </label>}
        <label>Birth date <span className="muted">(optional)</span>
            <input name="birthDate" type="date" defaultValue={pet?.birthDate?.slice(0, 10)} />
            <small>Leave blank if unknown. Dates display as DD-MM-YYYY.</small>
        </label>
        <div className="form-grid">
            <label>Owner-selected life stage<select name="lifeStage" defaultValue={pet?.lifeStage || "UNKNOWN"}>
                <option value="UNKNOWN">Unknown</option>
                <option value="YOUNG">Young</option>
                <option value="ADULT">Adult</option>
                <option value="SENIOR">Senior</option>
            </select>
            </label>
            <label>Owner-selected size<select name="sizeLabel" defaultValue={pet?.sizeLabel || "UNKNOWN"}>
                <option value="UNKNOWN">Unknown</option>
                <option value="SMALL">Small</option>
                <option value="MEDIUM">Medium</option>
                <option value="LARGE">Large</option>
            </select>
            </label>
        </div>
        <label>Measurements / fit notes<input name="measurements" maxLength={500} defaultValue={pet?.measurements || ""} placeholder="Measurements from a tape and product size guide" />
        </label>
        <label>Owner-reported allergies / ingredients to avoid<textarea name="allergies" maxLength={2000} rows={2} defaultValue={pet?.allergies || ""} />
        </label>
        <div className="form-grid">
            <label>Usual vet / clinic<input name="usualVet" maxLength={160} defaultValue={pet?.usualVet || ""} />
            </label>
            <label>Vet phone<input name="vetPhone" maxLength={40} defaultValue={pet?.vetPhone || ""} />
            </label>
        </div>
        <div className="form-grid">
            <label>Emergency contact name<input name="emergencyName" maxLength={160} defaultValue={pet?.emergencyName || ""} />
            </label>
            <label>Emergency contact phone<input name="emergencyPhone" maxLength={40} defaultValue={pet?.emergencyPhone || ""} />
            </label>
        </div>
        <label>Personal notes<textarea name="notes" maxLength={1000} rows={3} defaultValue={pet?.notes || ""} placeholder="Favourite toy, adoption story, little quirks…" />
        </label>
        <p className="notice">Dog, cat and rabbit profiles include vaccine reference entries with empty dates. Confirm every schedule with your vet.</p>
        {state.error && <p className="notice error" role="alert">{state.error}</p>}
        <div className="actions">
            <button disabled={pending} className="button">{pending ? "Saving…" : "Save pet profile"}</button>
            <Link className="text-link" href={pet ? `/pets/${pet.id}` : "/pets"}>Cancel</Link>
        </div>
    </form>;
}
export function TaskForm({ pets, task, petId }: {
    pets: PetView[];
    task?: TaskView;
    petId?: string;
}) {
    const [type, setType] = useState(task?.type || "CARE");
    const [state, action, pending] = useActionState(taskAction.bind(null, task?.id || null), {});
    return <form action={action} className="panel form-stack max-form">
        <div className="form-grid">
            <label>Pet<select name="petId" required defaultValue={task?.petId || petId || ""}>
                <option value="" disabled>Choose your pet</option>{pets.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
            </label>
            <label>Task type<select name="type" value={type} onChange={e => setType(e.target.value as "CARE" | "VACCINE")}>
                <option value="CARE">Everyday care</option>
                <option value="VACCINE">Vaccine record</option>
            </select>
            </label>
        </div>
        <label>Title<input name="title" required maxLength={160} defaultValue={task?.title} placeholder={type === "VACCINE" ? "Vaccine name, as advised by your vet" : "Clean the enclosure, refill food…"} />
        </label>
        {type === "VACCINE" && <p className="notice">Confirm with your vet. The app supplies no vaccine ages, intervals, doses or treatment advice. Leave unverified dates and intervals blank.</p>}
        <div className="form-grid">
            <label>Due date{type === "VACCINE" ? " (vet-confirmed only)" : ""}<input name="dueDate" type="date" required={type === "CARE"} defaultValue={task?.dueDate?.slice(0, 10)} />
            </label>
            <label>Repeat every (days)<input name="repeatEveryDays" type="number" min={1} max={3650} step={1} defaultValue={task?.repeatEveryDays || ""} placeholder="Leave blank for one time" />
            </label>
        </div>
        <label>Reminder time (Asia/Kolkata, optional)<input name="dueTime" type="time" defaultValue={task?.dueTime || ""} />
            <small>Without a time, a dated task becomes due at the beginning of the day.</small>
        </label>
        <label>Source / vet reference<input name="source" maxLength={500} defaultValue={task?.source || ""} placeholder="Vet name and confirmed plan, or source URL" />
        </label>
        {type === "VACCINE" && <div className="form-stack">
            <label className="checkbox">
                <input type="checkbox" name="vetConfirmed" defaultChecked={task?.vetConfirmed} />My vet confirmed the date, interval and applicability</label>
            <label className="checkbox">
                <input type="checkbox" name="isCore" defaultChecked={task?.isCore} />Core vaccine for this pet (confirm classification with your vet)</label>
        </div>}
        <label>Notes<textarea name="notes" rows={3} maxLength={1000} defaultValue={task?.notes || ""} />
        </label>
        <small className="muted">Repeating tasks retain their original cadence. When completed late, missed occurrences are skipped and the next future date is created.</small>
        {state.error && <p className="notice error" role="alert">{state.error}</p>}
        <div className="actions">
            <button disabled={pending || !pets.length} className="button">{pending ? "Saving…" : "Save care task"}</button>
            <Link className="text-link" href="/tasks">Cancel</Link>
        </div>
    </form>;
}
export function SyncForm() {
    const [state, action, pending] = useActionState(syncAction, {});
    return <form action={action} className="sync-form">
        <label className="sr-only" htmlFor="source">Data source</label>
        <select id="source" name="source">
            <option value="dogs">The Dog API</option>
            <option value="cats">The Cat API</option>
            <option value="gbif">GBIF bird & fish names</option>
            <option value="dog-photo">Dog CEO Labrador photo</option>
        </select>
        <button className="button secondary" disabled={pending}>{pending ? "Importing…" : "Import free data ↻"}</button>{state.error && <p className="notice error" role="alert">{state.error}</p>}{state.success && <p className="notice" role="status">{state.success}</p>}</form>;
}
