/** Options controlling portable filename generation. */
export interface SanitizeFileNameOptions {
  /** Text used for invalid characters and whitespace. @defaultValue `"-"` */
  replacement?: string;
  /** Maximum number of UTF-16 code units retained. @defaultValue `255` */
  maxLength?: number;
  /** Name used when sanitization removes all content. @defaultValue `"untitled"` */
  fallback?: string;
}

/** Options controlling relative-path validation. */
export interface SafeRelativePathOptions {
  /** Whether dot-prefixed path segments are accepted. @defaultValue `false` */
  allowHidden?: boolean;
}

const INVALID_FILE_NAME_CHARACTERS = new Set('<>:"/\\|?*');

/**
 * Turn an untrusted display name into a portable filename.
 *
 * @remarks
 * Normalizes Unicode, replaces control and Windows-reserved characters,
 * protects reserved device names, and removes trailing path separators, dots,
 * and spaces. The function returns a name only: it never creates directories
 * or writes files.
 *
 * @param input - The proposed filename without trusted path segments.
 * @param options - Replacement, length, and fallback behaviour.
 * @returns A non-empty portable filename unless an empty fallback is explicit.
 * @throws `TypeError` if `replacement` contains a slash, backslash, or null.
 *
 * @example
 * ```ts
 * sanitizeFileName("Q3/Q4: final?.pdf");
 * // => "Q3-Q4-final-.pdf"
 * ```
 */
export function sanitizeFileName(input: string, options: SanitizeFileNameOptions = {}): string {
  const replacement = options.replacement ?? "-";
  const maxLength = options.maxLength ?? 255;
  if (replacement.includes("\\") || replacement.includes("/") || replacement.includes("\0")) {
    throw new TypeError("replacement cannot contain path separators");
  }
  const normalizedInput = input
    .normalize("NFKC")
    .trim()
    .replace(/[\\/]+$/g, "");
  let value = Array.from(normalizedInput, (character) => {
    const codePoint = character.codePointAt(0) ?? 0;
    return INVALID_FILE_NAME_CHARACTERS.has(character) || codePoint <= 0x1f ? replacement : character;
  }).join("");
  value = value.replace(/\s+/g, replacement);
  if (replacement) value = value.replace(new RegExp(`${escapeRegExp(replacement)}+`, "g"), replacement);
  value = value.replace(/[. ]+$/g, "").trim();
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(value)) value = `_${value}`;
  value = value.slice(0, maxLength).replace(/[. ]+$/g, "");
  return value || options.fallback || "untitled";
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Determine whether a string is a traversal-free relative path.
 *
 * @remarks
 * Absolute paths, drive prefixes, backslashes, null bytes, empty segments,
 * `.` and `..` are rejected. Hidden segments are rejected unless explicitly
 * allowed. Filesystem callers should still resolve and constrain the final
 * target at the I/O boundary.
 *
 * @param input - The candidate path.
 * @param options - Set `allowHidden` to accept dot-prefixed segments.
 * @returns Whether every path segment satisfies the relative-path rules.
 *
 * @example
 * ```ts
 * isSafeRelativePath("notes/plan.md"); // true
 * isSafeRelativePath("../secrets.txt"); // false
 * ```
 */
export function isSafeRelativePath(input: string, options: SafeRelativePathOptions = {}): boolean {
  if (!input || input.includes("\\") || input.includes("\0") || input.startsWith("/") || /^[A-Za-z]:/.test(input))
    return false;
  const segments = input.split("/");
  return segments.every(
    (segment) =>
      segment.length > 0 && segment !== "." && segment !== ".." && (options.allowHidden || !segment.startsWith(".")),
  );
}

/**
 * Return a trimmed relative path when safe, or `null` otherwise.
 *
 * @remarks
 * This applies the same shape checks as {@link isSafeRelativePath} after
 * trimming surrounding whitespace. It does not resolve the path or prove
 * containment inside a filesystem root.
 *
 * @param input - The candidate relative path.
 * @param options - Set `allowHidden` to accept dot-prefixed segments.
 * @returns The trimmed path when {@link isSafeRelativePath} accepts it;
 * otherwise `null`.
 *
 * @example
 * ```ts
 * safeRelativePath(" notes/plan.md ");
 * // => "notes/plan.md"
 * ```
 */
export function safeRelativePath(input: string, options: SafeRelativePathOptions = {}): string | null {
  const value = input.trim();
  return isSafeRelativePath(value, options) ? value : null;
}

/**
 * Join safe path fragments while preserving an optional URL-style protocol.
 *
 * @remarks
 * Boundary slashes are removed before joining. After an optional `scheme://`
 * prefix is removed, the result must pass {@link isSafeRelativePath}. Dot
 * segments are rejected rather than resolved.
 *
 * @param parentPath - The parent path or protocol-prefixed base.
 * @param name - The child name or path fragment.
 * @returns The normalized joined path with its protocol prefix preserved.
 * @throws `TypeError` if the joined value is not a safe relative path.
 *
 * @example
 * ```ts
 * joinPath("https://example.com/projects/", "/tools.md/");
 * // => "https://example.com/projects/tools.md"
 * ```
 */
export function joinPath(parentPath: string, name: string): string {
  const protocolOnly = /^[A-Za-z][A-Za-z\d+.-]*:\/\/$/;
  const trimBoundarySlashes = (value: string) => value.replace(/^\/+|\/+$/g, "");
  const protocol = parentPath.match(/^[A-Za-z][A-Za-z\d+.-]*:\/\//)?.[0] ?? "";
  const parent = trimBoundarySlashes(parentPath.slice(protocol.length));
  const child = trimBoundarySlashes(name);
  const joined = protocolOnly.test(parentPath)
    ? parentPath + child
    : protocol + (parent ? `${parent}/${child}` : child);
  const path = joined.replace(/^[A-Za-z][A-Za-z\d+.-]*:\/\//, "");
  if (!isSafeRelativePath(path)) throw new TypeError("Unsafe path");
  return joined;
}
