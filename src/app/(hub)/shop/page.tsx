import Link from "next/link";
import { organizerContext } from "@/lib/pet-context";
import { PetTabs, RemoveItem } from "@/components/organizer-common";
import { FavouriteForm } from "@/components/organizer-forms";
import { SPECIES } from "@/lib/validation";
import type { Kind } from "@/lib/models";
import { speciesLabel, speciesIcon } from "@/components/icons";
const categories: Record<Kind, [
    string,
    string
][]> = {
    DOG: [["House & bed", "dog kennel bed"], ["Collar, harness & lead", "dog collar harness leash"], ["Everyday toys", "dog enrichment toys"], ["Bowls & water", "dog food water bowls"], ["Grooming", "dog grooming brush"], ["Travel & carrier", "dog travel carrier"]],
    CAT: [["House & bed", "cat house bed"], ["Harness & carrier", "cat harness carrier"], ["Toys & scratching", "cat toys scratching post"], ["Bowls & water", "cat water food bowls"], ["Litter essentials", "cat litter tray"], ["Grooming", "cat grooming brush"]],
    BIRD: [["Enclosure", "pet bird cage aviary"], ["Perches", "bird suitable perches"], ["Enrichment toys", "pet bird enrichment toys"], ["Food & water dishes", "bird feeding water dishes"], ["Carrier", "bird travel carrier"]],
    FISH: [["Aquarium", "fish aquarium tank"], ["Filtration", "aquarium filter"], ["Water testing", "aquarium water test kit"], ["Habitat enrichment", "aquarium fish hides"], ["Maintenance", "aquarium cleaning siphon"]],
    HAMSTER: [["Enclosure", "hamster enclosure"], ["Hide & bedding", "hamster hide deep bedding"], ["Enrichment", "hamster enrichment toys wheel"], ["Food & water", "hamster water bottle food dish"], ["Carrier", "hamster carrier"]],
    RABBIT: [["Housing & exercise pen", "rabbit indoor pen hide"], ["Hay rack", "rabbit feeding hay rack"], ["Enrichment", "rabbit safe chew toys"], ["Bowls & water", "rabbit water bowl"], ["Litter essentials", "rabbit litter tray"], ["Carrier", "rabbit carrier"]]
};
export default async function Shop({ searchParams }: {
    searchParams: Promise<{
        species?: string;
        pet?: string;
        category?: string;
        size?: string;
        stage?: string;
    }>;
}) {
    const q = await searchParams, { pets, pet, data } = await organizerContext(q.pet), kind = SPECIES.includes(q.species as Kind) ? q.species as Kind : pet?.species || "DOG";
    const stage = ["YOUNG", "ADULT", "SENIOR"].includes(q.stage || "") ? q.stage! : pet?.lifeStage !== "UNKNOWN" ? pet?.lifeStage || "" : "";
    const size = ["SMALL", "MEDIUM", "LARGE"].includes(q.size || "") ? q.size! : pet?.sizeLabel !== "UNKNOWN" ? pet?.sizeLabel || "" : "";
    const list = categories[kind].filter(([name]) => !q.category || q.category === name);
    return <>
        <div className="page-heading">
            <div>
                <span className="eyebrow">ESSENTIALS THAT REMEMBER YOUR PET</span>
                <h1>{pet ? `${pet.name}’s essentials` : "Shop pet essentials"}</h1>
                <p className="muted">Shopping guidance only. Check the actual product size and ingredient label.</p>
            </div>
        </div>{pet && <PetTabs pets={pets} pet={pet} path="/shop" />}<div className="tabs">{SPECIES.map(s => <Link className={s === kind ? "selected" : ""} key={s} href={`/shop?species=${s}${pet ? `&pet=${pet.id}` : ""}`}>{speciesIcon[s]} {speciesLabel[s]}</Link>)}</div>
        <form className="filter-form">
            <input type="hidden" name="pet" value={pet?.id || ""} />
            <input type="hidden" name="species" value={kind} />
            <label>Category<select name="category" defaultValue={q.category || ""}>
                <option value="">All categories</option>{categories[kind].map(([n]) => <option key={n}>{n}</option>)}</select>
            </label>
            <label>Life stage<select name="stage" defaultValue={stage}>
                <option value="">Any / unknown</option>{["YOUNG", "ADULT", "SENIOR"].map(v => <option key={v}>{v}</option>)}</select>
            </label>
            <label>Size<select name="size" defaultValue={size}>
                <option value="">Any / unknown</option>{["SMALL", "MEDIUM", "LARGE"].map(v => <option key={v}>{v}</option>)}</select>
            </label>
            <button className="button secondary">Apply</button>
        </form>{pet && <p className="notice">Fit notes: {pet.measurements || "Not recorded"}. Owner-reported ingredients to avoid: {pet.allergies || "Not recorded"}. Search results are not automatically checked for these requirements.</p>}<div className="breed-grid">{list.map(([name, query]) => {
            const search = [query, stage.toLowerCase(), size.toLowerCase(), "India"].filter(Boolean).join(" ");
            return <article className="panel" key={name}>
                <span className="eyebrow">{speciesLabel[kind]} ESSENTIALS</span>
                <h2>{name}</h2>
                <div className="form-stack">
                    <a className="text-link" target="_blank" rel="noreferrer" href={`https://www.amazon.in/s?k=${encodeURIComponent(search)}`}>Search Amazon India ↗</a>
                    <a className="text-link" target="_blank" rel="noreferrer" href={`https://www.google.com/search?tbm=shop&q=${encodeURIComponent(search)}`}>Compare shopping results ↗</a>
                </div>
            </article>;
        })}</div>{!list.length && <p className="notice">No matching category. Reset the category filter.</p>}{pet && data && <div className="dashboard-columns" style={{ marginTop: 25 }}>
            <section className="panel">
                <h2>{pet.name}’s favourite products</h2>{data.favourites.map(f => <article className="task-row" key={f.id}>
                    <div className="task-content">
                        <a className="text-link" href={f.url} target="_blank" rel="noreferrer">{f.name} ↗</a>
                        <p className="muted">{f.category} · {f.notes}</p>
                    </div>
                    <RemoveItem kind="favourites" id={f.id} />
                </article>)}{!data.favourites.length && <p className="muted">Save products you already know fit this pet.</p>}</section>
            <aside className="panel">
                <h2>Save a favourite</h2>
                <FavouriteForm petId={pet.id} />
            </aside>
        </div>}<p className="footnote muted">No affiliate links, checkout, product endorsements or invented prices. Compare current INR prices on the retailer’s site.</p>
    </>;
}
