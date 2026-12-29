import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import {
    accountListSchema,
    createAccountSchema,
    updateAccountSchema,
    type AccountRole,
    type AccountStatus,
} from "@/features/admin/accounts/schemas/account.schema";
import * as repository from "@/features/admin/accounts/server/account.repository";
import { hashPassword } from "@/server/infrastructure/auth/password";
import { createPasswordResetLink } from "@/server/infrastructure/auth/password-reset";
import {
    assertCanManageAccount,
    DEFAULT_ADMIN,
    isSuperAdmin,
    SUPER_ADMIN,
    assertHoldsRole,
    getAccess,
} from "@/server/infrastructure/authorization/permissions";
import { can } from "@/shared/lib/permissions";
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

export async function listAccounts(
    accountRole: AccountRole,
    rawFilters: Record<string, unknown>,
) {
    await requireAdmin(accountRole === "ADMIN" ? "admins.view" : "users.view");
    const {
        q,
        status,
        page,
        sort = "createdAt",
        dir = "desc",
        size = PAGE_SIZE,
    } = accountListSchema.parse(rawFilters);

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

    const [accounts, total] = await repository.findAccountPage(
        where,
        (page - 1) * size,
        size,
        [
            // Accounts that never signed in go last in either direction.
            sort === "lastLoginAt"
                ? { lastLoginAt: { sort: dir, nulls: "last" } }
                : { [sort]: dir },
            { id: dir },
        ],
    );

    return {
        accounts,
        total,
        page,
        totalPages: Math.max(1, Math.ceil(total / size)),
        q,
        status,
    };
}

export async function getAccount(id: string) {
    await requireAdmin();
    const account = await repository.findAccountWithRoles(id);
    if (account)
        await requireAdmin(
            account.accountRole === "ADMIN" ? "admins.view" : "users.view",
        );
    return account;
}

export async function getAccountOverview() {
    const actor = await requireAdmin();
    const access = await getAccess(actor.id);
    const users = can(access, "users.view");
    const admins = can(access, "admins.view");
    const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const count = (allowed: boolean, where: Prisma.UserWhereInput) =>
        allowed ? repository.countAccounts(where) : null;
    const visible: AccountRole[] = [
        ...(users ? (["USER"] as const) : []),
        ...(admins ? (["ADMIN"] as const) : []),
    ];

    const [
        activeUsers,
        inactiveUsers,
        suspendedUsers,
        activeAdmins,
        newUsers,
        recent,
    ] = await Promise.all([
        count(users, { accountRole: "USER", status: "ACTIVE" }),
        count(users, { accountRole: "USER", status: "INACTIVE" }),
        count(users, { accountRole: "USER", status: "SUSPENDED" }),
        count(admins, { accountRole: "ADMIN", status: "ACTIVE" }),
        count(users, { accountRole: "USER", createdAt: { gte: monthAgo } }),
        visible.length ? repository.findNewestAccounts(5, visible) : [],
    ]);

    return {
        activeUsers,
        inactiveUsers,
        suspendedUsers,
        activeAdmins,
        newUsers,
        recent,
    };
}

export async function createAccount(input: unknown) {
    const actor = await requireAdmin();
    const { password, ...data } = createAccountSchema.parse(input);
    await requireAdmin(
        data.accountRole === "ADMIN" ? "admins.manage" : "users.manage",
    );
    if (data.accountRole === "ADMIN") await assertCanGrantAdmin(actor.id);
    const passwordHash = await hashPassword(password);

    const existing = await repository.findAccountIdByEmail(data.email);
    if (existing)
        throw new ConflictError("An account with this email already exists.");

    return prisma.$transaction(async (tx) => {
        const account = await tx.user.create({
            data: { ...data, passwordHash, mustChangePassword: true },
            select: repository.accountSelect,
        });
        if (data.accountRole === "ADMIN")
            await grantDefaultRole(tx, account.id);
        await audit(tx, actor.id, "account.created", account.id, {
            accountRole: data.accountRole,
        });
        return account;
    });
}

export async function updateAccount(id: string, input: unknown) {
    const actor = await requireAdmin();
    const data = updateAccountSchema.parse(input);
    await assertCanManageAccount(actor.id, id);
    if (actor.id !== id && (await isSuperAdmin(id)))
        throw new AppError(
            "Only the Super Admin can edit these details.",
            "FORBIDDEN",
            403,
        );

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
    const actor = await requireAdmin("admins.manage");
    if (accountRole === "ADMIN") await assertCanGrantAdmin(actor.id);
    await changeAccess(
        id,
        `account.role_${accountRole.toLowerCase()}`,
        async (tx) => {
            await tx.user.update({ where: { id }, data: { accountRole } });
            if (accountRole === "ADMIN") await grantDefaultRole(tx, id);
            else
                await tx.userRole.deleteMany({
                    where: {
                        userId: id,
                        role: { key: { in: [SUPER_ADMIN, DEFAULT_ADMIN] } },
                    },
                });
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
    await assertCanManageAccount(actor.id, id);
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

    await assertCanManageAccount(actor.id, id);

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
            if (await isSuperAdmin(id))
                throw new AppError(
                    "The Super Admin cannot be changed.",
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
    const target = await repository.findAccount(db, id);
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

const EXPORT_LIMIT = 10_000;

/** Safe account fields only, newest first, capped at EXPORT_LIMIT rows. */
export async function exportAccounts(accountRole: "USER" | "ADMIN") {
    const { id: actorId } = await requireAdmin("users.export");
    if (accountRole === "ADMIN") await requireAdmin("admins.view");
    const [accounts] = await repository.findAccountPage(
        { accountRole },
        0,
        EXPORT_LIMIT,
    );
    await prisma.auditEvent.create({
        data: {
            actorId,
            action: "account.exported",
            resourceType: "user",
            metadata: { accountRole, count: accounts.length },
        },
    });
    return accounts;
}

/** Ends another account's sessions. Use "Sign out all devices" for your own. */
export async function revokeAccountSessions(id: string) {
    const { id: actorId } = await requireAdmin();
    if (id === actorId)
        throw new ConflictError("Sign out your own devices from My account.");
    await assertCanManageAccount(actorId, id);

    await prisma.$transaction(async (tx) => {
        if (!(await repository.findAccount(tx, id)))
            throw new NotFoundError("That account no longer exists.");
        await tx.user.update({
            where: { id },
            data: { sessionVersion: { increment: 1 } },
        });
        await audit(tx, actorId, "account.sessions_revoked", id);
    });
}

async function assertCanGrantAdmin(actorId: string) {
    const role = await prisma.role.findUnique({
        where: { key: DEFAULT_ADMIN },
        select: { id: true },
    });
    if (role) await assertHoldsRole(actorId, role.id);
}

async function grantDefaultRole(tx: Prisma.TransactionClient, userId: string) {
    const role = await tx.role.findUnique({ where: { key: DEFAULT_ADMIN } });
    if (role)
        await tx.userRole.createMany({
            data: [{ userId, roleId: role.id }],
            skipDuplicates: true,
        });
}
