import Link from "next/link";
import { notFound } from "next/navigation";
import { backend } from "@/lib/backend";
import type { PetView } from "@/lib/models";
import { speciesIcon, speciesLabel } from "@/components/icons";
import { TaskRow, Empty } from "@/components/cards";
import { DeletePet } from "@/components/confirm-delete";
import { PetAvatar } from "@/components/pet-avatar";
import { UploadForm } from "@/components/organizer-forms";
import { formatDate } from "@/lib/dates";
export default async function PetDetail({ params }: {
    params: Promise<{
        id: string;
    }>;
}) {
    const { id } = await params;
    const pet = await backend<PetView>(`/pets/${encodeURIComponent(id)}`).catch(() => null);
    if (!pet)
        notFound();
    const tasks = pet.tasks || [];
    return <>
        <Link className="back-link" href="/pets">← My pets</Link>
        <div className="profile-banner">
            <div className={`profile-portrait species-${pet.species.toLowerCase()}`} aria-hidden="true">
                <PetAvatar species={pet.species} breedName={pet.customBreed || pet.breed?.name} photo={pet.photoId ? `/api/assets/${pet.photoId}` : pet.breed?.traits.photo} />
            </div>
            <div>
                <span className="eyebrow">{speciesLabel[pet.species]} · YOUR LITTLE COMPANION</span>
                <h1>{pet.name}</h1>
                <p className="muted">{pet.customBreed || pet.breed?.name || "Breed / species not recorded"} · {pet.birthDate ? `Born ${formatDate(new Date(pet.birthDate))}` : "Birth date unknown"}</p>
            </div>
            <Link className="button secondary" href={`/pets/${pet.id}/edit`}>Edit profile ↗</Link>
        </div>
        <div className="dashboard-columns">
            <section className="panel">
                <div className="section-heading">
                    <h2>Care & vaccine records</h2>
                    <Link href={`/tasks/new?pet=${pet.id}`} className="text-link">Add task +</Link>
                </div>{tasks.length ? tasks.map(t => <TaskRow key={t.id} task={t} />) : <Empty title="A fresh start">Add an everyday care task. No routine vaccine schedule is supplied for hamsters, birds or fish.</Empty>}</section>
            <aside className="panel">
                <span className="eyebrow">LITTLE DETAILS</span>
                <h2>About {pet.name}</h2>
                <UploadForm petId={pet.id} photo />
                <div className="note-divider" />
                <h3>Emergency card</h3>
                <p>Usual vet: {pet.usualVet || "Not recorded"}</p>
                <p>{pet.vetPhone || "No vet phone recorded"}</p>
                <p>Contact: {pet.emergencyName || "Not recorded"} · {pet.emergencyPhone || ""}</p>
                <p>Owner-reported allergies: {pet.allergies || "Not recorded"}</p>
                <div className="actions">
                    <Link className="text-link" href={`/history?pet=${pet.id}&kind=WEIGHT`}>Weight history ↗</Link>
                    <Link className="text-link" href={`/records?pet=${pet.id}`}>Health records ↗</Link>
                    <Link className="text-link" href={`/summary?pet=${pet.id}`}>Printable summary ↗</Link>
                </div>
                <p className="pre-line muted">{pet.notes || "No notes yet. Add their favourite things and little quirks."}</p>{pet.breed && <Link href={`/breeds/${pet.breed.id}`} className="button secondary">Explore breed care ↗</Link>}<div className="note-divider" />
                <Link href={`/diet?pet=${pet.id}`} className="button">Arrange daily food & water ↗</Link>
                <p>
                    <Link href={`/shop?species=${pet.species}`} className="text-link">Shop housing, toys & essentials ↗</Link>
                </p>
                <div className="note-divider" />
                <DeletePet id={pet.id} name={pet.name} />
            </aside>
        </div>
    </>;
}
