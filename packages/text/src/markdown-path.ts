import { isSafeRelativePath } from "./files.ts";

/**
 * Remove one case-insensitive `.md` extension from a path.
 *
 * @param path - Markdown path or arbitrary string.
 * @returns The path without a trailing `.md` extension.
 */
export function stripMarkdownExtension(path: string): string {
  return path.replace(/\.md$/i, "");
}

/**
 * Add `.md` when a path has no case-insensitive Markdown extension.
 *
 * @param path - Path to inspect.
 * @returns The original path or the path with `.md` appended.
 */
export function ensureMarkdownExtension(path: string): string {
  return /\.md$/i.test(path) ? path : path + ".md";
}

/**
 * Return the parent portion of a safe Markdown path.
 *
 * @param path - Traversal-free relative path.
 * @returns Everything before the last slash, or an empty string for a root note.
 * @throws `TypeError` if the path is not a safe relative path.
 */
export function parentMarkdownPath(path: string): string {
  if (!isSafeRelativePath(path)) throw new TypeError("Unsafe Markdown path");
  return path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
}

/**
 * Return a Markdown note's filename without its extension.
 *
 * @param path - Safe relative path ending in `.md` case-insensitively.
 * @returns The final path segment without the Markdown extension.
 * @throws `TypeError` if the value is not a valid Markdown note path.
 */
export function markdownNoteTitle(path: string): string {
  if (!isMarkdownNotePath(path)) throw new TypeError("Invalid Markdown note path");
  return stripMarkdownExtension(path.split("/").at(-1) ?? path);
}

/**
 * Determine whether a value is a safe relative path ending in `.md`.
 *
 * @param value - Unknown value to inspect.
 * @returns Whether the value is a non-hidden, traversal-free Markdown path.
 */
export function isMarkdownNotePath(value: unknown): value is string {
  return typeof value === "string" && isSafeRelativePath(value) && /\.md$/i.test(value);
}
