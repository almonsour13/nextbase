import { describe, expect, it } from "vitest";

import { toCsv } from "./csv";

describe("toCsv", () => {
    it("escapes quotes and neutralises formulas", () => {
        expect(toCsv([['a"b', "=1+1", null]])).toBe(`"a""b","'=1+1",""`);
    });
});
