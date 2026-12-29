import { describe, expect, it } from "vitest";

import { activityLabel } from "./activity-labels";

describe("activityLabel", () => {
    it("uses plain wording for known actions", () => {
        expect(activityLabel("role.deleted")).toBe("Deleted a role");
    });

    it("stays readable for unknown actions", () => {
        expect(activityLabel("report.was_run")).toBe("Report was run");
    });
});
