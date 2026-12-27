import { describe, expect, it } from "vitest";

import { groupByCategory } from "./group-by-category";

describe("groupByCategory", () => {
    it("sorts categories and the permissions inside them", () => {
        const grouped = groupByCategory([
            { category: "Reports", name: "View" },
            { category: "Dashboard", name: "View" },
            { category: "Reports", name: "Export" },
        ]);

        expect(
            grouped.map(([category, items]) => [
                category,
                items.map((item) => item.name),
            ]),
        ).toEqual([
            ["Dashboard", ["View"]],
            ["Reports", ["Export", "View"]],
        ]);
    });
});
