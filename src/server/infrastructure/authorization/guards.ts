import "server-only";

import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";

import { auth } from "@/server/infrastructure/auth/auth";
import {
    getAccess,
    hasPermission,
    PermissionDeniedError,
} from "@/server/infrastructure/authorization/permissions";
import { AppError } from "@/server/infrastructure/http/errors";
import type { SystemPermission } from "@/shared/lib/permissions";
import { prisma } from "@/server/infrastructure/prisma/client";

/**
 * The signed-in, active account, read fresh from the database once per request.
 * All ADMIN / USER checks go through this file.
 */
export const getCurrentUser = cache(async () => {
    // Auth.js uses random values, so wait for a real request first.
    await connection();
    const session = await auth();
    if (!session?.user?.id) return null;

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
            id: true,
            name: true,
            email: true,
            accountRole: true,
            status: true,
            createdAt: true,
            lastLoginAt: true,
            emailVerified: true,
            mustChangePassword: true,
        },
    });

    return user?.status === "ACTIVE" ? user : null;
});

/** For Server Actions and Route Handlers: throws 401. */
export async function requireUser() {
    const user = await getCurrentUser();
    if (!user)
        throw new AppError("Sign in to continue.", "UNAUTHENTICATED", 401);
    return user;
}

/** For Server Actions and Route Handlers: throws 401 or 403. */
export async function requireAdmin(permission?: string) {
    const user = await requireUser();
    if (user.mustChangePassword)
        throw new AppError(
            "Change your temporary password first.",
            "PASSWORD_CHANGE_REQUIRED",
            403,
        );
    if (user.accountRole !== "ADMIN") {
        throw new AppError(
            "You do not have permission to perform this action.",
            "FORBIDDEN",
            403,
        );
    }
    if (permission && !(await hasPermission(user.id, permission)))
        throw new PermissionDeniedError(permission);
    return user;
}

/** For pages and layouts: redirects instead of throwing. */
export async function requireUserPage() {
    const user = await getCurrentUser();
    if (!user) redirect("/login");
    return user;
}

export const getCurrentAccess = cache(async () => {
    const user = await requireAdminPage();
    return getAccess(user.id);
});

/** Pass a permission to send admins without it back to the dashboard. */
export async function requireAdminPage(permission?: SystemPermission) {
    const user = await requireUserPage();
    if (user.mustChangePassword) redirect("/change-password");
    if (user.accountRole !== "ADMIN") redirect("/dashboard");
    if (permission && !(await hasPermission(user.id, permission)))
        redirect("/admin/dashboard");
    return user;
}

/** For the /dashboard area, which is for regular users. Admins have their own. */
export async function requireMemberPage() {
    const user = await requireUserPage();
    if (user.mustChangePassword) redirect("/change-password");
    if (user.accountRole === "ADMIN") redirect("/admin/dashboard");
    return user;
}
