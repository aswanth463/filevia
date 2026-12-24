const recentIds: string[] = [];

export function markDocumentViewed(id: string): void {
  const existingIndex = recentIds.indexOf(id);
  if (existingIndex !== -1) {
    recentIds.splice(existingIndex, 1);
  }
  recentIds.unshift(id);
}

export function sortByRecentlyViewed<T extends { id: string }>(items: T[]): T[] {
  if (recentIds.length === 0) return items;
  return [...items].sort((a, b) => {
    const idxA = recentIds.indexOf(a.id);
    const idxB = recentIds.indexOf(b.id);
    if (idxA === -1 && idxB === -1) return 0;
    if (idxA === -1) return 1;
    if (idxB === -1) return -1;
    return idxA - idxB;
  });
}
