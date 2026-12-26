import Link from "next/link";
import food from "../../../../data/food.json";
import { backend } from "@/lib/backend";
import type { FoodProduct, Kind } from "@/lib/models";
import { speciesIcon, speciesLabel } from "@/components/icons";
import { SPECIES } from "@/lib/validation";
export default async function Food({ searchParams }: {
    searchParams: Promise<{
        species?: string;
        load?: string;
    }>;
}) {
    const query = await searchParams, kind = SPECIES.includes(query.species as Kind) ? query.species as Kind : "DOG";
    const suggestion = food.find(f => f.species === kind)!;
    let products: FoodProduct[] = [], error = "";
    if (query.load === "1") {
        try {
            products = await backend<FoodProduct[]>("/food", { species: kind });
        }
        catch (e) {
            error = e instanceof Error ? e.message : "Catalogue unavailable.";
        }
    }
    return <>
        <div className="page-heading">
            <div>
                <span className="eyebrow">SOMETHING GOOD IN THEIR BOWL</span>
                <h1>Food finder</h1>
                <p className="muted">Explore shopping categories and saved product labels.</p>
            </div>
        </div>
        <div className="actions" style={{ marginBottom: 20 }}>
            <Link className="button" href="/diet">Arrange everyday food & timing ↗</Link>
            <Link className="button secondary" href={`/shop?species=${kind}`}>Shop essentials ↗</Link>
        </div>
        <div className="tabs">{SPECIES.map(s => <Link key={s} href={`/food?species=${s}`} className={kind === s ? "selected" : ""}>{speciesIcon[s]} {speciesLabel[s]}</Link>)}</div>
        <section className="panel food-hero">
            <span className="breed-emoji" aria-hidden="true">{speciesIcon[kind]}</span>
            <div>
                <span className="eyebrow">A STARTING POINT FOR YOUR SEARCH</span>
                <h2>{suggestion.title}</h2>
                <p className="muted">{suggestion.note}</p>
                <div className="actions">
                    <a className="button" href={`https://www.amazon.in/s?k=${encodeURIComponent(suggestion.query)}`} target="_blank" rel="noreferrer">Search Amazon India ↗</a>
                    <a className="button secondary" href={`https://www.google.com/search?tbm=shop&q=${encodeURIComponent(suggestion.query)}`} target="_blank" rel="noreferrer">Compare shopping results ↗</a>
                </div>
                <small>No affiliate links. No prices are invented; compare current prices in INR on the retailer’s site.</small>
            </div>
        </section>
        <div className="section-heading">
            <div>
                <span className="eyebrow">COMMUNITY PRODUCT LABELS</span>
                <h2>Open Pet Food Facts</h2>
            </div>
            <Link className="button secondary" href={`/food?species=${kind}&load=1`}>Load free catalogue ↻</Link>
        </div>
        <p className="notice">Products are label records, not endorsements or medical diet recommendations. Check the species, life stage, ingredients and availability in India yourself. Ask your vet about individual dietary needs.</p>{error && <p className="notice error">{error}</p>}<div className="breed-grid">{products.map((p, i) => <article className="panel" key={`${p.code}-${i}`}>
            <span className="eyebrow">{p.brand || "Brand not recorded"}</span>
            <h3>{p.name}</h3>
            <p className="muted">{p.categories || "Category not recorded"}</p>
            <a className="text-link" target="_blank" rel="noreferrer" href={`https://world.openpetfoodfacts.org/product/${encodeURIComponent(p.code)}`}>Read product label ↗</a>
        </article>)}</div>{query.load === "1" && !products.length && !error && <p className="muted">No labels found for this category. The hand-written shopping search above remains available.</p>}<p className="muted footnote">Catalogue data © Open Pet Food Facts contributors, ODbL. Responses are cached for seven days in local MySQL; manual queries only, below the documented search rate limit.</p>
    </>;
}
