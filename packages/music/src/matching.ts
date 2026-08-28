export interface ReleaseTarget {
  title: string;
  artist?: string | null;
  year?: number | null;
}

export interface ReleaseCandidate {
  id: string;
  title: string;
  artist: string;
  year?: number | null;
}

export interface ReleaseScore {
  confidence: number;
  title: number;
  artist: number;
  year: number;
}

export interface BestReleaseMatch {
  candidate: ReleaseCandidate | null;
  score: ReleaseScore;
  status: "verified" | "unverified" | "no-match";
}

export function normalizeReleaseText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\b(deluxe|expanded|special|anniversary|remaster(?:ed)?|edition|version|bonus|reissue)\b/g, " ")
    .replace(/\(.*?\)|\[.*?\]/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Sørensen–Dice similarity over character bigrams. */
export function stringSimilarity(leftInput: string, rightInput: string): number {
  const left = normalizeReleaseText(leftInput);
  const right = normalizeReleaseText(rightInput);
  if (!left && !right) return 1;
  if (!left || !right) return 0;
  if (left === right) return 1;
  if (left.length < 2 || right.length < 2) return 0;

  const rightCounts = new Map<string, number>();
  for (let index = 0; index < right.length - 1; index += 1) {
    const gram = right.slice(index, index + 2);
    rightCounts.set(gram, (rightCounts.get(gram) ?? 0) + 1);
  }
  let intersection = 0;
  for (let index = 0; index < left.length - 1; index += 1) {
    const gram = left.slice(index, index + 2);
    const remaining = rightCounts.get(gram) ?? 0;
    if (remaining > 0) {
      intersection += 1;
      rightCounts.set(gram, remaining - 1);
    }
  }
  return (2 * intersection) / (left.length + right.length - 2);
}

function compareYear(target?: number | null, candidate?: number | null): number {
  if (target == null || candidate == null) return 0.5;
  const difference = Math.abs(target - candidate);
  return difference === 0 ? 1 : difference === 1 ? 0.6 : difference <= 2 ? 0.3 : 0;
}

export function scoreReleaseCandidate(target: ReleaseTarget, candidate: ReleaseCandidate): ReleaseScore {
  const title = stringSimilarity(target.title, candidate.title);
  const artist = target.artist ? stringSimilarity(target.artist, candidate.artist) : 0.5;
  const year = compareYear(target.year, candidate.year);
  const confidence = Math.min(1, Math.max(0, title * 0.55 + artist * 0.35 + year * 0.1));
  return { confidence, title, artist, year };
}

export function pickBestReleaseMatch(
  target: ReleaseTarget,
  candidates: readonly ReleaseCandidate[],
  options: { verifiedAt?: number; minimum?: number } = {},
): BestReleaseMatch {
  const verifiedAt = options.verifiedAt ?? 0.75;
  const minimum = options.minimum ?? 0.4;
  let candidate: ReleaseCandidate | null = null;
  let score: ReleaseScore = { confidence: 0, title: 0, artist: 0, year: 0 };

  for (const current of candidates) {
    const currentScore = scoreReleaseCandidate(target, current);
    if (currentScore.confidence > score.confidence) {
      candidate = current;
      score = currentScore;
    }
  }
  if (!candidate || score.confidence < minimum) return { candidate: null, score, status: "no-match" };
  return { candidate, score, status: score.confidence >= verifiedAt ? "verified" : "unverified" };
}
