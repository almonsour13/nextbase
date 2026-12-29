import { describe, expect, it } from "vitest";

import { roleUpdateSchema } from "./role.schema";

describe("roleUpdateSchema", () => {
    it("accepts the built-in permission IDs", () => {
        const input = { name: "Support", permissionIds: ["sys_users.view"] };

        expect(roleUpdateSchema.safeParse(input).success).toBe(true);
    });
});
