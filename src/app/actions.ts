"use server";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { backend } from "@/lib/backend";
import { email, loginPassword, text } from "@/lib/validation";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
export type FormState = {
    error?: string;
    success?: string;
};
export async function register(_state: FormState, form: FormData): Promise<FormState> {
    try {
        await backend("/auth/register", Object.fromEntries(form));
    }
    catch (error) {
        return { error: error instanceof Error ? error.message : "Could not register." };
    }
    try {
        await signIn("credentials", { email: form.get("email"), password: form.get("password"), redirectTo: "/" });
    }
    catch (error) {
        if (error instanceof Error && error.message.startsWith("NEXT_REDIRECT"))
            throw error;
        return { error: "Your account was created, but automatic sign-in failed. Please sign in with your new password." };
    }
    return {};
}
export async function login(_state: FormState, form: FormData): Promise<FormState> {
    try {
        await signIn("credentials", { email: email(form.get("email")), password: loginPassword(form.get("password")), redirectTo: "/" });
    }
    catch (error) {
        if (error instanceof AuthError)
            return { error: "Unable to sign in. Check your details, wait a moment, and try again." };
        if (error instanceof Error && error.message.startsWith("NEXT_REDIRECT"))
            throw error;
        return { error: "Unable to sign in. Check your details and local backend setup." };
    }
    return {};
}
export async function logout() { await signOut({ redirectTo: "/login" }); }
export async function petAction(id: string | null, _state: FormState, form: FormData): Promise<FormState> {
    let pet: {
        id: string;
    };
    try {
        pet = await backend(id ? `/pets/${id}` : "/pets", Object.fromEntries(form), id ? "PUT" : "POST");
    }
    catch (error) {
        return { error: error instanceof Error ? error.message : "Could not save pet." };
    }
    revalidatePath("/", "layout");
    redirect(`/pets/${pet.id}`);
}
export async function taskAction(id: string | null, _state: FormState, form: FormData): Promise<FormState> {
    try {
        await backend(id ? `/tasks/${id}` : "/tasks", Object.fromEntries(form), id ? "PUT" : "POST");
    }
    catch (error) {
        return { error: error instanceof Error ? error.message : "Could not save task." };
    }
    revalidatePath("/", "layout");
    redirect("/tasks");
}
export async function completeAction(form: FormData) {
    await backend(`/tasks/${text(form.get("id"), "Task", 1, 100)}/complete`, {});
    revalidatePath("/", "layout");
}
export async function deletePet(form: FormData) {
    await backend(`/pets/${text(form.get("id"), "Pet", 1, 100)}`, {}, "DELETE");
    revalidatePath("/", "layout");
    redirect("/pets");
}
export async function deleteTask(form: FormData) {
    await backend(`/tasks/${text(form.get("id"), "Task", 1, 100)}`, {}, "DELETE");
    revalidatePath("/", "layout");
}
export async function readReminder(form: FormData) {
    await backend(`/notifications/${text(form.get("id"), "Reminder", 1, 100)}/read`, {});
    revalidatePath("/", "layout");
}
export async function syncAction(_state: FormState, form: FormData): Promise<FormState> {
    try {
        const result = await backend<{
            message: string;
        }>("/breeds/sync", { source: form.get("source") });
        revalidatePath("/breeds");
        return { success: result.message };
    }
    catch (error) {
        return { error: error instanceof Error ? error.message : "Source unavailable; saved data is still available." };
    }
}
export async function dietAction(petId: string, _state: FormState, form: FormData): Promise<FormState> {
    try {
        await backend<{
            message: string;
        }>(`/pets/${petId}/diet`, Object.fromEntries(form), "PUT");
    }
    catch (error) {
        return { error: error instanceof Error ? error.message : "Could not save this plan." };
    }
    revalidatePath("/", "layout");
    redirect(`/diet?pet=${petId}`);
}
export async function organizerAction(path: string, _state: FormState, form: FormData): Promise<FormState> {
    if (!["/activities", "/stock", "/records", "/favourites"].includes(path))
        return { error: "Invalid action." };
    try {
        await backend(path, Object.fromEntries(form));
        revalidatePath("/", "layout");
        return { success: "Saved." };
    }
    catch (e) {
        return { error: e instanceof Error ? e.message : "Could not save." };
    }
}
export async function taskOutcomeAction(id: string, _state: FormState, form: FormData): Promise<FormState> {
    try {
        await backend(`/tasks/${id}/${form.get("outcome") === "skip" ? "skip" : "complete"}`, Object.fromEntries(form));
        revalidatePath("/", "layout");
        return { success: "Recorded." };
    }
    catch (e) {
        return { error: e instanceof Error ? e.message : "Could not record." };
    }
}
export async function removeOrganizer(form: FormData) {
    const kind = form.get("kind");
    if (!["stock", "records", "favourites", "assets"].includes(String(kind)))
        return;
    await backend(`/${kind}/${text(form.get("id"), "Item", 1, 100)}`, {}, "DELETE");
    revalidatePath("/", "layout");
}
