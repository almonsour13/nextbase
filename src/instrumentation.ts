/** Runs once when the server starts, so bad configuration fails immediately. */
export async function register() {
    if (process.env.NEXT_RUNTIME === "nodejs") {
        const { getServerEnv } = await import("@/config/env");
        getServerEnv();
    }
}
