export interface NormalizeHttpUrlOptions {
  /** Protocol added when the input omits one. @defaultValue `"https:"` */
  defaultProtocol?: "http:" | "https:";
  /** Remove the URL fragment from the returned value. @defaultValue `false` */
  stripHash?: boolean;
}

/** Normalise an HTTP(S) URL and add a default protocol when needed.
 * @remarks Only HTTP and HTTPS inputs are accepted. The native `URL` serializer normalises casing, ports, and path syntax.
 * @param input - Absolute or schemeless HTTP URL.
 * @param options - Default protocol and fragment handling.
 * @returns A fully qualified serialised URL.
 * @throws A `TypeError` for empty, malformed, non-HTTP, or hostless input.
 * @example
 * const url = normalizeHttpUrl("www.example.com/docs#start", { stripHash: true });
 * // "https://www.example.com/docs"
 */
export function normalizeHttpUrl(input: string, options: NormalizeHttpUrlOptions = {}): string {
  const trimmed = input.trim();
  if (!trimmed) throw new TypeError("URL must not be empty");
  const candidate = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed)
    ? trimmed
    : (options.defaultProtocol ?? "https:") + "//" + trimmed;
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new TypeError("Invalid URL: " + input);
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new TypeError("Only HTTP and HTTPS URLs are supported");
  }
  if (!parsed.hostname) throw new TypeError("URL must include a hostname");
  if (options.stripHash) parsed.hash = "";
  return parsed.toString();
}

/** Return a display-oriented hostname without the common www. prefix. */
export function hostLabel(input: string): string | null {
  try {
    return new URL(normalizeHttpUrl(input)).hostname.replace(/^www\./i, "") || null;
  } catch {
    return null;
  }
}

/** Infer a human-friendly organisation label from a URL hostname.
 * @remarks Common country-code second-level suffixes are skipped before title-casing the registrable label. This is a display heuristic, not a public-suffix parser.
 * @param input - Absolute or schemeless HTTP URL.
 * @returns A title-cased organisation guess, or `null` for invalid input.
 * @example
 * companyFromUrl("https://www.openai.com/research"); // "Openai"
 */
export function companyFromUrl(input: string): string | null {
  const host = hostLabel(input);
  if (!host) return null;
  const labels = host.split(".").filter(Boolean);
  if (!labels.length) return null;
  const countrySecondLevels = new Set(["ac", "co", "com", "gov", "net", "org"]);
  const isCountryDomain = labels.length > 2 && labels.at(-1)!.length === 2 && countrySecondLevels.has(labels.at(-2)!);
  const name = labels.at(isCountryDomain ? -3 : labels.length > 1 ? -2 : -1);
  if (!name) return null;
  return name
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
