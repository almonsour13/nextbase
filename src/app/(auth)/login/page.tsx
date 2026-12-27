import type { Metadata } from "next";

import { LoginPage } from "@/features/auth/pages/login-page";

// Rendered per request: it depends on the current request.
export const instant = false;

export const metadata: Metadata = {
    title: "Sign in",
    description: "Sign in to your account.",
};

export default LoginPage;
