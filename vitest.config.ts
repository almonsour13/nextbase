import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            "@/components/shared": fileURLToPath(
                new URL("./src/shared/components", import.meta.url),
            ),
            "@/components/ui": fileURLToPath(
                new URL("./src/shared/components/ui", import.meta.url),
            ),
            "@/lib": fileURLToPath(new URL("./src/shared/lib", import.meta.url)),
            "@/types": fileURLToPath(
                new URL("./src/shared/types", import.meta.url),
            ),
            "@": fileURLToPath(new URL("./src", import.meta.url)),
            "server-only": fileURLToPath(
                new URL("./tests/mocks/server-only.ts", import.meta.url),
            ),
        },
    },
    test: {
        environment: "node",
        setupFiles: ["./vitest.setup.ts"],
        include: ["src/**/*.test.{ts,tsx}"],
        restoreMocks: true,
        clearMocks: true,
    },
});
