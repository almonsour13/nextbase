import { describe, expect, it } from "vitest";

import { loginSchema } from "@/shared/lib/validation";

import { registerSchema } from "./auth.schema";

describe("loginSchema", () => {
    it("trims and validates an email address", () => {
        expect(
            loginSchema.parse({
                email: "  person@example.com  ",
                password: "secret",
            }),
        ).toEqual({ email: "person@example.com", password: "secret" });
    });

    it("rejects malformed email addresses and empty passwords", () => {
        expect(
            loginSchema.safeParse({ email: "not-an-email", password: "" })
                .success,
        ).toBe(false);
    });

    it("rejects passwords longer than the supported limit", () => {
        expect(
            loginSchema.safeParse({
                email: "person@example.com",
                password: "p".repeat(129),
            }).success,
        ).toBe(false);
    });
});

describe("registerSchema", () => {
    const validInput = {
        name: "Taylor User",
        email: "taylor@example.com",
        password: "secure-pass-123",
        confirmPassword: "secure-pass-123",
    };

    it("accepts valid registration details", () => {
        expect(registerSchema.safeParse(validInput).success).toBe(true);
    });

    it("rejects passwords that do not match", () => {
        const result = registerSchema.safeParse({
            ...validInput,
            confirmPassword: "different-password",
        });

        expect(result.success).toBe(false);
        if (!result.success) {
            expect(result.error.issues[0]?.path).toEqual(["confirmPassword"]);
        }
    });

    it("rejects names shorter than two characters", () => {
        expect(
            registerSchema.safeParse({ ...validInput, name: "A" }).success,
        ).toBe(false);
    });
});
