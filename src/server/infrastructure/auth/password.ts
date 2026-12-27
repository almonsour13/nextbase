// No "server-only" marker: prisma/bootstrap-admin.ts imports this outside Next.js.

import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 64;
const SCRYPT_OPTIONS = {
    N: 16_384,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024,
};

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
    return new Promise((resolve, reject) => {
        scrypt(
            password,
            salt,
            KEY_LENGTH,
            SCRYPT_OPTIONS,
            (error, derivedKey) => {
                if (error) {
                    reject(error);
                    return;
                }

                resolve(derivedKey);
            },
        );
    });
}

export async function hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16);
    const derivedKey = await deriveKey(password, salt);

    return [
        "scrypt",
        salt.toString("base64url"),
        derivedKey.toString("base64url"),
    ].join("$");
}

export async function verifyPassword(
    password: string,
    storedHash: string,
): Promise<boolean> {
    const [algorithm, saltValue, hashValue] = storedHash.split("$");

    if (algorithm !== "scrypt" || !saltValue || !hashValue) {
        return false;
    }

    try {
        const salt = Buffer.from(saltValue, "base64url");
        const expectedHash = Buffer.from(hashValue, "base64url");

        if (salt.length !== 16 || expectedHash.length !== KEY_LENGTH) {
            return false;
        }

        const actualHash = await deriveKey(password, salt);

        return timingSafeEqual(expectedHash, actualHash);
    } catch {
        return false;
    }
}
