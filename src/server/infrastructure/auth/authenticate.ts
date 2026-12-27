import "server-only";

import { loginSchema } from "@/shared/lib/validation";
import {
    hashPassword,
    verifyPassword,
} from "@/server/infrastructure/auth/password";
import { prisma } from "@/server/infrastructure/prisma/client";
import {
    clientIp,
    consumeRateLimit,
    resetRateLimit,
} from "@/server/infrastructure/security/rate-limit";

const WINDOW_MS = 15 * 60 * 1000;

// Verified against when no account matches, so both cases take similar time.
let dummyHash: Promise<string> | undefined;

export type AuthenticationResult =
    | {
          status: "ok";
          user: {
              id: string;
              name: string | null;
              email: string | null;
              image: string | null;
          };
      }
    | { status: "invalid" }
    | { status: "rate_limited" };

/** Email and password check used by the Auth.js Credentials provider. */
export async function authenticateCredentials(
    credentials: unknown,
    headers: Headers,
): Promise<AuthenticationResult> {
    const parsed = loginSchema.safeParse(credentials);
    if (!parsed.success) return { status: "invalid" };

    const { email, password } = parsed.data;
    const ipKey = `login:${clientIp(headers)}:${email}`;
    const allowedForClient = consumeRateLimit(ipKey, 5, WINDOW_MS);
    const allowedForAccount = consumeRateLimit(`login:${email}`, 50, WINDOW_MS);
    if (!allowedForClient || !allowedForAccount)
        return { status: "rate_limited" };

    const user = await prisma.user.findUnique({ where: { email } });
    const storedHash =
        user?.passwordHash ??
        (await (dummyHash ??= hashPassword("not-a-real-password")));
    const passwordMatches = await verifyPassword(password, storedHash);

    if (!user?.passwordHash || !passwordMatches || user.status !== "ACTIVE") {
        return { status: "invalid" };
    }

    resetRateLimit(ipKey);
    return {
        status: "ok",
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            image: user.image,
        },
    };
}
