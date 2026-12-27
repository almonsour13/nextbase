import { describe, expect, it } from "vitest";

import { getJobHandler, listRegisteredJobs, registerJob } from "./registry";

describe("job registry", () => {
    it("registers and lists a handler", () => {
        registerJob({
            name: "test.registry.unique",
            handler: async () => undefined,
        });

        expect(getJobHandler("test.registry.unique")).toBeDefined();
        expect(listRegisteredJobs()).toContain("test.registry.unique");
    });

    it("rejects duplicate handler names", () => {
        registerJob({
            name: "test.registry.duplicate",
            handler: async () => undefined,
        });

        expect(() =>
            registerJob({
                name: "test.registry.duplicate",
                handler: async () => undefined,
            }),
        ).toThrow(
            'A job handler is already registered for "test.registry.duplicate".',
        );
    });
});
