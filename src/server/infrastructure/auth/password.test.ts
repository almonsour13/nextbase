import { describe, expect, it } from "vitest";

import { hashPassword, verifyPassword } from "./password";

describe("password hashing", () => {
    it("creates a salted scrypt hash that can be verified", async () => {
        const firstHash = await hashPassword("correct-horse-battery-staple");
        const secondHash = await hashPassword("correct-horse-battery-staple");

        expect(firstHash).not.toBe(secondHash);
        expect(firstHash.split("$")).toHaveLength(3);
        await expect(
            verifyPassword("correct-horse-battery-staple", firstHash),
        ).resolves.toBe(true);
    });

    it("does not verify a different password", async () => {
        const hash = await hashPassword("correct-password");

        await expect(verifyPassword("incorrect-password", hash)).resolves.toBe(
            false,
        );
    });

    it.each(["", "invalid", "bcrypt$salt$hash", "scrypt$$hash"])(
        "rejects malformed stored hashes: %s",
        async (storedHash) => {
            await expect(
                verifyPassword("any-password", storedHash),
            ).resolves.toBe(false);
        },
    );
});
