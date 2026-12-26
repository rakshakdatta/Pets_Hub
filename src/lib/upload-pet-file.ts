type UploadRequest = {
    petId: string;
    file: File;
    kind: "PHOTO" | "DOCUMENT";
    recordId?: string;
};
export async function uploadPetFile({ petId, file, kind, recordId }: UploadRequest) {
    const data = new FormData();
    data.set("petId", petId);
    data.set("kind", kind);
    data.set("file", file);
    if (recordId)
        data.set("recordId", recordId);
    const response = await fetch("/api/uploads", { method: "POST", body: data });
    const result = await response.json();
    if (!response.ok) {
        throw new Error(result.error || "The file could not be uploaded.");
    }
    return result as {
        id: string;
        name: string;
        mime: string;
        size: number;
    };
}
