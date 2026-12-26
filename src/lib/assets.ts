import { db } from "./db.ts";
import { optionalText, text } from "./validation.ts";
export function inspectAsset(base64: unknown, photo: boolean) {
    if (typeof base64 !== "string" || base64.length > 7000000 || base64.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(base64))
        throw new Error("Invalid file encoding.");
    const bytes = Buffer.from(base64, "base64");
    if (bytes.toString("base64") !== base64)
        throw new Error("Invalid file encoding.");
    if (!bytes.length || bytes.length > (photo ? 2 : 5) * 1024 * 1024)
        throw new Error(photo ? "Photos must be at most 2 MB." : "Documents must be at most 5 MB.");
    let mime = "";
    if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])))
        mime = "image/png";
    else if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255)
        mime = "image/jpeg";
    else if (bytes.subarray(0, 4).toString() === "RIFF" && bytes.subarray(8, 12).toString() === "WEBP")
        mime = "image/webp";
    else if (!photo && bytes.subarray(0, 5).toString() === "%PDF-")
        mime = "application/pdf";
    if (!mime)
        throw new Error(photo ? "Use a PNG, JPEG or WebP photo." : "Use a PDF, PNG, JPEG or WebP document.");
    return { bytes, mime, size: bytes.length };
}
export async function saveAsset(userId: string, petId: string, data: Record<string, unknown>) {
    const photo = data.kind === "PHOTO";
    if (!photo && data.kind !== "DOCUMENT")
        throw new Error("Choose a photo or document.");
    const file = inspectAsset(data.base64, photo);
    const name = text(data.name, "File name", 1, 160).replace(/[\\/<>:"|?*\r\n]/g, "_");
    const recordId = optionalText(data.recordId, "Record", 100);
    return db.$transaction(async (tx) => {
        const pet = await tx.pet.findFirst({ where: { id: petId, userId } });
        if (!pet)
            throw new Error("Pet not found.");
        if (recordId && !await tx.healthRecord.findFirst({ where: { id: recordId, petId, pet: { userId } } }))
            throw new Error("Record not found.");
        const asset = await tx.petAsset.create({ data: { petId, recordId: photo ? null : recordId, kind: photo ? "PHOTO" : "DOCUMENT", name, ...file }, select: { id: true, name: true, mime: true, size: true } });
        if (photo) {
            await tx.pet.update({ where: { id: petId }, data: { photoId: asset.id } });
            if (pet.photoId)
                await tx.petAsset.deleteMany({ where: { id: pet.photoId, petId } });
        }
        return asset;
    });
}
