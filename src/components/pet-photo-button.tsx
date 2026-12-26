"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { uploadPetFile } from "@/lib/upload-pet-file";
type PetPhotoButtonProps = {
    petId: string;
    petName: string;
    photoId: string | null;
};
export function PetPhotoButton({ petId, petName, photoId }: PetPhotoButtonProps) {
    const router = useRouter();
    const dialog = useRef<HTMLDialogElement>(null);
    const fileInput = useRef<HTMLInputElement>(null);
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);
    useEffect(() => {
        if (!file) {
            setPreview(null);
            return;
        }
        const url = URL.createObjectURL(file);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [file]);
    function openPicker() {
        setFile(null);
        setError("");
        setMessage("");
        if (fileInput.current) fileInput.current.value = "";
        dialog.current?.showModal();
    }
    function selectPhoto(candidate: File | undefined) {
        setError("");
        setFile(null);
        if (!candidate)
            return;
        if (!["image/jpeg", "image/png", "image/webp"].includes(candidate.type)) {
            setError("Choose a JPG, PNG or WebP image.");
            return;
        }
        if (candidate.size > 2 * 1024 * 1024) {
            setError("Choose an image smaller than 2 MB.");
            return;
        }
        setFile(candidate);
    }
    async function savePhoto(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!file || saving)
            return;
        setSaving(true);
        setError("");
        try {
            await uploadPetFile({ petId, file, kind: "PHOTO" });
            dialog.current?.close();
            setFile(null);
            setMessage("Profile photo updated.");
            router.refresh();
        }
        catch (cause) {
            setError(cause instanceof Error ? cause.message : "The photo could not be saved.");
        }
        finally {
            setSaving(false);
        }
    }
    return (<>
        <button type="button" className="pet-photo-trigger" onClick={openPicker} aria-label={`${photoId ? "Change" : "Add"} ${petName}’s profile photo`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <path d="M8 5 9.5 3h5L16 5h3a2 2 0 0 1 2 2v12H3V7a2 2 0 0 1 2-2Z" />
                <circle cx="12" cy="12" r="4" />
            </svg>
            {photoId ? "Change photo" : "Add photo"}
        </button>
        {message && <span className="photo-save-message" role="status">{message}</span>}
        <dialog ref={dialog} className="pet-photo-dialog" aria-labelledby={`photo-title-${petId}`} onCancel={event => {
            if (saving)
                event.preventDefault();
        }} onClick={event => {
            if (event.target === dialog.current && !saving)
                dialog.current.close();
        }}>
            <form onSubmit={savePhoto} className="pet-photo-form">
                <div className="section-heading">
                    <h2 id={`photo-title-${petId}`}>{petName}’s profile photo</h2>
                    <button type="button" className="photo-dialog-close" aria-label="Close photo picker" disabled={saving} onClick={() => dialog.current?.close()}>×</button>
                </div>
                {preview || photoId ? <img className="photo-preview" src={preview || `/api/assets/${photoId}`} alt={`${petName}’s photo preview`} /> : <div className="photo-preview-placeholder" aria-hidden="true">♡</div>}
                <label>Choose a photo<input ref={fileInput} key={photoId || "new"} type="file" accept="image/jpeg,image/png,image/webp" disabled={saving} onChange={event => selectPhoto(event.target.files?.[0])} />
                </label>
                <p className="muted">JPG, PNG or WebP, up to 2 MB. Your photo stays in the local database and replaces the breed reference image.</p>
                {error && <p className="notice error" role="alert">{error}</p>}
                <div className="actions">
                    <button type="submit" className="button" disabled={!file || saving}>{saving ? "Saving…" : "Save photo"}</button>
                    <button type="button" className="button secondary" disabled={saving} onClick={() => dialog.current?.close()}>Cancel</button>
                </div>
            </form>
        </dialog>
    </>);
}
