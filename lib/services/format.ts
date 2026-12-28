/**
 * Deterministic ZAR formatting (e.g. R1,499.00) so server and client renders
 * always produce identical strings.
 */
export function formatZar(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const absolute = Math.abs(cents);
  const rands = Math.floor(absolute / 100);
  const rest = String(absolute % 100).padStart(2, "0");
  const grouped = String(rands).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return `${sign}R${grouped}.${rest}`;
}

export function formatRevisions(count: number): string {
  if (count === 0) {
    return "No revisions included";
  }

  return count === 1 ? "1 revision included" : `${count} revisions included`;
}
