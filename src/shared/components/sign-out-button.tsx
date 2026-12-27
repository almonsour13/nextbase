"use client";

import type { ComponentProps } from "react";

import { Button } from "@/shared/components/ui/button";
import { getQueryClient } from "@/shared/lib/query-client";

/** Submit button for the sign-out form that also drops cached account data. */
export function SignOutButton(props: ComponentProps<typeof Button>) {
    return (
        <Button {...props} type="submit" onClick={() => getQueryClient().clear()}>
            Sign out
        </Button>
    );
}
