/**
 * Move one item to another index without mutating the source array.
 *
 * @remarks
 * Both indices address the original array bounds. The selected item is removed
 * and inserted at the destination in a shallow copy; item identities are retained.
 *
 * @param items - The source items to copy and reorder.
 * @param fromIndex - The zero-based index of the item to move.
 * @param toIndex - The zero-based destination index.
 * @returns A newly allocated array with the requested order.
 * @throws `RangeError` when either index is not an integer or is out of range.
 *
 * @example
 * ```ts
 * moveItem(["a", "b", "c"], 0, 2);
 * // => ["b", "c", "a"]
 * ```
 */
export function moveItem<T>(items: readonly T[], fromIndex: number, toIndex: number): T[] {
  if (!Number.isInteger(fromIndex) || fromIndex < 0 || fromIndex >= items.length)
    throw new RangeError("fromIndex is out of range");
  if (!Number.isInteger(toIndex) || toIndex < 0 || toIndex >= items.length)
    throw new RangeError("toIndex is out of range");
  const result = [...items];
  const [item] = result.splice(fromIndex, 1);
  result.splice(toIndex, 0, item);
  return result;
}

/**
 * Reapply a stored identifier order and append previously unseen items.
 *
 * @remarks
 * Unknown and repeated saved identifiers are ignored. Items absent from the
 * saved order retain their current relative order. Identifiers should be unique;
 * when they are not, the lookup keeps the last matching item and the result
 * contains one item per identifier.
 *
 * @param items - The current collection of items.
 * @param savedIds - Identifiers in the preferred persisted order.
 * @param getId - Returns the stable identifier for an item.
 * @returns A new array containing known saved items first, then unsaved items.
 *
 * @example
 * ```ts
 * applySavedOrder(["a", "b", "c"], ["c", "a"], (item) => item);
 * // => ["c", "a", "b"]
 * ```
 */
export function applySavedOrder<T>(items: readonly T[], savedIds: readonly string[], getId: (item: T) => string): T[] {
  const byId = new Map(items.map((item) => [getId(item), item]));
  const result: T[] = [];
  const seen = new Set<string>();
  for (const id of savedIds) {
    const item = byId.get(id);
    if (item !== undefined && !seen.has(id)) {
      result.push(item);
      seen.add(id);
    }
  }
  for (const item of items) {
    const id = getId(item);
    if (!seen.has(id)) {
      result.push(item);
      seen.add(id);
    }
  }
  return result;
}
