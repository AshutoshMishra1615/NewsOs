"use client";

import { useSession } from "next-auth/react";
import { checkPermission, Action } from "@/lib/permissions";

export function usePermissions() {
  const { data: session, status } = useSession();

  const can = (action: Action) => {
    return checkPermission(session, action);
  };

  const role = session?.user ? (session.user as any).role : null;

  return {
    can,
    role,
    isLoading: status === "loading",
    isAuthenticated: status === "authenticated",
  };
}
