import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import {
    accountListSchema,
    createAccountSchema,
    updateAccountSchema,
    type AccountRole,
    type AccountStatus,
} from "@/features/admin/accounts/schemas";
import { hashPassword } from "@/features/auth/password";
import { createPasswordResetLink } from "@/features/auth/password-reset";
import { requireAdmin } from "@/server/infrastructure/authorization/guards";
import {
    AppError,
    ConflictError,
    NotFoundError,
} from "@/server/infrastructure/http/errors";
import { prisma } from "@/server/infrastructure/prisma/client";

/*
 * Account administration for both admins and users. Every exported function
 * checks for an active admin itself, so callers cannot forget to.
 */

export const PAGE_SIZE = 20;

/** The only account fields that leave this module. Never add passwordHash. */
const accountSelect = {
    id: true,
    name: true,
    email: true,
    accountRole: true,
    status: true,
    createdAt: true,
    lastLoginAt: true,
} satisfies Prisma.UserSelect;

export type Account = Prisma.UserGetPayload<{ select: typeof accountSelect }>;

export async function listAccounts(
    accountRole: AccountRole,
    rawFilters: Record<string, unknown>,
) {
    await requireAdmin();
    const { q, status, page } = accountListSchema.parse(rawFilters);

    const where: Prisma.UserWhereInput = {
        accountRole,
        status,
        ...(q
            ? {
                  OR: [
                      { name: { contains: q, mode: "insensitive" } },
                      { email: { contains: q, mode: "insensitive" } },
                  ],
              }
            : {}),
    };

    const [accounts, total] = await Promise.all([
        prisma.user.findMany({
            where,
            select: accountSelect,
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            skip: (page - 1) * PAGE_SIZE,
            take: PAGE_SIZE,
        }),
        prisma.user.count({ where }),
    ]);

    return {
        accounts,
        total,
        page,
        totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
        q,
        status,
    };
}

export async function getAccount(id: string) {
    await requireAdmin();
    return prisma.user.findUnique({
        where: { id },
        select: {
            ...accountSelect,
            roles: { select: { role: { select: { id: true, name: true } } } },
        },
    });
}

export async function getAccountOverview() {
    await requireAdmin();
    const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [activeUsers, blockedUsers, activeAdmins, newUsers, recent] =
        await Promise.all([
            prisma.user.count({
                where: { accountRole: "USER", status: "ACTIVE" },
            }),
            prisma.user.count({
                where: { accountRole: "USER", status: { not: "ACTIVE" } },
            }),
            prisma.user.count({
                where: { accountRole: "ADMIN", status: "ACTIVE" },
            }),
            prisma.user.count({
                where: { accountRole: "USER", createdAt: { gte: monthAgo } },
            }),
            prisma.user.findMany({
                select: accountSelect,
                orderBy: { createdAt: "desc" },
                take: 5,
            }),
        ]);

    return { activeUsers, blockedUsers, activeAdmins, newUsers, recent };
}

export async function createAccount(input: unknown) {
    const actor = await requireAdmin();
    const { password, ...data } = createAccountSchema.parse(input);
    const passwordHash = await hashPassword(password);

    const existing = await prisma.user.findUnique({
        where: { email: data.email },
        select: { id: true },
    });
    if (existing)
        throw new ConflictError("An account with this email already exists.");

    return prisma.$transaction(async (tx) => {
        const account = await tx.user.create({
            data: { ...data, passwordHash },
            select: accountSelect,
        });
        await audit(tx, actor.id, "account.created", account.id, {
            accountRole: data.accountRole,
        });
        return account;
    });
}

export async function updateAccount(id: string, input: unknown) {
    const actor = await requireAdmin();
    const data = updateAccountSchema.parse(input);

    await prisma.$transaction(async (tx) => {
        const target = await findTarget(tx, id);
        const emailChanged = target.email !== data.email;
        await tx.user.update({
            where: { id },
            // A new address has not been verified, and old reset links went to the old one.
            data: { ...data, ...(emailChanged ? { emailVerified: null } : {}) },
        });
        if (emailChanged)
            await tx.passwordResetToken.deleteMany({ where: { userId: id } });
        await audit(tx, actor.id, "account.updated", id);
    });
}

export async function setAccountStatus(id: string, status: AccountStatus) {
    await changeAccess(
        id,
        `account.status_${status.toLowerCase()}`,
        async (tx) => {
            await tx.user.update({
                where: { id },
                data: {
                    status,
                    ...(status === "ACTIVE"
                        ? {}
                        : { sessionVersion: { increment: 1 } }),
                },
            });
            if (status !== "ACTIVE")
                await tx.passwordResetToken.deleteMany({
                    where: { userId: id },
                });
        },
    );
}

export async function setAccountRole(id: string, accountRole: AccountRole) {
    await changeAccess(
        id,
        `account.role_${accountRole.toLowerCase()}`,
        async (tx) => {
            await tx.user.update({ where: { id }, data: { accountRole } });
        },
    );
}

export async function deleteAccount(id: string) {
    await changeAccess(id, "account.deleted", async (tx, target) => {
        if (target.accountRole === "ADMIN") {
            throw new ConflictError(
                "Remove administrator access before deleting this account.",
            );
        }
        await tx.user.delete({ where: { id } });
    });
}

export async function createAccountResetLink(id: string) {
    const actor = await requireAdmin();
    const target = await findTarget(prisma, id);
    if (target.status !== "ACTIVE")
        throw new ConflictError(
            "Activate the account before resetting its password.",
        );

    const link = await createPasswordResetLink(id);
    await audit(prisma, actor.id, "account.reset_link_created", id);
    return link;
}

/**
 * Shared rules for changes that can remove someone's access. Admins cannot
 * apply them to themselves. The serializable transaction re-checks the actor,
 * so two admins cannot disable each other at once and leave none.
 */
async function changeAccess(
    id: string,
    action: string,
    change: (
        tx: Prisma.TransactionClient,
        target: { accountRole: AccountRole },
    ) => Promise<void>,
) {
    const actor = await requireAdmin();
    if (actor.id === id) {
        throw new AppError(
            "You cannot change your own access. Ask another administrator.",
            "SELF_CHANGE_BLOCKED",
            409,
        );
    }

    await prisma.$transaction(
        async (tx) => {
            const stillAdmin = await tx.user.count({
                where: { id: actor.id, accountRole: "ADMIN", status: "ACTIVE" },
            });
            if (!stillAdmin)
                throw new AppError(
                    "You no longer have permission to do this.",
                    "FORBIDDEN",
                    403,
                );

            const target = await findTarget(tx, id);
            await change(tx, target);
            await audit(tx, actor.id, action, id);
        },
        { isolationLevel: "Serializable" },
    );
}

async function findTarget(db: Prisma.TransactionClient, id: string) {
    const target = await db.user.findUnique({
        where: { id },
        select: accountSelect,
    });
    if (!target) throw new NotFoundError("That account no longer exists.");
    return target;
}

function audit(
    db: Prisma.TransactionClient,
    actorId: string,
    action: string,
    resourceId: string,
    metadata?: Prisma.InputJsonObject,
) {
    return db.auditEvent.create({
        data: { actorId, action, resourceType: "user", resourceId, metadata },
    });
}
