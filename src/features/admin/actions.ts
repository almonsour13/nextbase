"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assignRoleToUser, createPermission, createRole, deletePermission, deleteRole, grantPermissionToRole, removeRoleFromUser, revokePermissionFromRole, updateRole } from "@/server/infrastructure/authorization/management";
const idSchema = z.string().cuid();
function field(data: FormData, key: string) { const value = data.get(key); return typeof value === "string" ? value.trim() : ""; }
export async function createRoleAction(data: FormData) { await createRole({ name: field(data,"name"), key: field(data,"key"), description: field(data,"description") }); revalidatePath("/admin/roles"); }
export async function updateRoleAction(data: FormData) { const id=idSchema.parse(field(data,"roleId")); await updateRole(id,{name:field(data,"name"),description:field(data,"description")}); revalidatePath("/admin/roles"); revalidatePath(`/admin/roles/${id}`); }
export async function deleteRoleAction(data: FormData) { await deleteRole(idSchema.parse(field(data,"roleId"))); revalidatePath("/admin/roles"); }
export async function createPermissionAction(data: FormData) { await createPermission({name:field(data,"name"),key:field(data,"key"),description:field(data,"description")}); revalidatePath("/admin/permissions"); revalidatePath("/admin/roles"); }
export async function deletePermissionAction(data: FormData) { await deletePermission(idSchema.parse(field(data,"permissionId"))); revalidatePath("/admin/permissions"); revalidatePath("/admin/roles"); }
export async function grantPermissionAction(data: FormData) { const roleId=idSchema.parse(field(data,"roleId")); await grantPermissionToRole(roleId,idSchema.parse(field(data,"permissionId"))); revalidatePath(`/admin/roles/${roleId}`); revalidatePath("/admin/roles"); }
export async function revokePermissionAction(data: FormData) { const roleId=idSchema.parse(field(data,"roleId")); await revokePermissionFromRole(roleId,idSchema.parse(field(data,"permissionId"))); revalidatePath(`/admin/roles/${roleId}`); revalidatePath("/admin/roles"); }
export async function assignRoleAction(data: FormData) { await assignRoleToUser(idSchema.parse(field(data,"userId")),idSchema.parse(field(data,"roleId"))); revalidatePath("/admin/users"); }
export async function removeUserRoleAction(data: FormData) { await removeRoleFromUser(idSchema.parse(field(data,"userId")),idSchema.parse(field(data,"roleId"))); revalidatePath("/admin/users"); }
