/*
 * Seeds demo roles, permissions, administrators and users for local development.
 * Safe to run again: it adds what is missing and never changes existing
 * accounts, so edited names, passwords and statuses are kept.
 */
import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/server/infrastructure/auth/password";
import { newPasswordSchema } from "../src/shared/lib/validation";
import { accounts, permissions, roles } from "./seed-data";

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]"];

/** Demo administrators with a shared password must never reach a real system. */
function readConfig() {
    const { DATABASE_URL, SEED_PASSWORD, SEED_ALLOW_REMOTE, NODE_ENV } =
        process.env;

    if (!DATABASE_URL) throw new Error("Set DATABASE_URL.");
    if (NODE_ENV === "production")
        throw new Error("Demo data cannot be seeded in production.");
    if (
        !LOCAL_HOSTS.includes(new URL(DATABASE_URL).hostname) &&
        SEED_ALLOW_REMOTE !== "true"
    ) {
        throw new Error(
            "The database is not local. Set SEED_ALLOW_REMOTE=true only if it is disposable.",
        );
    }
    const password = newPasswordSchema.safeParse(SEED_PASSWORD);
    if (!password.success) {
        throw new Error(
            "Set SEED_PASSWORD (8 to 128 characters). Every new demo account gets it.",
        );
    }
    return { connectionString: DATABASE_URL, password: password.data };
}

async function main() {
    const { connectionString, password } = readConfig();
    const prisma = new PrismaClient({
        adapter: new PrismaPg({ connectionString }),
    });

    try {
        for (const permission of permissions) {
            await prisma.permission.upsert({
                where: { key: permission.key },
                create: permission,
                update: {},
            });
        }

        for (const { permissions: keys, ...role } of roles) {
            const { id: roleId } = await prisma.role.upsert({
                where: { key: role.key },
                create: role,
                update: {},
            });
            const granted = await prisma.permission.findMany({
                where: { key: { in: [...keys] } },
                select: { id: true },
            });
            await prisma.rolePermission.createMany({
                data: granted.map(({ id }) => ({ roleId, permissionId: id })),
                skipDuplicates: true,
            });
        }

        let created = 0;
        for (const { roles: roleKeys, ...account } of accounts) {
            // Existing accounts are left completely alone, including their roles.
            if (
                await prisma.user.findUnique({
                    where: { email: account.email },
                    select: { id: true },
                })
            )
                continue;

            const assigned = await prisma.role.findMany({
                where: {
                    key: { in: roleKeys },
                    // Never add a second Super Admin.
                    NOT: { key: "super_admin", users: { some: {} } },
                },
                select: { id: true },
            });
            await prisma.user.create({
                data: {
                    ...account,
                    passwordHash: await hashPassword(password),
                    roles: {
                        create: assigned.map(({ id }) => ({ roleId: id })),
                    },
                },
            });
            created += 1;
        }

        process.stdout.write(
            `Seed complete: ${permissions.length} permissions, ${roles.length} roles, ` +
                `${created} accounts created, ${accounts.length - created} already existed.\n`,
        );
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((error: unknown) => {
    process.stderr.write(
        `Seed failed: ${error instanceof Error ? error.message : "Unknown error"}\n`,
    );
    process.exitCode = 1;
});
