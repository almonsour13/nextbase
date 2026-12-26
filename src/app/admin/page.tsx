import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { hasPermission } from "@/server/infrastructure/authorization/permissions";
export default async function AdminPage(){const session=await auth();if(!session?.user?.id)redirect("/login");if(await hasPermission(session.user.id,"users.manage"))redirect("/admin/users");if(await hasPermission(session.user.id,"roles.manage"))redirect("/admin/roles");redirect("/dashboard");}
