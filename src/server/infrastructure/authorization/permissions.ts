import "server-only";

import { auth } from "@/server/infrastructure/auth/auth";
import { AppError } from "@/server/infrastructure/http/errors";
import { prisma } from "@/server/infrastructure/prisma/client";

export class AuthenticationRequiredError extends AppError {
    constructor() {
        super("Authentication is required.", "UNAUTHENTICATED", 401);
        this.name = "AuthenticationRequiredError";
    }
}

export class PermissionDeniedError extends AppError {
    constructor(permissionKey: string) {
        super(
            "You do not have permission to perform this action.",
            "FORBIDDEN",
            403,
            {
                permission: permissionKey,
            },
        );
        this.name = "PermissionDeniedError";
    }
}

/**
 * Checks the current database assignments on every call so role changes take
 * effect without waiting for a JWT session to expire.
 */
export async function hasPermission(
    userId: string,
    permissionKey: string,
): Promise<boolean> {
    if (await isSuperAdmin(userId)) return true;

    const assignment = await prisma.userRole.findFirst({
        where: {
            userId,
            role: {
                permissions: {
                    some: {
                        permission: { key: permissionKey },
                    },
                },
            },
        },
        select: { userId: true },
    });

    return assignment !== null;
}

/** Returns the effective permission keys for a user. */
export async function getUserPermissions(userId: string): Promise<string[]> {
    const assignments = await prisma.userRole.findMany({
        where: { userId },
        select: {
            role: {
                select: {
                    permissions: {
                        select: {
                            permission: { select: { key: true } },
                        },
                    },
                },
            },
        },
    });

    return [
        ...new Set(
            assignments.flatMap((assignment) =>
                assignment.role.permissions.map(
                    ({ permission }) => permission.key,
                ),
            ),
        ),
    ];
}

/**
 * Use at the start of protected Server Actions and Route Handlers.
 * Callers should translate PermissionDeniedError to HTTP 403 and
 * AuthenticationRequiredError to HTTP 401 (or redirect for page requests).
 */
export async function requirePermission(permissionKey: string) {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
        throw new AuthenticationRequiredError();
    }

    const allowed = await hasPermission(userId, permissionKey);

    if (!allowed) {
        throw new PermissionDeniedError(permissionKey);
    }

    return { userId };
}

export const SUPER_ADMIN = "super_admin";
export const DEFAULT_ADMIN = "admin";

export async function isSuperAdmin(userId: string) {
    const assignment = await prisma.userRole.findFirst({
        where: {
            userId,
            role: { key: SUPER_ADMIN },
            user: { accountRole: "ADMIN" },
        },
        select: { userId: true },
    });
    return assignment !== null;
}

/** Admin accounts need admins.manage; only a Super Admin may touch another. */
export async function assertCanManageAccount(actorId: string, id: string) {
    const target = await prisma.user.findUnique({
        where: { id },
        select: { accountRole: true },
    });
    const key =
        target?.accountRole === "ADMIN" ? "admins.manage" : "users.manage";
    if (!(await hasPermission(actorId, key)))
        throw new PermissionDeniedError(key);
    if ((await isSuperAdmin(id)) && !(await isSuperAdmin(actorId)))
        throw new PermissionDeniedError(SUPER_ADMIN);
}
