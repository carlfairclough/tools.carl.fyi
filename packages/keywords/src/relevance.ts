export interface RelevanceItem {
  id: string;
  title: string;
  description?: string;
  tags?: readonly string[];
  kind?: string;
}

export interface RankedRelevanceItem<T extends RelevanceItem> {
  item: T;
  score: number;
  matchedTags: string[];
  matchedTerms: string[];
}

const IGNORED_TERMS = new Set(["about", "across", "after", "from", "into", "more", "that", "their", "this", "through", "what", "when", "while", "with"]);

export function searchableTerms(value: string): Set<string> {
  return new Set(value.toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ").filter((term) => term.length > 3 && !IGNORED_TERMS.has(term)));
}

export function rankRelatedContent<T extends RelevanceItem>(
  current: RelevanceItem,
  candidates: readonly T[],
  options: { limit?: number; tagWeight?: number; termWeight?: number; differentKindBoost?: number } = {},
): RankedRelevanceItem<T>[] {
  const tags = new Set((current.tags ?? []).map((tag) => tag.toLowerCase()));
  const terms = searchableTerms([current.title, current.description ?? "", ...(current.tags ?? [])].join(" "));
  return candidates
    .filter((candidate) => candidate.id !== current.id)
    .map((item, index) => {
      const matchedTags = (item.tags ?? []).map((tag) => tag.toLowerCase()).filter((tag) => tags.has(tag));
      const matchedTerms = [...searchableTerms([item.title, item.description ?? "", ...(item.tags ?? [])].join(" "))].filter((term) => terms.has(term));
      const score = matchedTags.length * (options.tagWeight ?? 6) + matchedTerms.length * (options.termWeight ?? 2) + (item.kind && current.kind && item.kind !== current.kind ? options.differentKindBoost ?? 1 : 0);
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
