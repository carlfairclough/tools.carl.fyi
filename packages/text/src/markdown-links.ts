/** Location and label of a bare bracket note link. */
export interface MarkdownNoteLink {
  /** Inclusive start offset of the label inside the brackets. */
  from: number;
  /** Exclusive end offset of the label inside the brackets. */
  to: number;
  /** Unescaped link label and note target. */
  text: string;
}

function isEscaped(value: string, index: number): boolean {
  let slashes = 0;
  for (let cursor = index - 1; cursor >= 0 && value[cursor] === "\\"; cursor -= 1) slashes += 1;
  return slashes % 2 === 1;
}

/**
 * Find bare bracket note links while ignoring code, images, and standard links.
 *
 * @remarks
 * Inline code and fenced code blocks are skipped, as are escaped brackets,
 * image syntax, inline destinations, reference definitions, and empty labels.
 * Offsets refer to the original string.
 *
 * @param content - Markdown content to scan.
 * @returns Note-link locations in source order.
 *
 * @example
 * ```ts
 * findMarkdownNoteLinks("See [notes/plan] and [site](https://example.com)");
 * // => [{ from: 5, to: 15, text: "notes/plan" }]
 * ```
 */
export function findMarkdownNoteLinks(content: string): MarkdownNoteLink[] {
  const links: MarkdownNoteLink[] = [];
  let fence: { marker: string; length: number } | null = null;
  let offset = 0;
  for (const lineWithBreak of content.match(/.*(?:\r?\n|$)/g) ?? []) {
    if (!lineWithBreak) continue;
    const line = lineWithBreak.replace(/\r?\n$/, "");
    const fenceMatch = /^\s*(`{3,}|~{3,})/.exec(line);
    if (fenceMatch) {
      const marker = fenceMatch[1][0];
      if (!fence) fence = { marker, length: fenceMatch[1].length };
      else if (fence.marker === marker && fenceMatch[1].length >= fence.length) fence = null;
      offset += lineWithBreak.length;
      continue;
    }
    if (fence) {
      offset += lineWithBreak.length;
      continue;
    }
    let inlineTicks = 0;
    for (let index = 0; index < line.length; index += 1) {
      if (line[index] === "`" && !isEscaped(line, index)) {
        let ticks = 1;
        while (line[index + ticks] === "`") ticks += 1;
        if (!inlineTicks) inlineTicks = ticks;
        else if (ticks === inlineTicks) inlineTicks = 0;
        index += ticks - 1;
        continue;
      }
      if (inlineTicks || line[index] !== "[" || isEscaped(line, index) || line[index - 1] === "!") continue;
      let close = index + 1;
      while (close < line.length && (line[close] !== "]" || isEscaped(line, close))) {
        if (line[close] === "[") break;
        close += 1;
      }
      if (close >= line.length || line[close] !== "]") continue;
      const text = line.slice(index + 1, close);
      let after = close + 1;
      while (/\s/.test(line[after] ?? "")) after += 1;
      const immediate = line[close + 1] ?? "";
      if (!text.trim() || immediate === "(" || immediate === "[" || line[after] === ":") {
        index = close;
        continue;
      }
      links.push({ from: offset + index + 1, to: offset + close, text });
      index = close;
    }
    offset += lineWithBreak.length;
  }
  return links;
}

/** Result returned by Markdown note-link rewrite operations. */
export interface MarkdownRewriteResult {
  /** Rewritten Markdown, or the original string when unchanged. */
  value: string;
  /** Whether at least one link label changed. */
  changed: boolean;
  /** Number of link labels replaced. */
  replacements: number;
}

/**
 * Rewrite bare note-link targets selected by a callback.
 *
 * @param content - Markdown containing potential note links.
 * @param mapTarget - Maps each note target to a replacement or `null` to skip.
 * @returns Rewritten content and change metadata.
 *
 * @example
 * ```ts
 * rewriteMarkdownNoteLinks("See [old]", (target) => target === "old" ? "new" : null);
 * // => { value: "See [new]", changed: true, replacements: 1 }
 * ```
 */
export function rewriteMarkdownNoteLinks(
  content: string,
  mapTarget: (linkText: string) => string | null,
): MarkdownRewriteResult {
  let value = "";
  let consumed = 0;
  let replacements = 0;
  for (const link of findMarkdownNoteLinks(content)) {
    const next = mapTarget(link.text);
    if (next === null || next === link.text) continue;
    value += content.slice(consumed, link.from) + next;
    consumed = link.to;
    replacements += 1;
  }
  return replacements
    ? { value: value + content.slice(consumed), changed: true, replacements }
    : { value: content, changed: false, replacements: 0 };
}

/**
 * Rename bare Markdown note links by file or folder path.
 *
 * @remarks
 * `.md` extensions are ignored for matching. File mode rewrites exact targets;
 * folder mode rewrites descendants beginning with the source folder.
 *
 * @param content - Markdown containing bracket-style note links.
 * @param fromPath - Existing note or folder path, optionally ending in `.md`.
 * @param toPath - Replacement note or folder path, optionally ending in `.md`.
 * @param isFolder - Whether to rewrite descendant paths. @defaultValue `false`
 * @returns Rewritten content and change metadata.
 *
 * @example
 * ```ts
 * renameMarkdownNoteLinks("See [notes/old]", "notes/old.md", "notes/new.md");
 * // => { value: "See [notes/new]", changed: true, replacements: 1 }
 * ```
 */
export function renameMarkdownNoteLinks(
  content: string,
  fromPath: string,
  toPath: string,
  isFolder = false,
): MarkdownRewriteResult {
  const from = fromPath.replace(/\.md$/i, "");
  const to = toPath.replace(/\.md$/i, "");
  const prefix = from + "/";
  return rewriteMarkdownNoteLinks(content, (text) => {
    if (isFolder && text.startsWith(prefix)) return to + text.slice(from.length);
    return !isFolder && text === from ? to : null;
  });
}
