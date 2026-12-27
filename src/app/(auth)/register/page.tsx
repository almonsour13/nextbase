import type { Metadata } from "next";

import { RegisterPage } from "@/features/auth/pages/register-page";

// Rendered per request: it depends on the current request.
export const instant = false;

export const metadata: Metadata = {
    title: "Create account",
    description: "Create your Nextbase account.",
};

export default RegisterPage;
