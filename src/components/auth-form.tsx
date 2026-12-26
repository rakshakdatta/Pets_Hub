"use client";
import { useActionState } from "react";
import { login, register } from "@/app/actions";
import Link from "next/link";
export function AuthForm({ signup = false }: {
    signup?: boolean;
}) {
    const [state, action, pending] = useActionState(signup ? register : login, {});
    return <form action={action} className="form-stack">
        {signup && <label>Your name<input name="name" autoComplete="name" required maxLength={80} />
        </label>}
        <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} />
        </label>
        <label>Password<input name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} minLength={signup ? 8 : undefined} pattern={signup ? "(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9\\s]).{8,}" : undefined} title={signup ? "At least 8 characters: uppercase, lowercase, digit and special character" : undefined} required />
            <small>{signup ? "At least 8 characters: one uppercase, lowercase, digit and special character. Maximum 72 UTF-8 bytes." : "Enter your password. Existing accounts still work."}</small>
        </label>
        {state.error && <p role="alert" className="notice error">{state.error}</p>}
        <button className="button" disabled={pending}>{pending ? "Please wait…" : signup ? "Create my account" : "Sign in"}<span aria-hidden="true">→</span>
        </button>
        <p className="muted center">{signup ? "Already part of the pack?" : "New to Pets Hub?"} <Link href={signup ? "/login" : "/register"}>{signup ? "Sign in" : "Create an account"}</Link>
        </p>
    </form>;
}
