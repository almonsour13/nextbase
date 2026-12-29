/*
 * Creates the first administrator, or promotes an existing account.
 * It refuses to run once an active administrator exists, so it can also be used
 * to recover access but not to quietly add admins.
 */
import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/server/infrastructure/auth/password";
import {
    emailSchema,
    nameSchema,
    newPasswordSchema,
} from "../src/shared/lib/validation";

const { DATABASE_URL, BOOTSTRAP_ADMIN_CONFIRM, BOOTSTRAP_ADMIN_EMAIL } =
    process.env;
const { BOOTSTRAP_ADMIN_NAME, BOOTSTRAP_ADMIN_PASSWORD } = process.env;

async function main() {
    if (BOOTSTRAP_ADMIN_CONFIRM !== "I_UNDERSTAND") {
        throw new Error(
            "Set BOOTSTRAP_ADMIN_CONFIRM=I_UNDERSTAND to run this privileged setup command.",
        );
    }
    if (!DATABASE_URL || !BOOTSTRAP_ADMIN_EMAIL) {
        throw new Error("Set DATABASE_URL and BOOTSTRAP_ADMIN_EMAIL.");
    }
    const email = emailSchema.parse(BOOTSTRAP_ADMIN_EMAIL);
    const prisma = new PrismaClient({
        adapter: new PrismaPg({ connectionString: DATABASE_URL }),
    });

    try {
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing?.accountRole === "ADMIN" && existing.status === "ACTIVE") {
            return "That account is already an active administrator. Nothing changed.";
        }
        if (
            await prisma.user.count({
                where: { accountRole: "ADMIN", status: "ACTIVE" },
            })
        ) {
            throw new Error(
                "An active administrator already exists. Add more from the admin area.",
            );
        }

        // A password is only needed when the account has none or does not exist.
        const passwordHash = BOOTSTRAP_ADMIN_PASSWORD
            ? await hashPassword(
                  newPasswordSchema.parse(BOOTSTRAP_ADMIN_PASSWORD),
              )
            : undefined;
        if (!existing && !passwordHash) {
            throw new Error(
                "No account exists for that email. Set BOOTSTRAP_ADMIN_PASSWORD to create one.",
            );
        }
        const access = {
            accountRole: "ADMIN",
            status: "ACTIVE",
            passwordHash,
        } as const;

        await prisma.$transaction(async (tx) => {
            const user = existing
                ? await tx.user.update({
                      where: { email },
                      data: { ...access, sessionVersion: { increment: 1 } },
                  })
                : await tx.user.create({
                      data: {
                          ...access,
                          email,
                          name: nameSchema.parse(
                              BOOTSTRAP_ADMIN_NAME || "Administrator",
                          ),
                      },
                  });
            const role = await tx.role.upsert({
                where: { key: "super_admin" },
                create: { key: "super_admin", name: "Super Admin" },
                update: {},
            });
            // Only one Super Admin: recovery moves the role to this account.
            await tx.userRole.deleteMany({ where: { roleId: role.id } });
            await tx.userRole.createMany({
                data: [{ userId: user.id, roleId: role.id }],
                skipDuplicates: true,
            });
            await tx.auditEvent.create({
                data: {
                    action: "account.admin_bootstrapped",
                    resourceType: "user",
                    resourceId: user.id,
                },
            });
        });

        return "Administrator is ready.";
    } finally {
        await prisma.$disconnect();
    }
}

main().then(
    (message) => process.stdout.write(`${message}\n`),
    (error: unknown) => {
        process.stderr.write(
            `Admin bootstrap failed: ${error instanceof Error ? error.message : "Unknown error"}\n`,
        );
        process.exitCode = 1;
    },
);
