import { backend } from "@/lib/backend";
import type { BreedView } from "@/lib/models";
import { notFound } from "next/navigation";
import Link from "next/link";
import { speciesIcon, speciesLabel } from "@/components/icons";
export default async function Breed({ params }: {
    params: Promise<{
        id: string;
    }>;
}) {
    const { id } = await params;
    const b = (await backend<BreedView[]>("/breeds")).find(x => x.id === id);
    if (!b)
        notFound();
    return <>
        <Link href="/breeds" className="back-link">← Breed library</Link>
        <div className="page-heading">
            <div>
                <span className="eyebrow">{speciesLabel[b.species]} · REFERENCE GUIDE</span>
                <h1>{b.name}</h1>
                <p className="muted">{b.traits.scientificName || b.source}</p>
            </div>
            <span className="breed-emoji" aria-hidden="true">{speciesIcon[b.species]}</span>
        </div>{b.traits.photo && <figure className="breed-photo">
            <img src={b.traits.photo} alt={`${b.name} reference photograph`} referrerPolicy="strict-origin-when-cross-origin" />
            <figcaption>Reference photo · <a href={b.traits.photoSource} target="_blank" rel="noreferrer">Image source</a>
            </figcaption>
        </figure>}<div className="info-grid">{([["Lifespan", "lifespan"], ["Size", "size"], ["Temperament", "temperament"], ["Diet", "diet"], ["Unsafe foods", "unsafeFoods"], ["Housing", "housing"]] as const).map(([label, key]) => <section key={key} className="panel">
            <span className="eyebrow">{label}</span>
            <p>{b.traits[key] || "No verified value saved yet. Check the source and ask a suitable professional."}</p>
        </section>)}</div>
        <div className="panel">
            <h2>Sources & limits</h2>
            <p className="muted">{b.source}. General care reference only. Individual needs vary. This app does not diagnose, prescribe, calculate food portions or supply vaccine schedules.</p>{b.traits.references?.map(url => <p key={url}>
                <a className="small-link" href={url} target="_blank" rel="noreferrer">{url}</a>
            </p>)}</div>
    </>;
}
