"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadPetFile } from "@/lib/upload-pet-file";
type UploadFormProps = {
    petId: string;
    recordId?: string;
    photo?: boolean;
};
export function UploadForm({ petId, recordId, photo = false }: UploadFormProps) {
    const router = useRouter();
    const [status, setStatus] = useState("");
    const [pending, setPending] = useState(false);
    async function upload(form: FormData) {
        setPending(true);
        setStatus("");
        try {
            const file = form.get("file");
            if (!(file instanceof File) || !file.size) {
                throw new Error("Choose a file to upload.");
            }
            await uploadPetFile({ petId, recordId, file, kind: photo ? "PHOTO" : "DOCUMENT" });
            setStatus("Uploaded privately.");
            router.refresh();
        }
        catch (cause) {
            setStatus(cause instanceof Error ? cause.message : "Upload failed.");
        }
        finally {
            setPending(false);
        }
    }
    return (<form action={upload} className="upload-form">
        <label>
            {photo ? "Your pet’s photo (PNG/JPEG/WebP, up to 2 MB)" : "Attach PDF or image (up to 5 MB)"}
            <input type="file" name="file" accept={photo ? "image/png,image/jpeg,image/webp" : "application/pdf,image/png,image/jpeg,image/webp"} required disabled={pending} />
        </label>
        <button className="button secondary small" disabled={pending}>
            {pending ? "Uploading…" : photo ? "Save pet photo" : "Upload attachment"}
        </button>
        <small role="status">{status}</small>
    </form>);
}
