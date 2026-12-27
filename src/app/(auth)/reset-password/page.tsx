import { ResetPasswordPage } from "@/features/auth/pages/reset-password-page";

// Rendered per request: it depends on the current request.
export const instant = false;

export const metadata = {
    title: "Choose a new password",
    referrer: "no-referrer" as const,
};

export default ResetPasswordPage;
