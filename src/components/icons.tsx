import type { Kind } from "@/lib/models";
export const speciesLabel: Record<Kind, string> = { DOG: "Dog", CAT: "Cat", BIRD: "Bird", FISH: "Fish", HAMSTER: "Hamster", RABBIT: "Rabbit" };
export const speciesIcon: Record<Kind, string> = { DOG: "🐕", CAT: "🐈", BIRD: "🦜", FISH: "🐠", HAMSTER: "🐹", RABBIT: "🐇" };
export function Paw({ className = "" }: {
    className?: string;
}) {
    return <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" className={className}>
        <ellipse cx="8" cy="11" rx="4" ry="5" transform="rotate(-25 8 11)" />
        <ellipse cx="17" cy="7" rx="4" ry="5" />
        <ellipse cx="25" cy="12" rx="3.5" ry="4.5" transform="rotate(25 25 12)" />
        <path d="M8 24c0-5 5-10 9-10s9 6 9 10c0 7-7 2-9 2s-9 5-9-2Z" />
    </svg>;
}
