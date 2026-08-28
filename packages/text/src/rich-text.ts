/** A text leaf and its supported inline formatting. */
export interface RichTextInline {
  /** Literal text content. It is always HTML-escaped while rendering. */
  text: string;
  /** Wrap the text in `strong`. */
  bold?: boolean;
  /** Wrap the text in `em`. */
  italic?: boolean;
  /** Wrap the text in `code`. */
  code?: boolean;
  /** Optional absolute HTTP or HTTPS destination. */
  link?: string;
}

/** A paragraph or heading in the compact rich-text AST. */
export interface RichTextBlock {
  /** Element family emitted for the block. */
  type: "paragraph" | "heading";
  /** Heading rank. Used only when `type` is `"heading"`. @defaultValue `2` */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Inline nodes rendered in source order. */
  children: readonly RichTextInline[];
}

/** Readonly block collection accepted by {@link richTextToHtml}. */
export type RichTextContent = readonly RichTextBlock[];

/**
 * Escape a string for safe placement in HTML text or quoted attributes.
 *
 * @param value - Untrusted text to escape.
 * @returns Text with ampersands, angle brackets, quotes, and apostrophes
 * replaced by HTML entities.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeHttpUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

/**
 * Render the package's compact rich-text AST as escaped HTML.
 *
 * @remarks
 * Text and link attributes are escaped. Only absolute HTTP and HTTPS links are
 * emitted; invalid or unsafe destinations leave the formatted text unlinked.
 * The returned HTML is safe for this constrained AST, not arbitrary HTML input.
 *
 * @param content - Paragraph and heading blocks containing inline text nodes.
 * @returns An HTML string containing the requested safe structure and styles.
 *
 * @example
 * ```ts
 * richTextToHtml([
 *   { type: "paragraph", children: [{ text: "Hello", bold: true }] },
 * ]);
 * // => "<p><strong>Hello</strong></p>"
 * ```
 */
export function richTextToHtml(content: RichTextContent): string {
  return content
    .map((block) => {
      const inner = block.children
        .map((node) => {
          let html = escapeHtml(node.text);
          if (node.code) html = "<code>" + html + "</code>";
          if (node.bold) html = "<strong>" + html + "</strong>";
          if (node.italic) html = "<em>" + html + "</em>";
          const href = node.link ? safeHttpUrl(node.link) : null;
          if (href)
            html = '<a href="' + escapeHtml(href) + '" target="_blank" rel="noopener noreferrer">' + html + "</a>";
          return html;
        })
        .join("");
      if (block.type === "heading") {
        const level = block.level ?? 2;
        return "<h" + level + ">" + inner + "</h" + level + ">";
      }
      return "<p>" + (inner || "<br>") + "</p>";
    })
    .join("");
}
