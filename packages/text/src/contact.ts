/**
 * Check whether a value has a plausible email-address shape.
 *
 * @remarks
 * This is intentionally a lightweight UI validation check. It does not prove
 * that the mailbox exists and should not replace an address-confirmation flow.
 *
 * @param value - The unknown value to inspect.
 * @returns `true` when the value is a string with a plausible local part, `@`,
 * and dotted domain.
 *
 * @example
 * ```ts
 * isLikelyEmail("carl@example.com"); // true
 * ```
 */
export function isLikelyEmail(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

/** Options controlling mention recognition in {@link extractMentions}. */
export interface MentionOptions {
  /** Single character placed before each mention. @defaultValue `"@"` */
  prefix?: string;
  /** Allow dots inside mention names. @defaultValue `false` */
  allowDots?: boolean;
  /** Preserve case and deduplicate case-sensitively. @defaultValue `false` */
  caseSensitive?: boolean;
}

/**
 * Extract unique mention names in their first-seen order.
 *
 * @remarks
 * A mention must begin at the start of the input or immediately after
 * whitespace. Names are lower-cased and deduplicated by default. Returned
 * values do not include the prefix.
 *
 * @param text - The text to scan.
 * @param options - Prefix and name-matching behaviour.
 * @returns Mention names in their first-seen order.
 * @throws `TypeError` if `prefix` is not exactly one character.
 *
 * @example
 * ```ts
 * extractMentions("Hello \u0040Ada and \u0040grace_hopper, then \u0040ada");
 * // => ["ada", "grace_hopper"]
 * ```
 */
export function extractMentions(text: string, options: MentionOptions = {}): string[] {
  const prefix = options.prefix ?? "@";
  if (prefix.length !== 1) throw new TypeError("prefix must be one character");
  const escaped = prefix.replace(/[\^$.*+?(){}|[\]\\]/g, "\\$&");
  const body = options.allowDots
    ? "[A-Za-z0-9_](?:[A-Za-z0-9_.-]*[A-Za-z0-9_])?"
    : "[A-Za-z0-9_](?:[A-Za-z0-9_-]*[A-Za-z0-9_])?";
  const matches = text.matchAll(new RegExp("(^|\\s)" + escaped + "(" + body + ")", "g"));
  const seen = new Set<string>();
  const result: string[] = [];
  for (const match of matches) {
    const value = options.caseSensitive ? match[2] : match[2].toLowerCase();
    if (!seen.has(value)) {
      seen.add(value);
      result.push(value);
    }
  }
  return result;
}
