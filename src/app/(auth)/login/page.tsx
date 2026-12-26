import { AuthForm } from "@/components/auth-form";
import { Paw } from "@/components/icons";
export default async function Login({ searchParams }: {
    searchParams: Promise<{
        registered?: string;
    }>;
}) {
    const { registered } = await searchParams;
    return <main className="auth-page">
        <div className="auth-story">
            <div className="brand">
                <Paw />pets hub<span className="brand-dot">.</span>
            </div>
            <span className="eyebrow">FOR YOUR FAVOURITE LITTLE LIVES</span>
            <h1>A little care.<br />A whole lot<br />
                <em>of love.</em>
            </h1>
            <div className="auth-animals" aria-hidden="true">🐕 🐈 🐇</div>
            <p>Six species. One happy home.<br />Your everyday pet companion, running locally.</p>
            <small>MADE FOR PET PARENTS IN INDIA · ₹0 · LOCAL ONLY</small>
        </div>
        <div className="auth-form-side">
            <div className="auth-box">
                <span className="eyebrow">WELCOME BACK</span>
                <h2>Your pack missed you.</h2>
                <p className="muted">Sign in to pick up where you left off.</p>{registered && <p className="notice">Account created. You can sign in now.</p>}<AuthForm />
            </div>
        </div>
    </main>;
}
