import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
    schema: "prisma/schema.prisma",
    migrations: {
        path: "prisma/migrations",
        seed: "tsx prisma/seed.ts",
    },
    datasource: {
        // Keep client generation available before a local .env file is created.
        // Database commands should use DATABASE_URL from the developer's environment.
        url:
            process.env.DATABASE_URL ??
            "postgresql://nextbase:nextbase_dev@localhost:5433/nextbase",
    },
});
