import Link from "next/link";
import { backend } from "@/lib/backend";
import type { PetView } from "@/lib/models";
import { PetCard, Empty } from "@/components/cards";
export default async function Pets() {
    const pets = await backend<PetView[]>("/pets");
    return <>
        <div className="page-heading">
            <div>
                <span className="eyebrow">ALL YOUR FAVOURITE LITTLE LIVES</span>
                <h1>My pets</h1>
                <p className="muted">Every personality has a place here.</p>
            </div>
            <Link className="button" href="/pets/new">Add a pet +</Link>
        </div>{pets.length ? <div className="pet-grid">{pets.map(p => <PetCard key={p.id} pet={p} />)}</div> : <div className="panel">
            <Empty title="Let’s meet your first companion" href="/pets/new" button="Add a pet">Create a profile to keep their care in one place.</Empty>
        </div>}</>;
}
