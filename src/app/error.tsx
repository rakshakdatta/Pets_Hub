"use client";
export default function ErrorPage({ reset }: {
    reset: () => void;
}) {
    return <main className="error-page">
        <h1>We couldn’t load this page.</h1>
        <p>Check that MySQL and the Node backend are running. Start all local services with <code>npm run local</code>.</p>
        <button className="button" onClick={reset}>Try again</button>
    </main>;
}
