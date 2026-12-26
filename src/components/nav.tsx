"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const links = [["/", "◷", "Today"], ["/history", "≋", "Activity history"], ["/stock", "◒", "Food stock"], ["/records", "▤", "Health records"], ["/pets", "♡", "My pets"], ["/tasks", "✓", "Care planner"], ["/diet", "◷", "Daily routine"], ["/breeds", "⌘", "Breed library"], ["/vets", "⌖", "Nearby vets"], ["/food", "◒", "Food finder"], ["/shop", "◇", "Shop essentials"], ["/notifications", "♧", "Notifications"]];
export function Nav({ selectedId }: {
    selectedId?: string;
}) {
    const path = usePathname();
    return <nav aria-label="Main navigation">{links.map(([href, icon, name]) => <Link key={href} href={selectedId ? `${href}?pet=${selectedId}` : href} prefetch={href !== "/vets"} className={`nav-link ${path === href || (href === "/" && path === "/today") || (href !== "/" && path.startsWith(href)) ? "active" : ""}`}>
        <span aria-hidden="true">{icon}</span>{name}</Link>)}</nav>;
}
