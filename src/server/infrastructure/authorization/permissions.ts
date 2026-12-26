import "server-only";

import { auth } from "@/auth";
import { prisma } from "@/server/infrastructure/prisma/client";

export class AuthenticationRequiredError extends Error {
  constructor() {
    super("Authentication is required.");
    this.name = "AuthenticationRequiredError";
  }
}

export class PermissionDeniedError extends Error {
  constructor(permissionKey: string) {
    super(`Missing required permission: ${permissionKey}`);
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
        assignment.role.permissions.map(({ permission }) => permission.key),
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
