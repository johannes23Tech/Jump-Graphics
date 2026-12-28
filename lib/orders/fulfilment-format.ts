export function remainingRevisionRounds(
  revisionsIncluded: number,
  revisionsUsed: number,
): number {
  return Math.max(0, revisionsIncluded - revisionsUsed);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
