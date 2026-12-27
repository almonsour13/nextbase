import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";

import { authenticateCredentials } from "@/server/infrastructure/auth/authenticate";
import {
    getValidSessionVersion,
    SESSION_MAX_AGE_SECONDS,
} from "@/server/infrastructure/auth/session";
import { prisma } from "@/server/infrastructure/prisma/client";

class RateLimitedSignin extends CredentialsSignin {
    code = "rate_limited";
}

const googleProvider =
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
        ? [
              Google({
                  clientId: process.env.GOOGLE_CLIENT_ID,
                  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
              }),
          ]
        : [];

export const { handlers, auth, signIn, signOut } = NextAuth({
    adapter: PrismaAdapter(prisma),
    session: {
        // Credentials authentication requires JWT sessions.
        strategy: "jwt",
        maxAge: SESSION_MAX_AGE_SECONDS,
    },
    pages: {
        signIn: "/login",
        error: "/login",
    },
    providers: [
        ...googleProvider,
        Credentials({
            name: "Email and password",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials, request) {
                const result = await authenticateCredentials(
                    credentials,
                    request.headers,
                );
                if (result.status === "rate_limited")
                    throw new RateLimitedSignin();
                return result.status === "ok" ? result.user : null;
            },
        }),
    ],
    callbacks: {
        // Blocks OAuth sign-in for deactivated and suspended accounts.
        async signIn({ user }) {
            if (!user.email) return true;
            const existing = await prisma.user.findUnique({
                where: { email: user.email },
                select: { status: true },
            });
            return !existing || existing.status === "ACTIVE";
        },
        // Runs on every session read. Returning null signs the request out.
        async jwt({ token, user }) {
            if (user?.id) {
                const version = await getValidSessionVersion(user.id);
                if (version === null) return null;
                token.sub = user.id;
                token.sessionVersion = version;
                return token;
            }

            if (!token.sub) return null;
            // Tokens issued before session versions existed count as version 0.
            const version = await getValidSessionVersion(
                token.sub,
                Number(token.sessionVersion ?? 0),
            );
            return version === null ? null : token;
        },
        async session({ session, token }) {
            if (session.user && token.sub) {
                session.user.id = token.sub;
            }

            return session;
        },
    },
    events: {
        async signIn({ user }) {
            if (!user.id) return;
            await prisma.user.updateMany({
                where: { id: user.id },
                data: { lastLoginAt: new Date() },
            });
        },
    },
});
