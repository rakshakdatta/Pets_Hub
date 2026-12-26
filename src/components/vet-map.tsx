"use client";
import { useEffect, useRef, useState } from "react";
import type { City, Vet } from "@/lib/models";
const cities: City[] = [{ name: "Bengaluru", lat: 12.9716, lon: 77.5946 }, { name: "Mumbai", lat: 19.076, lon: 72.8777 }, { name: "Delhi", lat: 28.6139, lon: 77.209 }, { name: "Hyderabad", lat: 17.385, lon: 78.4867 }, { name: "Chennai", lat: 13.0827, lon: 80.2707 }, { name: "Kolkata", lat: 22.5726, lon: 88.3639 }, { name: "Pune", lat: 18.5204, lon: 73.8567 }, { name: "Ahmedabad", lat: 23.0225, lon: 72.5714 }];
export function VetMap() {
    const container = useRef<HTMLDivElement>(null);
    const [center, setCenter] = useState<City | null>(null), [results, setResults] = useState<Vet[]>([]), [choices, setChoices] = useState<City[]>([]);
    const [status, setStatus] = useState("Choose a city or use your location to see clinics within 5 km."), [busy, setBusy] = useState(false);
    const mapRef = useRef<import("leaflet").Map | null>(null);
    useEffect(() => {
        let cancelled = false;
        if (!center || !container.current)
            return;
        import("leaflet").then(L => {
            if (cancelled || !container.current)
                return;
            mapRef.current?.remove();
            const map = L.map(container.current).setView([center.lat, center.lon], 13);
            mapRef.current = map;
            L.tileLayer(process.env.NEXT_PUBLIC_OSM_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', maxZoom: 18, keepBuffer: 1, updateWhenIdle: true }).addTo(map);
            L.circleMarker([center.lat, center.lon], { radius: 7, color: "#176b55", fillOpacity: .8 }).addTo(map).bindTooltip("Search centre");
            results.forEach(v => {
                const popup = document.createElement("div");
                const title = document.createElement("strong");
                title.textContent = v.name;
                popup.append(title, document.createElement("br"), document.createTextNode(v.address));
                L.circleMarker([v.lat, v.lon], { radius: 9, color: "#164c3e", fillColor: "#d9ed9a", fillOpacity: 1 }).addTo(map).bindPopup(popup);
            });
        });
        return () => { cancelled = true; mapRef.current?.remove(); mapRef.current = null; };
    }, [center, results]);
    async function call<T>(path: string, data: unknown): Promise<T> {
        const r = await fetch(`/api/maps/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
        const json = await r.json();
        if (!r.ok)
            throw new Error(json.error || "Map source unavailable.");
        return json as T;
    }
    async function choose(city: City) {
        setBusy(true);
        setStatus("Looking up clinics…");
        try {
            const vets = await call<Vet[]>("vets", { lat: city.lat, lon: city.lon });
            setCenter(city);
            setResults(vets);
            setStatus(`${vets.length} mapped clinics within 5 km of ${city.name}. Call to confirm availability.`);
        }
        catch (error) {
            setStatus(error instanceof Error ? error.message : "Map source unavailable.");
        }
        finally {
            setBusy(false);
        }
    }
    function locate() {
        if (!navigator.geolocation) {
            setStatus("Location is unavailable. Search a city below.");
            return;
        }
        setStatus("Waiting for location permission. You can use city search instead.");
        navigator.geolocation.getCurrentPosition(p => void choose({ name: "your location", lat: p.coords.latitude, lon: p.coords.longitude }), () => setStatus("Location was refused or unavailable. Use city search below."), { timeout: 12000, maximumAge: 300000, enableHighAccuracy: false });
    }
    async function search(form: FormData) {
        const name = String(form.get("city") || "").trim();
        const local = cities.filter(c => c.name.toLowerCase().includes(name.toLowerCase()));
        if (local.length) {
            setChoices(local);
            setStatus("Choose a matching city below.");
            return;
        }
        setBusy(true);
        try {
            const found = await call<City[]>("cities", { city: name });
            setChoices(found);
            setStatus(found.length ? "Choose a matching city below." : "No city found. Try the exact English or local name.");
        }
        catch (error) {
            setStatus(error instanceof Error ? error.message : "City lookup failed.");
        }
        finally {
            setBusy(false);
        }
    }
    return <>
        <div className="panel">
            <div className="section-heading">
                <div>
                    <h2>Find a familiar helping hand</h2>
                    <p className="muted">Coordinates are shared with Overpass only for this search and cached locally. Tiles are requested directly from OpenStreetMap.</p>
                </div>
                <button className="button" onClick={locate} disabled={busy}>Use my location ⌖</button>
            </div>
            <form action={search} className="filter-form">
                <label className="sr-only" htmlFor="city">Search Indian city</label>
                <input id="city" name="city" required minLength={2} maxLength={80} placeholder="Search an Indian city, e.g. Pune" />
                <button className="button secondary" disabled={busy}>Find city</button>
            </form>
            <div className="city-chips">{(choices.length ? choices : cities.slice(0, 4)).map((c, i) => <button key={`${c.name}-${i}`} className="date-chip" disabled={busy} onClick={() => choose(c)}>{c.name}</button>)}</div>
            <p role="status" className="muted">{status}</p>
        </div>{center && <div ref={container} className="map-container" aria-label="Nearby veterinary clinics map" />}<div className="breed-grid">{results.map(v => <article key={v.id} className="panel">
            <span className="eyebrow">VETERINARY CLINIC</span>
            <h3>{v.name}</h3>
            <p className="muted">{v.address}</p>{v.phone && <p>{v.phone}</p>}<a className="text-link" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/${v.id}`}>View on OpenStreetMap ↗</a>
        </article>)}</div>
        <p className="muted footnote">© OpenStreetMap contributors · ODbL. Listings may be incomplete or outdated. Searches are manual, limited and cached; panning the map does not fetch more clinics. <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noreferrer">Report a map issue</a>.</p>
    </>;
}
