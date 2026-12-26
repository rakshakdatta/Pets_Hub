"use client";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import type { PetView } from "@/lib/models";
export function PetSelector({ pets, selectedId }: {
    pets: PetView[];
    selectedId?: string;
}) {
    const router = useRouter(), path = usePathname(), search = useSearchParams(), queryId = search.get("pet"), active = pets.some(p => p.id === queryId) ? queryId : selectedId;
    useEffect(() => {
        if (active && active !== selectedId) {
            document.cookie = `pets-selected=${encodeURIComponent(active)}; Path=/; SameSite=Lax; Max-Age=31536000`;
            router.refresh();
        }
    }, [active, selectedId, router]);
    return <label className="pet-switch">
        <span className="sr-only">Selected pet</span>
        <select value={active || ""} onChange={e => { document.cookie = `pets-selected=${encodeURIComponent(e.target.value)}; Path=/; SameSite=Lax; Max-Age=31536000`; const q = new URLSearchParams(window.location.search); q.set("pet", e.target.value); q.delete("species"); q.delete("category"); router.push(/^\/pets\/[^/]+(?:\/edit)?$/.test(path) && !path.includes("/new") ? `/pets/${e.target.value}` : `${path}?${q}`); router.refresh(); }}>
            <option value="" disabled>{pets.length ? "Choose pet" : "Add your first pet"}</option>{pets.map(p => <option key={p.id} value={p.id}>{p.name} · {p.customBreed || p.breed?.name || p.species.toLowerCase()}</option>)}</select>
    </label>;
}
