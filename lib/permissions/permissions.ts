export const ROLES = ["customer", "designer", "admin", "owner"] as const;

export type Role = (typeof ROLES)[number];

export const PERMISSIONS = {
  PAYMENTS_VERIFY: "payments.verify",
  ORDERS_MANAGE: "orders.manage",
  DESIGNERS_MANAGE: "designers.manage",
  SERVICES_MANAGE: "services.manage",
  BILLING_MANAGE: "billing.manage",
  SETTINGS_MANAGE: "settings.manage",
  AUDIT_READ: "audit.read",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ALL_PERMISSIONS = [
  PERMISSIONS.PAYMENTS_VERIFY,
  PERMISSIONS.ORDERS_MANAGE,
  PERMISSIONS.DESIGNERS_MANAGE,
  PERMISSIONS.SERVICES_MANAGE,
  PERMISSIONS.BILLING_MANAGE,
  PERMISSIONS.SETTINGS_MANAGE,
  PERMISSIONS.AUDIT_READ,
] as const;

/**
 * Coarse role-to-permission mapping. The database remains the source of truth
 * for authorization; server code re-checks these permissions as defense in
 * depth.
 */
export const ROLE_PERMISSIONS: Readonly<Record<Role, readonly Permission[]>> = {
  customer: [],
  designer: [],
  admin: [
    PERMISSIONS.PAYMENTS_VERIFY,
    PERMISSIONS.ORDERS_MANAGE,
    PERMISSIONS.DESIGNERS_MANAGE,
    PERMISSIONS.SERVICES_MANAGE,
    PERMISSIONS.AUDIT_READ,
  ],
  owner: ALL_PERMISSIONS,
};

export function hasPermission(
  role: Role,
  permission: Permission,
): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function isRole(value: unknown): value is Role {
  return (
    typeof value === "string" && (ROLES as readonly string[]).includes(value)
  );
}
