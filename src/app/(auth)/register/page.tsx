import { AuthForm } from "@/components/auth-form";
import { Paw } from "@/components/icons";
export default function Register() {
    return <main className="auth-page">
        <div className="auth-story">
            <div className="brand">
                <Paw />pets hub<span className="brand-dot">.</span>
            </div>
            <span className="eyebrow">EVERY PET DESERVES A LITTLE EXTRA CARE</span>
            <h1>Make room<br />for your<br />
                <em>whole pack.</em>
            </h1>
            <div className="auth-animals" aria-hidden="true">🦜 🐠 🐹</div>
            <p>Profiles, care plans and gentle reminders.<br />All in your own local space.</p>
            <small>NO SUBSCRIPTION · NO HOSTING · NO EMAIL REMINDERS</small>
        </div>
        <div className="auth-form-side">
            <div className="auth-box">
                <span className="eyebrow">LET’S GET YOU SETTLED</span>
                <h2>A home for your pet’s care.</h2>
                <p className="muted">Create your local account. No email is sent.</p>
                <AuthForm signup />
            </div>
        </div>
    </main>;
}
