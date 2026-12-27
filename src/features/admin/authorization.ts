import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { hasPermission } from "@/server/infrastructure/authorization/permissions";

export async function requireAdminPagePermission(permission: "users.manage" | "roles.manage") {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (!(await hasPermission(session.user.id, permission))) redirect("/admin");
}
