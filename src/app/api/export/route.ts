import { backendResponse } from "@/lib/backend";
export async function GET(request: Request) {
    const url = new URL(request.url), format = url.searchParams.get("format") || "json", pet = url.searchParams.get("pet"), query = pet ? `?pet=${encodeURIComponent(pet)}` : "";
    const path = format === "calendar" ? "/calendar" : format === "csv" ? "/activity.csv" : "/export";
    if (!["json", "csv", "calendar"].includes(format))
        return new Response("Invalid format", { status: 400 });
    const r = await backendResponse(path + query);
    if (!r.ok)
        return new Response("Export unavailable. Sign in and select your own pet.", { status: 400 });
    return new Response(r.body, { headers: { "Content-Type": r.headers.get("content-type") || "application/json", "Content-Disposition": `attachment; filename="pets-hub-${format === "json" ? "backup.json" : format === "csv" ? "activity.csv" : "calendar.ics"}"`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
