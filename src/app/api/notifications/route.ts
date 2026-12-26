import { backend } from "@/lib/backend";
export async function POST(request: Request) {
    if (request.headers.get("origin") !== new URL(process.env.AUTH_URL || "http://127.0.0.1:3000").origin)
        return Response.json({ error: "Forbidden" }, { status: 403 });
    try {
        return Response.json(await backend("/notifications/claim", {}));
    }
    catch {
        return Response.json({ error: "Sign in or start the backend." }, { status: 401 });
    }
}
