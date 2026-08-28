/** Options controlling a single Git branch segment. */
export interface BranchSlugOptions {
  /** Positive maximum segment length. @defaultValue `40` */
  maxLength?: number;
  /** Text to normalize if the primary input becomes empty. */
  fallback?: string;
}

/**
 * Convert free text into one safe Git branch-path segment.
 *
 * @remarks
 * Accents are folded, unsupported runs become hyphens, and boundary hyphens
 * are removed. Passing a number as `options` is shorthand for `maxLength`.
 *
 * @param text - The text to normalize.
 * @param options - Length and fallback behaviour, or a numeric length limit.
 * @returns A lower-case ASCII segment, or an empty string if no value remains.
 * @throws `RangeError` if `maxLength` is not a positive integer.
 *
 * @example
 * ```ts
 * branchSlug("Déjà vu / shipped!", { maxLength: 24 });
 * // => "deja-vu-shipped"
 * ```
 */
export function branchSlug(text: string, options: BranchSlugOptions | number = {}): string {
  const resolved = typeof options === "number" ? { maxLength: options } : options;
  const maxLength = resolved.maxLength ?? 40;
  if (!Number.isInteger(maxLength) || maxLength < 1) throw new RangeError("maxLength must be a positive integer");
  const value = text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
  return value || (resolved.fallback ? branchSlug(resolved.fallback, { maxLength }) : "");
}

/**
 * Create a namespaced integration branch for a session.
 *
 * @param sessionName - Free text identifying the integration session.
 * @param prefix - Slash-delimited branch namespace. @defaultValue `"agent/lead"`
 * @returns A branch such as `agent/lead/design-tools`.
 *
 * @example
 * ```ts
 * integrationBranchName("Design tools");
 * // => "agent/lead/design-tools"
 * ```
 */
export function integrationBranchName(sessionName: string, prefix = "agent/lead"): string {
  return prefix.replace(/^\/+|\/+$/g, "") + "/" + branchSlug(sessionName, { fallback: "session" });
}

/**
 * Build a predictable Git branch name from a ticket and title.
 *
 * @remarks
 * The identifier is sanitized, the title is processed with {@link branchSlug},
 * and boundary slashes are removed from the prefix. Existence is not checked.
 *
 * @param ticketIdentifier - Ticket key such as `CF-123`.
 * @param ticketTitle - Free text appended as a normalized branch slug.
 * @param prefix - Branch namespace. @defaultValue `"agent"`
 * @returns A branch such as `agent/CF-123-add-search`.
 *
 * @example
 * ```ts
 * ticketBranchName("CF 123", "Add URL parser");
 * // => "agent/CF-123-add-url-parser"
 * ```
 */
export function ticketBranchName(ticketIdentifier: string, ticketTitle: string, prefix = "agent"): string {
  const identifier =
    ticketIdentifier
      .trim()
      .replace(/[^A-Za-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "ticket";
  const title = branchSlug(ticketTitle);
  return prefix.replace(/^\/+|\/+$/g, "") + "/" + identifier + (title ? "-" + title : "");
}
