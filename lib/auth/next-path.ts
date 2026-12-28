/**
 * Returns a safe same-origin redirect path, or the fallback when the input is
 * missing, external, or protocol-relative.
 */
export function safeNextPath(value: unknown, fallback = "/account"): string {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.startsWith("/\\")
  ) {
    return fallback;
  }

  return value;
}
