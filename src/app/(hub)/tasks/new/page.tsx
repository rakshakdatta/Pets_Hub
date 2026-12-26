import { backend } from "@/lib/backend";
import type { PetView } from "@/lib/models";
import { TaskForm } from "@/components/forms";
import { Empty } from "@/components/cards";
export default async function NewTask({ searchParams }: {
    searchParams: Promise<{
        pet?: string;
    }>;
}) {
    const pets = await backend<PetView[]>("/pets");
    const { pet } = await searchParams;
    return <>
        <div className="page-heading">
            <div>
                <span className="eyebrow">ONE LITTLE ACT OF CARE</span>
                <h1>Add a care task</h1>
                <p className="muted">Dates follow Asia/Kolkata. Choose an optional reminder time, or leave it blank for the start of that local day.</p>
            </div>
        </div>{pets.length ? <TaskForm pets={pets} petId={pet} /> : <div className="panel">
            <Empty title="Add a companion first" href="/pets/new" button="Add a pet">Every care task belongs to a pet.</Empty>
        </div>}</>;
}
