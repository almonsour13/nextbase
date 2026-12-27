import {
    createRole,
    listRoles,
} from "@/features/admin/roles/server/role.service";
import { withAdminHandler } from "@/server/infrastructure/http/handlers";
import { readJsonObject } from "@/server/infrastructure/http/handlers/validation";
import { apiSuccess } from "@/server/infrastructure/http/responses";

export const GET = withAdminHandler(async () => apiSuccess(await listRoles()));

export const POST = withAdminHandler(async (request) =>
    apiSuccess(await createRole(await readJsonObject(request)), {
        status: 201,
    }),
);
