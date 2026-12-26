import Link from "next/link";
import { backend } from "@/lib/backend";
import type { BreedView } from "@/lib/models";
import { SyncForm } from "@/components/forms";
import { speciesIcon, speciesLabel } from "@/components/icons";
import { SPECIES } from "@/lib/validation";
export default async function Breeds({ searchParams }: {
    searchParams: Promise<{
        species?: string;
        q?: string;
    }>;
}) {
    const { species = "ALL", q = "" } = await searchParams;
    const breeds = (await backend<BreedView[]>("/breeds")).filter(b => (species === "ALL" || b.species === species) && b.name.toLowerCase().includes(q.toLowerCase()));
    return <>
        <div className="page-heading">
            <div>
                <span className="eyebrow">GET TO KNOW THEIR WORLD</span>
                <h1>Breed library</h1>
                <p className="muted">Saved reference information for all six species.</p>
            </div>
        </div>
        <form className="filter-form">
            <label className="sr-only" htmlFor="breed-q">Search breeds</label>
            <input id="breed-q" name="q" placeholder="Search a breed or species…" defaultValue={q} maxLength={160} />
            <label className="sr-only" htmlFor="breed-species">Species</label>
            <select id="breed-species" name="species" defaultValue={species}>
                <option value="ALL">All companions</option>{SPECIES.map(s => <option key={s} value={s}>{speciesLabel[s]}</option>)}</select>
            <button className="button secondary">Search</button>
        </form>
        <SyncForm />
        <div className="breed-grid">{breeds.map(b => <Link href={`/breeds/${b.id}`} key={b.id} className="panel breed-card">
            <span className="breed-emoji" aria-hidden="true">{speciesIcon[b.species]}</span>
            <span className="eyebrow">{speciesLabel[b.species]}</span>
            <h3>{b.name}</h3>
            <p className="muted">{b.traits.scientificName || b.traits.temperament || "Open for reference details."}</p>
            <span className="text-link">Explore care ↗</span>
        </Link>)}</div>{!breeds.length && <p className="notice">No matches. Try another species or search term.</p>}<p className="muted footnote">Imports happen only when you click. Successful responses are saved in MySQL; local entries work without keys. Missing traits remain empty.</p>
    </>;
}
