import { backend } from "@/lib/backend";
import type { BreedView, PetView } from "@/lib/models";
import { PetForm } from "@/components/forms";
import { notFound } from "next/navigation";
export default async function EditPet({ params }: {
    params: Promise<{
        id: string;
    }>;
}) {
    const { id } = await params;
    const [pet, breeds] = await Promise.all([backend<PetView>(`/pets/${encodeURIComponent(id)}`).catch(() => null), backend<BreedView[]>("/breeds")]);
    if (!pet)
        notFound();
    return <>
        <div className="page-heading">
            <div>
                <span className="eyebrow">A LITTLE UPDATE</span>
                <h1>Edit {pet.name}’s profile</h1>
            </div>
        </div>
        <PetForm pet={pet} breeds={breeds} />
    </>;
}
