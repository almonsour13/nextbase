import {
    accountIdSchema,
    patchAccountSchema,
} from "@/features/admin/accounts/schemas/account.schema";
import {
    deleteAccount,
    getAccount,
    setAccountRole,
    setAccountStatus,
    updateAccount,
} from "@/features/admin/accounts/server/account.service";
import { AppError, NotFoundError } from "@/server/infrastructure/http/errors";
import { withAdminHandler } from "@/server/infrastructure/http/handlers";
import { readJsonObject } from "@/server/infrastructure/http/handlers/validation";
import { apiSuccess } from "@/server/infrastructure/http/responses";

type Params = { accountId: string };

async function findAccount(id: string) {
    const account = await getAccount(id);
    if (!account) throw new NotFoundError("Account not found.");
    return account;
}

export const GET = withAdminHandler<Params>(async (_request, { params }) =>
    apiSuccess(
        await findAccount(accountIdSchema.parse((await params).accountId)),
    ),
);

export const PATCH = withAdminHandler<Params>(async (request, { params }) => {
    const id = accountIdSchema.parse((await params).accountId);
    const { name, email, status, accountRole } = patchAccountSchema.parse(
        await readJsonObject(request),
    );
    if (name !== undefined || email !== undefined) {
        if (name === undefined || email === undefined)
            throw new AppError(
                "Name and email must be provided together.",
                "VALIDATION_ERROR",
                400,
            );
        await updateAccount(id, { name, email });
    }
    if (status) await setAccountStatus(id, status);
    if (accountRole) await setAccountRole(id, accountRole);
    return apiSuccess(await findAccount(id));
});

export const DELETE = withAdminHandler<Params>(async (_request, { params }) => {
    const id = accountIdSchema.parse((await params).accountId);
    await deleteAccount(id);
    return apiSuccess({ id, deleted: true });
});
