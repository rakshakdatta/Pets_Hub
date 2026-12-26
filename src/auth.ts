import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { backend } from "@/lib/backend";
import { email, loginPassword } from "@/lib/validation";
export const { handlers, auth, signIn, signOut } = NextAuth({
    trustHost: true, // Server binds to loopback only; AUTH_URL defines the canonical origin.
    session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
    pages: { signIn: "/login" },
    providers: [Credentials({
            credentials: { email: { type: "email" }, password: { type: "password" } },
            async authorize(credentials) {
                try {
                    return await backend<{
                        id: string;
                        name: string;
                        email: string;
                    } | null>("/auth/verify", { email: email(credentials.email), password: loginPassword(credentials.password) });
                }
                catch {
                    return null;
                }
            }
        })],
    callbacks: {
        jwt({ token, user }) {
            if (user)
                token.sub = user.id;
            return token;
        },
        session({ session, token }) {
            if (session.user && token.sub)
                session.user.id = token.sub;
            return session;
        }
    }
});
