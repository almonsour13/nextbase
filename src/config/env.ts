import "server-only";

import { z } from "zod";

// An empty value in .env means "not set".
const optional = <T extends z.ZodType>(schema: T) =>
    z.preprocess((value) => (value === "" ? undefined : value), schema);

const timeZone = z.string().refine((value) => {
    try {
        new Intl.DateTimeFormat("en-US", { timeZone: value });
        return true;
    } catch {
        return false;
    }
}, "Must be an IANA time zone such as UTC or Asia/Manila");

const serverEnvSchema = z
    .object({
        NODE_ENV: z
            .enum(["development", "test", "production"])
            .default("development"),
        DATABASE_URL: z.url("Set a PostgreSQL connection URL"),
        AUTH_SECRET: z
            .string("Set a random secret")
            .min(32, "Use at least 32 characters"),
        AUTH_URL: optional(z.url().optional()),
        GOOGLE_CLIENT_ID: optional(z.string().optional()),
        GOOGLE_CLIENT_SECRET: optional(z.string().optional()),
        APP_URL: optional(z.url().default("http://localhost:3000")),
        APP_TIMEZONE: optional(timeZone.default("UTC")),
    })
    .refine(
        (env) =>
            Boolean(env.GOOGLE_CLIENT_ID) === Boolean(env.GOOGLE_CLIENT_SECRET),
        {
            message:
                "GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be set together",
            path: ["GOOGLE_CLIENT_ID"],
        },
    );

let cached: z.infer<typeof serverEnvSchema> | undefined;

export function getServerEnv() {
    if (!cached) {
        const parsed = serverEnvSchema.safeParse(process.env);
        if (!parsed.success) {
            const details = parsed.error.issues
                .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
                .join("; ");
            throw new Error(`Invalid server environment: ${details}`);
        }
        cached = parsed.data;
    }
    return cached;
}
