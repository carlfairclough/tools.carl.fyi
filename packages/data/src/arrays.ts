export function moveItem<T>(items: readonly T[], fromIndex: number, toIndex: number): T[] {
  if (!Number.isInteger(fromIndex) || fromIndex < 0 || fromIndex >= items.length) throw new RangeError("fromIndex is out of range");
  if (!Number.isInteger(toIndex) || toIndex < 0 || toIndex >= items.length) throw new RangeError("toIndex is out of range");
  const result = [...items];
  const [item] = result.splice(fromIndex, 1);
  result.splice(toIndex, 0, item);
  return result;
}

export function applySavedOrder<T>(items: readonly T[], savedIds: readonly string[], getId: (item: T) => string): T[] {
  const byId = new Map(items.map((item) => [getId(item), item]));
  const result: T[] = [];
  const seen = new Set<string>();
  for (const id of savedIds) {
    const item = byId.get(id);
    if (item !== undefined && !seen.has(id)) { result.push(item); seen.add(id); }
  }
  for (const item of items) {
    const id = getId(item);
    if (!seen.has(id)) { result.push(item); seen.add(id); }
  }
  return result;
}
