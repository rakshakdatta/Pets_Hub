import { cookies } from "next/headers";
export async function backendResponse(path: string, body?: unknown, method?: string): Promise<Response> {
    return fetch(`${process.env.BACKEND_URL || "http://127.0.0.1:4000"}${path}`, {
        method: method ?? (body === undefined ? "GET" : "POST"),
        headers: { "Content-Type": "application/json", "X-Pets-Internal": process.env.API_INTERNAL_SECRET || "", Cookie: (await cookies()).toString() },
        body: body === undefined ? undefined : JSON.stringify(body), cache: "no-store", signal: AbortSignal.timeout(40000)
    });
}
export async function backend<T>(path: string, body?: unknown, method?: string): Promise<T> {
    const response = await backendResponse(path, body, method);
    const data = await response.json();
    if (!response.ok)
        throw new Error(data.error || "The local backend is unavailable.");
    return data as T;
}
