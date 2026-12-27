import type { Metadata } from "next";

import { DashboardPage } from "@/features/dashboard";

// Rendered per request: the content depends on who is signed in.
export const instant = false;

export const metadata: Metadata = {
    title: "Dashboard",
};

export default DashboardPage;
