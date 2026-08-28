export interface Keyword {
  key: string;
  display: string;
  weight: number;
}

export interface KeywordCoverageAnalysis {
  coveragePercent: number;
  covered: Keyword[];
  missing: Keyword[];
  keywords: Keyword[];
  summary: string;
}

export interface KeywordCoverageOptions {
  /** Maximum number of terms and phrases to retain. @defaultValue `25` */
  maxKeywords?: number;
  /** Multiplier applied to recurring two-word phrases. @defaultValue `2` */
  phraseWeight?: number;
  /** Additional case-insensitive words to exclude. @defaultValue `[]` */
  extraStopwords?: Iterable<string>;
}

interface Token {
  display: string;
  key: string;
}

type Candidate = Keyword;

const TOKEN = /[A-Za-z0-9][A-Za-z0-9+#./-]*/g;
const STOPWORDS = new Set([
  "a",
  "about",
  "all",
  "also",
  "an",
  "and",
  "any",
  "are",
  "as",
  "at",
  "be",
  "been",
  "but",
  "by",
  "can",
  "could",
  "do",
  "does",
  "for",
  "from",
  "had",
  "has",
  "have",
  "having",
  "help",
  "in",
  "including",
  "is",
  "it",
  "its",
  "may",
  "more",
  "must",
  "need",
  "new",
  "not",
  "of",
  "on",
  "or",
  "our",
  "per",
  "plus",
  "that",
  "the",
  "their",
  "they",
  "this",
  "to",
  "use",
  "used",
  "using",
  "was",
  "we",
  "well",
  "were",
  "what",
  "when",
  "where",
  "which",
  "who",
  "will",
  "with",
  "would",
  "you",
  "your",
]);

export function tokenizeForCoverage(text: string): Token[] {
  return (text.match(TOKEN) ?? []).flatMap((raw) => {
    const display = raw.replace(/[./-]+$/, "");
    return display ? [{ display, key: display.toLowerCase() }] : [];
  });
}

/** Extract weighted keywords and recurring phrases from reference text.
 * @remarks Comparison is case-insensitive, common stopwords and standalone numbers are removed, and recurring phrases replace their component words.
 * @param referenceText - Source text from which keywords are derived.
 * @param options - Result limit, phrase weighting, and extra stopwords.
 * @returns Keywords sorted by descending weight and then alphabetically.
 * @example
 * const keywords = extractKeywords("Design tokens make design systems consistent.", { maxKeywords: 10 });
 */
export function extractKeywords(referenceText: string, options: KeywordCoverageOptions = {}): Keyword[] {
  const maxKeywords = Math.max(1, Math.round(options.maxKeywords ?? 25));
  const phraseWeight = Math.max(1, options.phraseWeight ?? 2);
  const stopwords = new Set(STOPWORDS);
  for (const word of options.extraStopwords ?? []) stopwords.add(word.toLowerCase());
  const tokens = tokenizeForCoverage(referenceText);
  const words = new Map<string, Candidate>();
  const phrases = new Map<string, Candidate>();
  const content = (token: Token) => token.key.length >= 2 && !stopwords.has(token.key) && !/^\d+$/.test(token.key);

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (!content(token)) continue;
    const word = words.get(token.key);
    if (word) word.weight += 1;
    else words.set(token.key, { key: token.key, display: token.display, weight: 1 });

    const next = tokens[index + 1];
    if (next && content(next) && next.key !== token.key) {
      const key = `${token.key} ${next.key}`;
      const phrase = phrases.get(key);
      if (phrase) phrase.weight += 1;
      else phrases.set(key, { key, display: `${token.display} ${next.display}`, weight: 1 });
    }
  }

  const recurringPhrases = [...phrases.values()].filter((item) => item.weight >= 2);
  const coveredWords = new Set(recurringPhrases.flatMap((item) => item.key.split(" ")));
  return [
    ...recurringPhrases.map((item) => ({ ...item, weight: item.weight * phraseWeight })),
    ...[...words.values()].filter((item) => !coveredWords.has(item.key)),
  ]
    .sort((left, right) => right.weight - left.weight || left.key.localeCompare(right.key))
    .slice(0, maxKeywords);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Measure how many extracted reference keywords appear in comparison text.
 * @remarks Phrases require adjacent tokens while single words require exact token coverage. An empty keyword set reports 100% coverage.
 * @param referenceText - Text that defines the important terms.
 * @param comparisonText - Text checked for keyword coverage.
 * @param options - Extraction limit, phrase weighting, and extra stopwords.
 * @returns Coverage percentage, covered and missing keywords, the full keyword set, and a readable summary.
 * @example
 * const analysis = analyzeKeywordCoverage(
 *   "Design tokens support consistent interfaces.",
 *   "Use design tokens across the interface.",
 * );
 */
export function analyzeKeywordCoverage(
  referenceText: string,
  comparisonText: string,
  options: KeywordCoverageOptions = {},
): KeywordCoverageAnalysis {
  const keywords = extractKeywords(referenceText, options);
  const comparisonTokens = tokenizeForCoverage(comparisonText).map((token) => token.key);
  const tokenSet = new Set(comparisonTokens);
  const joined = ` ${comparisonTokens.join(" ")} `;
  const covered: Keyword[] = [];
  const missing: Keyword[] = [];

  for (const keyword of keywords) {
    const present = keyword.key.includes(" ")
      ? new RegExp(` ${escapeRegExp(keyword.key)} `).test(joined)
      : tokenSet.has(keyword.key);
    (present ? covered : missing).push(keyword);
  }

  const coveragePercent = keywords.length === 0 ? 100 : Math.round((covered.length / keywords.length) * 100);
  const named = missing.slice(0, 5).map((keyword) => keyword.display);
  const overflow = Math.max(0, missing.length - named.length);
  const summary =
    keywords.length === 0
      ? "No distinct keywords found in the reference text."
      : missing.length === 0
        ? `${coveragePercent}% keyword coverage — all ${keywords.length} key terms appear in the comparison text.`
        : `${coveragePercent}% keyword coverage — missing ${missing.length} of ${keywords.length}: ${named.join(", ")}${overflow ? ` +${overflow} more` : ""}.`;

  return { coveragePercent, covered, missing, keywords, summary };
}
