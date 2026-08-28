export interface RelevanceItem {
  /** Stable identifier used to exclude the current item. */
  id: string;
  /** Human-readable content title. */
  title: string;
  /** Optional summary included in term matching. */
  description?: string;
  /** Optional explicit tags, matched case-insensitively. */
  tags?: readonly string[];
  /** Optional content kind used for diversity boosting. */
  kind?: string;
}

export interface RankedRelevanceItem<T extends RelevanceItem> {
  item: T;
  score: number;
  matchedTags: string[];
  matchedTerms: string[];
}

const IGNORED_TERMS = new Set([
  "about",
  "across",
  "after",
  "from",
  "into",
  "more",
  "that",
  "their",
  "this",
  "through",
  "what",
  "when",
  "while",
  "with",
]);

export function searchableTerms(value: string): Set<string> {
  return new Set(
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .split(" ")
      .filter((term) => term.length > 3 && !IGNORED_TERMS.has(term)),
  );
}

/** Rank related content with explainable tag, term, and diversity signals.
 * @remarks The current item is excluded, ties preserve candidate order, and every result reports the exact tags and terms that contributed.
 * @param current - Content item that establishes the matching context.
 * @param candidates - Potential related items in stable tie-break order.
 * @param options - Result limit and scoring weights.
 * @returns Ranked candidates with integer scores and matching evidence.
 * @example
 * const related = rankRelatedContent(
 *   { id: "current", title: "Design tokens", tags: ["design"] },
 *   [{ id: "system", title: "Design systems", tags: ["design"] }],
 *   { limit: 3 },
 * );
 */
export function rankRelatedContent<T extends RelevanceItem>(
  current: RelevanceItem,
  candidates: readonly T[],
  options: {
    /** Maximum results returned. @defaultValue `3` */
    limit?: number;
    /** Points for each matching tag. @defaultValue `6` */
    tagWeight?: number;
    /** Points for each matching significant term. @defaultValue `2` */
    termWeight?: number;
    /** Points for a candidate of a different content kind. @defaultValue `1` */
    differentKindBoost?: number;
  } = {},
): RankedRelevanceItem<T>[] {
  const tags = new Set((current.tags ?? []).map((tag) => tag.toLowerCase()));
  const terms = searchableTerms([current.title, current.description ?? "", ...(current.tags ?? [])].join(" "));
  return candidates
    .filter((candidate) => candidate.id !== current.id)
    .map((item, index) => {
      const matchedTags = (item.tags ?? []).map((tag) => tag.toLowerCase()).filter((tag) => tags.has(tag));
      const matchedTerms = [
        ...searchableTerms([item.title, item.description ?? "", ...(item.tags ?? [])].join(" ")),
      ].filter((term) => terms.has(term));
      const score =
        matchedTags.length * (options.tagWeight ?? 6) +
        matchedTerms.length * (options.termWeight ?? 2) +
        (item.kind && current.kind && item.kind !== current.kind ? (options.differentKindBoost ?? 1) : 0);
      return { item, score, matchedTags, matchedTerms, index };
    })
    .sort((left, right) => right.score - left.score || left.index - right.index)
    .slice(0, options.limit ?? 3)
    .map((ranked) => ({
      item: ranked.item,
      score: ranked.score,
      matchedTags: ranked.matchedTags,
      matchedTerms: ranked.matchedTerms,
    }));
}
