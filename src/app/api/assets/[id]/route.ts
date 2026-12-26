import { backendResponse } from "@/lib/backend";
export async function GET(_request: Request, { params }: {
    params: Promise<{
        id: string;
    }>;
}) {
    const { id } = await params;
    if (!/^[a-zA-Z0-9_-]+$/.test(id))
        return new Response("Not found", { status: 404 });
    const r = await backendResponse(`/assets/${id}`);
    if (!r.ok)
        return new Response("File not found", { status: 404 });
    return new Response(r.body, { headers: { "Content-Type": r.headers.get("content-type") || "application/octet-stream", "Content-Disposition": r.headers.get("content-disposition") || "attachment", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
