import Link from "next/link";
import { organizerContext } from "@/lib/pet-context";
import { PetTabs, RemoveItem } from "@/components/organizer-common";
import { RecordForm, UploadForm } from "@/components/organizer-forms";
import { Empty } from "@/components/cards";
import { formatDate } from "@/lib/dates";
export default async function Records({ searchParams }: {
    searchParams: Promise<{
        pet?: string;
    }>;
}) {
    const { pets, pet, data } = await organizerContext((await searchParams).pet);
    if (!pet || !data)
        return <Empty title="Add a pet to keep health records" href="/pets/new">Store certificates and visit notes locally.</Empty>;
    return <>
        <div className="page-heading">
            <div>
                <span className="eyebrow">THEIR CARE, ALL TOGETHER</span>
                <h1>{pet.name}’s health records</h1>
            </div>
            <Link className="button secondary" href={`/summary?pet=${pet.id}`}>Print vet summary ↗</Link>
        </div>
        <PetTabs pets={pets} pet={pet} path="/records" />
        <div className="actions" style={{ marginBottom: 20 }}>
            <a className="text-link" href={`/api/export?format=json&pet=${pet.id}`}>Export pet & attachments (JSON) ↧</a>
            <a className="text-link" href={`/api/export?format=calendar&pet=${pet.id}`}>Export open care to calendar (.ics) ↧</a>
            <a className="text-link" href="/api/export?format=json">Export all my pets ↧</a>
        </div>
        <p className="notice">Files remain in local MySQL and require your account to view. PDF documents download as attachments. Exports include personal health data; store them privately. JSON export is an archive, not an automatic restore service.</p>
        <div className="dashboard-columns">
            <section>{data.records.length ? data.records.map(r => <article className="panel" key={r.id}>
                <span className="eyebrow">{formatDate(new Date(r.recordDate))} · {r.type}</span>
                <h2>{r.title}</h2>{r.vetName && <p className="muted">Vet / clinic: {r.vetName}</p>}<p className="pre-line">{r.notes}</p>{r.source && <p className="muted">Source: {r.source}</p>}<div className="form-stack">{r.assets.map(a => <div className="actions" key={a.id}>
                    <a className="text-link" href={`/api/assets/${a.id}`}>{a.name} ↧ ({Math.ceil(a.size / 1024)} KB)</a>
                    <RemoveItem kind="assets" id={a.id} />
                </div>)}</div>
                <UploadForm petId={pet.id} recordId={r.id} />
                <div className="note-divider" />
                <RemoveItem id={r.id} kind="records" />
            </article>) : <div className="panel">
                <Empty title="Start a care timeline">Add a vet visit, health note or certificate, then attach its PDF or image.</Empty>
            </div>}</section>
            <aside className="panel">
                <h2>Add a record</h2>
                <RecordForm petId={pet.id} />
            </aside>
        </div>
    </>;
}
