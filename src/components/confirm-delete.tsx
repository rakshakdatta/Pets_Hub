"use client";
import { deletePet } from "@/app/actions";
export function DeletePet({ id, name }: {
    id: string;
    name: string;
}) {
    return <form action={deletePet} onSubmit={e => {
        if (!window.confirm(`Delete ${name}'s profile, tasks and reminders? This cannot be undone.`))
            e.preventDefault();
    }}>
        <input type="hidden" name="id" value={id} />
        <button className="small-link danger">Delete profile</button>
    </form>;
}
