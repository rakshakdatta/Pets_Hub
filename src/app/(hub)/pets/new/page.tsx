import { backend } from "@/lib/backend";
import type { BreedView } from "@/lib/models";
import { PetForm } from "@/components/forms";
export default async function NewPet() {
    return <>
        <div className="page-heading">
            <div>
                <span className="eyebrow">GROW YOUR LITTLE FAMILY</span>
                <h1>A new companion</h1>
                <p className="muted">Start with the basics. You can fill in the rest later.</p>
            </div>
        </div>
        <PetForm breeds={await backend<BreedView[]>("/breeds")} />
    </>;
}
