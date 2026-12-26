import { db } from "./db.ts";
import type { Prisma, Species } from "@prisma/client";
import { takeSlot } from "./rate-limit.ts";
import type { City, Vet, FoodProduct, Traits } from "./models.ts";
import { text, coordinate, species } from "./validation.ts";
type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => v && typeof v === "object" && !Array.isArray(v) ? v as Obj : {};
const str = (v: unknown): string => typeof v === "string" ? v.slice(0, 2000) : "";
const UA = () => process.env.API_USER_AGENT || "PetsHub/1.0 (local personal app)";
const HOUR = 3600000;
export async function cachedJson(key: string, url: string, ttl: number, rateKey: string, cooldown: number, init?: RequestInit): Promise<unknown> {
    const cached = await db.apiCache.findUnique({ where: { key } });
    if (cached && cached.expiresAt > new Date())
        return cached.data;
    if (!await takeSlot(`api:${rateKey}`, cooldown)) {
        if (cached)
            return cached.data;
        throw new Error("Please wait a few seconds before querying this source again.");
    }
    try {
        const response = await fetch(url, { ...init, headers: { "User-Agent": UA(), Accept: "application/json", ...init?.headers }, signal: AbortSignal.timeout(25000) });
        if (!response.ok)
            throw new Error(`Source returned HTTP ${response.status}. Saved data remains available.`);
        const body = await response.text();
        if (body.length > 6000000)
            throw new Error("Source response exceeded the local size limit.");
        const data = JSON.parse(body) as Prisma.InputJsonValue;
        await db.apiCache.upsert({ where: { key }, create: { key, data, expiresAt: new Date(Date.now() + ttl) }, update: { data, fetchedAt: new Date(), expiresAt: new Date(Date.now() + ttl) } });
        return data;
    }
    catch (error) {
        if (cached)
            return cached.data; // Fail softly to a previously saved response.
        if (error instanceof Error && error.message.startsWith("Source returned"))
            throw error;
        throw new Error("The source is unavailable. Try later; local seed data is still available.");
    }
}
export async function syncBreeds(source: unknown): Promise<string> {
    if (source === "dogs" || source === "cats") {
        const kind = source === "dogs" ? "DOG" : "CAT";
        const host = kind === "DOG" ? "thedogapi.com" : "thecatapi.com";
        const apiKey = kind === "DOG" ? process.env.DOG_API_KEY : process.env.CAT_API_KEY;
        const raw = await cachedJson(`breeds:${kind}:v1`, `https://api.${host}/v1/breeds?limit=1000&page=0`, 30 * 24 * HOUR, source, 2000, { headers: apiKey ? { "x-api-key": apiKey } : {} });
        if (!Array.isArray(raw))
            throw new Error("Unexpected breed response; no breeds imported.");
        let imported = 0;
        for (const entry of raw) {
            const b = obj(entry);
            const name = str(b.name).slice(0, 160);
            if (!name || !(typeof b.id === "string" || typeof b.id === "number"))
                continue;
            const traits: Traits = {
                lifespan: str(b.life_span) || null,
                size: str(b.size_category) || null,
                temperament: str(b.temperament) || null,
                photo: safePhoto(obj(b.image).url), photoSource: `https://www.${host}`,
                references: [`https://docs.${host}/reference`],
                diet: null, unsafeFoods: null, housing: null
            };
            const existing = await db.breed.findUnique({ where: { species_name: { species: kind, name } } });
            if (existing && !existing.externalId && !existing.source.startsWith("Dog CEO"))
                continue; // Protect hand-written Indian entries.
            const data = { species: kind as Species, name, externalId: String(b.id), source: `The ${kind === "DOG" ? "Dog" : "Cat"} API`, traits: traits as Prisma.InputJsonValue };
            await db.breed.upsert({ where: { species_name: { species: kind, name } }, create: data, update: data });
            imported++;
        }
        return `${imported} ${source} imported from a response cached for 30 days. Missing fields remain empty.`;
    }
    if (source === "dog-photo") {
        // A specific breed, never a random dog falsely labelled as an Indie.
        const raw = obj(await cachedJson("photo:labrador", "https://dog.ceo/api/breed/labrador/images/random", 30 * 24 * HOUR, "dog-ceo", 2000));
        const photo = raw.status === "success" ? safePhoto(raw.message) : null;
        if (!photo)
            throw new Error("No usable Dog CEO image returned.");
        const old = await db.breed.findUnique({ where: { species_name: { species: "DOG", name: "Labrador Retriever" } } });
        const traits = { ...obj(old?.traits), photo, photoSource: "https://dog.ceo/dog-api/" } as Prisma.InputJsonValue;
        await db.breed.upsert({ where: { species_name: { species: "DOG", name: "Labrador Retriever" } }, create: { species: "DOG", name: "Labrador Retriever", source: "Dog CEO (photo only)", traits }, update: { traits } });
        return "Labrador reference photo cached for 30 days. Dog CEO is credited beside the image.";
    }
    if (source === "gbif") {
        const local = await db.breed.findMany({ where: { species: { in: ["BIRD", "FISH"] } } });
        let count = 0;
        for (const breed of local) {
            const scientificName = str(obj(breed.traits).scientificName);
            if (!scientificName)
                continue;
            const raw = obj(await cachedJson(`gbif:${scientificName}`, `https://api.gbif.org/v1/species/search?q=${encodeURIComponent(scientificName)}&limit=5`, 90 * 24 * HOUR, `gbif:${scientificName}`, 1000));
            const match = (Array.isArray(raw.results) ? raw.results : []).map(obj).find(x => x.canonicalName === scientificName);
            if (!match)
                continue;
            await db.breed.update({ where: { id: breed.id }, data: { traits: { ...obj(breed.traits), scientificName: str(match.canonicalName), taxonomySource: `https://www.gbif.org/species/${match.key}` } as Prisma.InputJsonValue } });
            count++;
        }
        return `${count} bird/fish scientific names matched exactly in GBIF. No care facts inferred from taxonomy.`;
    }
    throw new Error("Choose a supported data source.");
}
function safePhoto(value: unknown): string | null {
    try {
        const url = new URL(str(value));
        return url.protocol === "https:" && ["cdn2.thedogapi.com", "cdn2.thecatapi.com", "images.dog.ceo"].includes(url.hostname) ? url.href : null;
    }
    catch {
        return null;
    }
}
async function overpass(key: string, query: string, ttl: number) {
    const url = process.env.OVERPASS_URL || "https://overpass-api.de/api/interpreter";
    return obj(await cachedJson(key, url, ttl, "overpass", 5000, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ data: query }).toString() }));
}
export async function searchCities(value: unknown): Promise<City[]> {
    const city = text(value, "City", 2, 80);
    // Exact escaped string, not an unbounded regex. India only; no autocomplete.
    const name = JSON.stringify(city);
    const result = await overpass(`city:${city.toLowerCase()}`, `[out:json][timeout:20];area["ISO3166-1"="IN"]["admin_level"="2"]->.india;(nwr["place"~"^(city|town)$"]["name"=${name}](area.india);nwr["place"~"^(city|town)$"]["name:en"=${name}](area.india););out center 8;`, 30 * 24 * HOUR);
    return (Array.isArray(result.elements) ? result.elements : []).map(obj).flatMap(e => {
        const center = obj(e.center);
        const lat = e.lat ?? center.lat, lon = e.lon ?? center.lon;
        if (typeof lat !== "number" || typeof lon !== "number")
            return [];
        const tags = obj(e.tags);
        return [{ name: str(tags["name:en"]) || str(tags.name) || city, lat, lon }];
    });
}
export async function findVets(latitude: unknown, longitude: unknown): Promise<Vet[]> {
    const lat = Number(coordinate(latitude, true).toFixed(3));
    const lon = Number(coordinate(longitude, false).toFixed(3));
    const result = await overpass(`vets:${lat}:${lon}`, `[out:json][timeout:20];nwr["amenity"="veterinary"](around:5000,${lat},${lon});out center 80;`, 24 * HOUR);
    return (Array.isArray(result.elements) ? result.elements : []).map(obj).flatMap(e => {
        const center = obj(e.center), tags = obj(e.tags);
        const latitude = e.lat ?? center.lat, longitude = e.lon ?? center.lon;
        if (typeof latitude !== "number" || typeof longitude !== "number")
            return [];
        return [{ id: `${e.type}/${e.id}`, name: str(tags.name) || "Veterinary clinic", lat: latitude, lon: longitude,
                address: [tags["addr:housenumber"], tags["addr:street"], tags["addr:city"]].map(str).filter(Boolean).join(", ") || "Address not listed",
                phone: str(tags["contact:phone"]) || str(tags.phone) || null }];
    });
}
export async function foodProducts(value: unknown): Promise<FoodProduct[]> {
    const kind = species(value);
    const category = { DOG: "dog-food", CAT: "cat-food", BIRD: "bird-food", FISH: "fish-food", HAMSTER: "hamster-food", RABBIT: "rabbit-food" }[kind];
    const query = new URLSearchParams({ categories_tags: `en:${category}`, fields: "code,product_name,brands,categories_tags", page_size: "12" });
    const data = obj(await cachedJson(`food:${kind}`, `https://world.openpetfoodfacts.org/api/v2/search?${query}`, 7 * 24 * HOUR, "food-search", 7000));
    return (Array.isArray(data.products) ? data.products : []).map(obj).flatMap(p => str(p.product_name) ? [{ code: str(p.code), name: str(p.product_name), brand: str(p.brands), categories: Array.isArray(p.categories_tags) ? p.categories_tags.map(str).join(", ") : "" }] : []);
}
