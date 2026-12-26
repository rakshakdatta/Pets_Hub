import { backend } from "@/lib/backend";
export async function POST(request: Request) {
    if (request.headers.get("origin") !== new URL(process.env.AUTH_URL || "http://127.0.0.1:3000").origin)
        return Response.json({ error: "Forbidden" }, { status: 403 });
    try {
        const reader = request.body?.getReader();
        if (!reader)
            throw new Error("Choose a file.");
        let size = 0;
        const chunks: Uint8Array[] = [];
        while (true) {
            const r = await reader.read();
            if (r.done)
                break;
            size += r.value.length;
            if (size > 5 * 1024 * 1024 + 10000) {
                await reader.cancel();
                throw new Error("Upload exceeds 5 MB.");
            }
            chunks.push(r.value);
        }
        const form = await new Response(Buffer.concat(chunks), { headers: { "Content-Type": request.headers.get("content-type") || "" } }).formData();
        const file = form.get("file");
        if (!(file instanceof File) || !file.size)
            throw new Error("Choose a file.");
        const saved = await backend("/assets", { petId: form.get("petId"), kind: form.get("kind"), recordId: form.get("recordId"), name: file.name, base64: Buffer.from(await file.arrayBuffer()).toString("base64") });
        return Response.json(saved);
    }
    catch (e) {
        return Response.json({ error: e instanceof Error ? e.message : "Could not upload file." }, { status: 400 });
    }
}
