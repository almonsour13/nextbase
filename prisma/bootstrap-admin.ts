import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
const roleKey = process.env.BOOTSTRAP_ADMIN_ROLE_KEY?.trim();
const roleName = process.env.BOOTSTRAP_ADMIN_ROLE_NAME?.trim();

if (process.env.BOOTSTRAP_ADMIN_CONFIRM !== "I_UNDERSTAND") {
  throw new Error("Set BOOTSTRAP_ADMIN_CONFIRM=I_UNDERSTAND to run this privileged setup command.");
}
if (!connectionString || !email || !roleKey || !roleName) {
  throw new Error("Set DATABASE_URL, BOOTSTRAP_ADMIN_EMAIL, BOOTSTRAP_ADMIN_ROLE_KEY, and BOOTSTRAP_ADMIN_ROLE_NAME.");
}
const adminEmail: string = email;
const adminRoleKey: string = roleKey;
const adminRoleName: string = roleName;

if (!/^[a-z][a-z0-9]*(?:[._-][a-z0-9]+)*$/.test(adminRoleKey)) {
  throw new Error("BOOTSTRAP_ADMIN_ROLE_KEY must be a lowercase key such as platform.owner.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { email: adminEmail },
      select: { id: true },
    });
    if (!user) {
      throw new Error("No account exists for BOOTSTRAP_ADMIN_EMAIL. Register the trusted operator first.");
    }

    const existingRole = await tx.role.findUnique({
      where: { key: adminRoleKey },
      include: { users: { select: { userId: true } } },
    });
    if (existingRole?.users.some((assignment) => assignment.userId !== user.id)) {
      throw new Error("The requested role key is already assigned to another account. Choose a new role key.");
    }

    const role = await tx.role.upsert({
      where: { key: adminRoleKey },
      create: {
        key: adminRoleKey,
        name: adminRoleName,
        description: "Privileged role provisioned through the trusted bootstrap command.",
      },
      update: { name: adminRoleName },
      select: { id: true },
    });

    for (const [key, name, description] of [
      ["users.manage", "Manage users", "View user accounts and manage role assignments."],
      ["roles.manage", "Manage roles", "Create roles and manage permission assignments."],
    ] as const) {
      const permission = await tx.permission.upsert({
        where: { key },
        create: { key, name, description },
        update: { name, description },
        select: { id: true },
      });

      await tx.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: permission.id } },
        create: { roleId: role.id, permissionId: permission.id },
        update: {},
      });
    }

    await tx.userRole.upsert({
      where: { userId_roleId: { userId: user.id, roleId: role.id } },
      create: { userId: user.id, roleId: role.id },
      update: {},
    });
  });

  process.stdout.write("Administrative access was provisioned successfully.\n");
}

main()
  .catch((error: unknown) => {
    process.stderr.write(
      `Admin bootstrap failed: ${error instanceof Error ? error.message : "Unknown error"}\n`,
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
