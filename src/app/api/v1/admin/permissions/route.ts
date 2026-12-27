import {
    createPermission,
    listAllPermissions,
} from "@/features/admin/permissions/server/permission.service";
import { withAdminHandler } from "@/server/infrastructure/http/handlers";
import { readJsonObject } from "@/server/infrastructure/http/handlers/validation";
import { apiSuccess } from "@/server/infrastructure/http/responses";

export const GET = withAdminHandler(async () =>
    apiSuccess(await listAllPermissions()),
);

export const POST = withAdminHandler(async (request) =>
    apiSuccess(await createPermission(await readJsonObject(request)), {
        status: 201,
    }),
);
