import { requireUser } from "@/lib/session";
import { Nav } from "@/components/nav";
import { Paw } from "@/components/icons";
import { NotificationBridge } from "@/components/notifications";
import { logout } from "@/app/actions";
import Link from "next/link";
import { petContext } from "@/lib/pet-context";
import { PetSelector } from "@/components/pet-selector";
export const dynamic = "force-dynamic";
export default async function HubLayout({ children }: {
    children: React.ReactNode;
}) {
    const user = await requireUser();
    const { pets, pet } = await petContext();
    return <div className="app-shell">
        <aside className="sidebar">
            <Link href="/" className="brand">
                <Paw />pets hub<span className="brand-dot">.</span>
            </Link>
            <span className="sidebar-label">PET CARE</span>
            <Nav selectedId={pet?.id} />
            <div className="sidebar-note">
                <span aria-hidden="true">✦</span>
                <strong>Care, kept together.</strong>
                <p>Meals and daily activity.<br />Records when you need them.</p>
            </div>
            <div className="sidebar-bottom">
                <div className="avatar">{user.name.charAt(0).toUpperCase()}</div>
                <div>
                    <strong>{user.name}</strong>
                    <small>Pet parent · India</small>
                </div>
                <form action={logout}>
                    <button title="Sign out" aria-label="Sign out">↪</button>
                </form>
            </div>
        </aside>
        <div className="workspace">
            <header className="topbar">
                <span className="local-status">
                    <i />Your local pet companion</span>
                <div>
                    <PetSelector pets={pets} selectedId={pet?.id} />
                    <span className="desktop-only">Asia/Kolkata</span>
                    <Link href="/notifications" className="notification-link">♧<span className="sr-only">Notifications</span>
                    </Link>
                </div>
            </header>
            <main className="main-content">{children}</main>
            <footer className="footer">Pets Hub<span>Made for India · Local only · ₹0</span>
            </footer>
        </div>
        <NotificationBridge />
    </div>;
}
