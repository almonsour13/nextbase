export const appConfig = {
    name: process.env.NEXT_PUBLIC_APP_NAME ?? "Nextbase",
    description: "A reusable full-stack application foundation.",
    url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
    supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL,
} as const;
