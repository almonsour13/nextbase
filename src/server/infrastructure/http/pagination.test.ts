import { describe, expect, it } from "vitest";

import {
    buildPaginationMeta,
    getPaginationArgs,
    parsePagination,
} from "./pagination";

describe("parsePagination", () => {
    it("uses defaults when query parameters are absent", () => {
        expect(parsePagination(new URLSearchParams())).toEqual({
            page: 1,
            pageSize: 20,
        });
    });

    it("parses valid page values", () => {
        expect(
            parsePagination(new URLSearchParams("page=3&pageSize=25")),
        ).toEqual({
            page: 3,
            pageSize: 25,
        });
    });

    it("caps page size at 100", () => {
        expect(
            parsePagination(new URLSearchParams("page=1&pageSize=500"))
                .pageSize,
        ).toBe(100);
    });

    it.each(["0", "-1", "1.5", "abc"])(
        "rejects an invalid page value: %s",
        (page) => {
            expect(() =>
                parsePagination(new URLSearchParams({ page })),
            ).toThrow();
        },
    );
});

describe("pagination helpers", () => {
    it("builds Prisma skip and take arguments", () => {
        expect(getPaginationArgs({ page: 3, pageSize: 25 })).toEqual({
            skip: 50,
            take: 25,
        });
    });

    it("builds pagination metadata", () => {
        expect(buildPaginationMeta({ page: 2, pageSize: 10 }, 23)).toEqual({
            page: 2,
            pageSize: 10,
            total: 23,
            totalPages: 3,
        });
    });

    it("returns zero total pages for an empty result set", () => {
        expect(
            buildPaginationMeta({ page: 1, pageSize: 20 }, 0).totalPages,
        ).toBe(0);
    });
});
