import { defineConfig, devices } from "@playwright/test";

// Must match AUTH_URL and APP_URL, or cookies and reset links use another host.
const baseURL = "http://localhost:3000";

export default defineConfig({
    testDir: "./tests/e2e",
    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 1 : undefined,
    reporter: "list",
    use: {
        baseURL,
        trace: "retain-on-failure",
        screenshot: "only-on-failure",
    },
    projects: [
        {
            name: "chromium",
            use: { ...devices["Desktop Chrome"] },
        },
    ],
    webServer: {
        command: "pnpm dev",
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
        env: {
            APP_URL: baseURL,
            AUTH_URL: baseURL,
            AUTH_SECRET:
                process.env.AUTH_SECRET ??
                "nextbase-playwright-test-secret-change-before-deployment",
            DATABASE_URL:
                process.env.DATABASE_URL ??
                "postgresql://nextbase:nextbase_dev@127.0.0.1:5433/nextbase",
        },
    },
});
