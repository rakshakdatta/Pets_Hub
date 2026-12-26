import { VetMap } from "@/components/vet-map";
import "leaflet/dist/leaflet.css";
export default function Vets() {
    return <>
        <div className="page-heading">
            <div>
                <span className="eyebrow">A LITTLE HELP, CLOSE TO HOME</span>
                <h1>Nearby vets</h1>
                <p className="muted">Your location is requested only when you press “Use my location”.</p>
            </div>
        </div>
        <VetMap />
    </>;
}
