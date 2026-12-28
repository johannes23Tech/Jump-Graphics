import "server-only";

import type { User } from "@supabase/supabase-js";

import { requireUser } from "@/lib/auth/require-user";
import {
  hasPermission,
  isRole,
  type Permission,
  type Role,
} from "@/lib/permissions/permissions";
import { createClient } from "@/lib/supabase/server";

export class AuthorizationError extends Error {
  readonly status = 403;

  constructor(
    message = "You do not have permission to perform this action.",
  ) {
    super(message);
    this.name = "AuthorizationError";
  }
}

async function getAuthenticatedUserWithRoles(): Promise<{
  user: User;
  roles: Role[];
}> {
  const user = await requireUser();
  const supabase = await createClient();

  // These are user-scoped reads. RLS permits a user to read only their own
  // user_roles rows, and roles are readable by authenticated users.
  const { data: assignments, error: assignmentsError } = await supabase
    .from("user_roles")
    .select("role_id")
    .eq("user_id", user.id);

  if (assignmentsError) {
    throw new Error(
      `Failed to load role assignments: ${assignmentsError.message}`,
    );
  }

  const roleIds = [
    ...new Set(
      ((assignments ?? []) as Array<{ role_id: number }>).map(
        (row) => row.role_id,
      ),
    ),
  ];

  if (roleIds.length === 0) {
    return { user, roles: [] };
  }

  const { data: roleRows, error: rolesError } = await supabase
    .from("roles")
    .select("code")
    .in("id", roleIds);

  if (rolesError) {
    throw new Error(`Failed to load roles: ${rolesError.message}`);
  }

  const roles = ((roleRows ?? []) as Array<{ code: unknown }>)
    .map((row) => row.code)
    .filter(isRole);

  return { user, roles };
}

/**
 * Requires an authenticated user with at least one of the allowed roles.
 * Throws AuthorizationError when the role check fails.
 */
export async function requireRole(
  allowedRoles: readonly Role[],
): Promise<User> {
  const { user, roles } = await getAuthenticatedUserWithRoles();

  const isAllowed = roles.some((role) => allowedRoles.includes(role));

  if (!isAllowed) {
    throw new AuthorizationError();
  }

  return user;
}

/**
 * Requires an authenticated user whose roles grant the given permission.
 * Throws AuthorizationError when the permission is absent.
 */
export async function requirePermission(
  permission: Permission,
): Promise<User> {
  const { user, roles } = await getAuthenticatedUserWithRoles();

  const isAllowed = roles.some((role) => hasPermission(role, permission));

  if (!isAllowed) {
    throw new AuthorizationError();
  }

  return user;
}
