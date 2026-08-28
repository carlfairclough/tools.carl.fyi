/** Options controlling {@link slugify}. */
export interface SlugifyOptions {
  /** The single character inserted between words. @defaultValue `"-"` */
  separator?: string;
  /** Maximum returned length. Must be a positive integer when supplied. */
  maxLength?: number;
  /** Value returned when the input contains no supported letters or digits. @defaultValue `"untitled"` */
  fallback?: string;
}

/**
 * Convert free text into a lower-case, URL-friendly slug.
 *
 * @remarks
 * The input is compatibility-normalized, combining marks are removed, and
 * unsupported character runs are collapsed into one separator. This utility
 * deliberately produces an ASCII slug rather than transliterating every
 * writing system.
 *
 * @param input - The title or phrase to normalize.
 * @param options - Separator, length bound, and empty-input fallback.
 * @returns The normalized slug, or the configured fallback when it is empty.
 * @throws `TypeError` if `separator` is not exactly one character.
 * @throws `RangeError` if `maxLength` is not a positive integer.
 *
 * @example
 * ```ts
 * slugify("Déjà Vu — Again!", { maxLength: 20 });
 * // => "deja-vu-again"
 * ```
 */
export function slugify(input: string, options: SlugifyOptions = {}): string {
  const separator = options.separator ?? "-";
  if (separator.length !== 1) throw new TypeError("separator must be one character");

  const escaped = separator.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  let slug = input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, separator)
    .replace(new RegExp(`${escaped}+`, "g"), separator)
    .replace(new RegExp(`^${escaped}|${escaped}$`, "g"), "");

  const maxLength = options.maxLength;
  if (maxLength !== undefined) {
    if (!Number.isInteger(maxLength) || maxLength < 1) {
      throw new RangeError("maxLength must be a positive integer");
    }
    slug = slug.slice(0, maxLength).replace(new RegExp(`${escaped}$`), "");
  }
  return slug || options.fallback || "untitled";
}

/**
 * Remove common Markdown formatting while retaining readable content.
 *
 * @remarks
 * This predictable cleanup helper handles the most common block and inline
 * markers. It is not a standards-complete CommonMark parser and does not aim
 * to reproduce the rendering semantics of every Markdown extension.
 *
 * @param markdown - The Markdown source to flatten.
 * @returns Trimmed plain text with meaningful line breaks preserved.
 *
 * @example
 * ```ts
 * markdownToText("# Hello\n\n- **One** [link](/one)");
 * // => "Hello\n\nOne link"
 * ```
 */
export function markdownToText(markdown: string): string {
  return markdown
    .replace(/\r\n/g, "\n")
    .replace(/^[ \t]*```[^\n]*$/gm, "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^[ \t]{0,3}#{1,6}[ \t]+/gm, "")
    .replace(/^[ \t]{0,3}>[ \t]?/gm, "")
    .replace(/^[ \t]{0,3}([-*_])([ \t]*\1){2,}[ \t]*$/gm, "")
    .replace(/^[ \t]*[-*+][ \t]+/gm, "")
    .replace(/^[ \t]*\d+\.[ \t]+/gm, "")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const NAMED_ENTITIES: Readonly<Record<string, string>> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  "#39": "'",
};

function decodeEntities(text: string): string {
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, entity: string) => {
    const named = NAMED_ENTITIES[entity.toLowerCase()];
    if (named !== undefined) return named;
    const numeric =
      entity[0] === "#"
        ? Number.parseInt(
            entity.slice(entity[1]?.toLowerCase() === "x" ? 2 : 1),
            entity[1]?.toLowerCase() === "x" ? 16 : 10,
          )
        : Number.NaN;
    return Number.isFinite(numeric) && numeric <= 0x10ffff ? String.fromCodePoint(numeric) : match;
  });
}

/**
 * Convert an HTML fragment or document into readable plain text.
 *
 * @remarks
 * Comments and non-content elements such as `script`, `style`, `noscript`, and
 * `head` are removed. Common block elements become line boundaries and named
 * or numeric entities are decoded. This is a text extractor, not an HTML
 * sanitizer and not a replacement for a browser-grade HTML parser.
 *
 * @param html - The HTML source to extract text from.
 * @returns Trimmed plain text with useful paragraph and list boundaries.
 *
 * @example
 * ```ts
 * htmlToText("<h1>Hello</h1><p>One <b>thing</b>.</p>");
 * // => "Hello\nOne thing."
 * ```
 */
export function htmlToText(html: string): string {
  let text = html.replace(/\r\n/g, "\n");
  text = text
    .replace(/<(script|style|noscript|head)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<li\b[^>]*>/gi, "\n- ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|section|article|header|footer|li|ul|ol|h[1-6]|tr|table)>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  return decodeEntities(text)
    .split("\n")
    .map((line) =>
      line
        .replace(/[ \t\f\v]+/g, " ")
        .replace(/ +([.,;:!?)])/g, "$1")
        .trim(),
    )
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
