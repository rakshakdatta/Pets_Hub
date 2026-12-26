import { cookies } from "next/headers";
import { backend } from "./backend";
import type { PetView, OrganizerView } from "./models";
export async function petContext(id?: string) { const pets = await backend<PetView[]>("/pets"), stored = (await cookies()).get("pets-selected")?.value; const pet = pets.find(p => p.id === id) || pets.find(p => p.id === stored) || pets[0]; return { pets, pet }; }
export async function organizerContext(id?: string) { const context = await petContext(id); return { ...context, data: context.pet ? await backend<OrganizerView>(`/organizer?pet=${context.pet.id}`) : null }; }
