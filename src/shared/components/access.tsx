"use client";

import { createContext, useContext, type ReactNode } from "react";

import { can, type Access, type SystemPermission } from "@/shared/lib/permissions";

// Without a provider nothing is allowed, so a missing one hides rather than shows.
const AccessContext = createContext<Access>({ superAdmin: false, keys: [] });

export function AccessProvider({ access, children }: { access: Access; children: ReactNode }) {
    return <AccessContext.Provider value={access}>{children}</AccessContext.Provider>;
}

/** Hides interface only. The server checks every operation again. */
export function useCan() {
    const access = useContext(AccessContext);
    return (...required: SystemPermission[]) => can(access, ...required);
}
