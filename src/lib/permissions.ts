import { UserRole } from "@prisma/client";
import { Session } from "next-auth";

export type Action = 
  | "article:submit"
  | "article:approve"
  | "article:publish"
  | "article:archive"
  | "ad:create"
  | "ad:manage"
  | "edition:lock"
  | "edition:manage"
  | "studio:access"
  | "user:invite"
  | "admin:access";

type RolePermissions = {
  [key in UserRole]: Action[];
};

const permissions: RolePermissions = {
  ADMIN: [
    "article:submit", "article:approve", "article:publish", "article:archive",
    "ad:create", "ad:manage",
    "edition:lock", "edition:manage",
    "studio:access",
    "user:invite",
    "admin:access"
  ],
  EDITOR: [
    "article:submit", "article:approve", "article:publish", "article:archive",
    "ad:manage",
    "edition:lock", "edition:manage",
    "studio:access"
  ],
  REPORTER: [
    "article:submit"
  ],
  LAYOUT_DESIGNER: [
    "studio:access"
  ],
  ADVERTISER: [
    "ad:create"
  ]
};

export function checkPermission(session: Session | null, action: Action): boolean {
  if (!session?.user) return false;
  
  const role = (session.user as any).role as UserRole;
  if (!role) return false;

  const rolePerms = permissions[role] || [];
  return rolePerms.includes(action);
}

export function assertPermission(session: Session | null, action: Action) {
  if (!checkPermission(session, action)) {
    throw new Error(`Unauthorized: Missing permission for action '${action}'`);
  }
}
