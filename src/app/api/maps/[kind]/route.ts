import { backend } from "@/lib/backend";
export async function POST(request: Request, { params }: {
    params: Promise<{
        kind: string;
    }>;
}) {
    if (request.headers.get("origin") !== new URL(process.env.AUTH_URL || "http://127.0.0.1:3000").origin)
        return Response.json({ error: "Forbidden" }, { status: 403 });
    const { kind } = await params;
    if (!["cities", "vets"].includes(kind))
        return Response.json({ error: "Not found" }, { status: 404 });
    if (Number(request.headers.get("content-length") || 0) > 4096)
        return Response.json({ error: "Request too large" }, { status: 413 });
    try {
        return Response.json(await backend(`/maps/${kind}`, await request.json()));
    }
    catch (e) {
        return Response.json({ error: e instanceof Error ? e.message : "Map unavailable." }, { status: 400 });
    }
}
