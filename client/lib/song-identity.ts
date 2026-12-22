/** Search normalization only. A normalized title never establishes song identity. */
export function normalizeSongTitle(title: string): string {
  return title.trim().replace(/\s+/g, " ").toLowerCase();
}
