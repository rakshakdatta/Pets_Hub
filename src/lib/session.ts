import { auth } from "@/auth";
import { backend } from "@/lib/backend";
import { redirect } from "next/navigation";
export async function requireUser() {
    const session = await auth();
    if (!session?.user?.id)
        redirect("/login");
    const user = await backend<{
        id: string;
        name: string;
        email: string;
    }>("/me");
    if (!user)
        redirect("/login");
    return user;
}
