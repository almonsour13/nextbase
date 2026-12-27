"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  accountIdSchema,
  accountRoleSchema,
  accountStatusSchema,
  updateAccountSchema,
} from "@/features/accounts/schemas";
import * as accounts from "@/features/accounts/service";
import type { ActionState } from "@/lib/action-state";
import { runAction } from "@/server/infrastructure/actions/run-action";
import { requireUser } from "@/server/infrastructure/authorization/guards";
import { prisma } from "@/server/infrastructure/prisma/client";

const listPath = (role: "ADMIN" | "USER") => (role === "ADMIN" ? "/admin/admins" : "/admin/users");
const refresh = () => revalidatePath("/admin", "layout");

export async function createAccountAction(formData: FormData): Promise<ActionState> {
  return runAction("accounts.create", async () => {
    const account = await accounts.createAccount(Object.fromEntries(formData));
    refresh();
    redirect(`${listPath(account.accountRole)}/${account.id}?notice=created`);
  });
}

export async function updateAccountAction(formData: FormData): Promise<ActionState> {
  return runAction("accounts.update", async () => {
    await accounts.updateAccount(accountIdSchema.parse(formData.get("id")), Object.fromEntries(formData));
    refresh();
    return { ok: true, message: "Account saved." };
  });
}

export async function setAccountStatusAction(formData: FormData): Promise<ActionState> {
  return runAction("accounts.set_status", async () => {
    await accounts.setAccountStatus(
      accountIdSchema.parse(formData.get("id")),
      accountStatusSchema.parse(formData.get("status")),
    );
    refresh();
    return { ok: true, message: "Account status updated." };
  });
}

export async function setAccountRoleAction(formData: FormData): Promise<ActionState> {
  return runAction("accounts.set_role", async () => {
    const id = accountIdSchema.parse(formData.get("id"));
    const role = accountRoleSchema.parse(formData.get("accountRole"));
    await accounts.setAccountRole(id, role);
    refresh();
    redirect(`${listPath(role)}/${id}?notice=role`);
  });
}

export async function deleteAccountAction(formData: FormData): Promise<ActionState> {
  return runAction("accounts.delete", async () => {
    await accounts.deleteAccount(accountIdSchema.parse(formData.get("id")));
    refresh();
    redirect("/admin/users?notice=deleted");
  });
}

export async function createResetLinkAction(formData: FormData): Promise<ActionState> {
  return runAction("accounts.reset_link", async () => {
    const link = await accounts.createAccountResetLink(accountIdSchema.parse(formData.get("id")));
    return { ok: true, message: "Reset link created.", link };
  });
}

/** Any signed-in account editing its own name. Email changes go through an admin. */
export async function updateProfileAction(formData: FormData): Promise<ActionState> {
  return runAction("accounts.update_profile", async () => {
    const { id } = await requireUser();
    const { name } = updateAccountSchema.pick({ name: true }).parse(Object.fromEntries(formData));
    await prisma.user.update({ where: { id }, data: { name } });
    revalidatePath("/", "layout");
    return { ok: true, message: "Profile saved." };
  });
}
