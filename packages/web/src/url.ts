export interface NormalizeHttpUrlOptions {
  defaultProtocol?: "http:" | "https:";
  stripHash?: boolean;
}

/** Normalise an HTTP(S) URL, adding HTTPS when the scheme is omitted. */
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

/** Make a human-friendly organisation guess from a hostname. */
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
