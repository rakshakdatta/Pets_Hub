import Link from "next/link";
export default function NotFound() {
    return <main className="error-page">
        <h1>This little trail ends here.</h1>
        <p>The page or record could not be found.</p>
        <Link className="button" href="/">Back to overview →</Link>
    </main>;
}
