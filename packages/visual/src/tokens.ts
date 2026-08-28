export type TokenPrimitive = string | number;
export interface DesignToken {
  value: TokenPrimitive;
  type?: "color" | "dimension" | "number" | "fontFamily" | "fontWeight" | "duration" | "string";
  description?: string;
}
export type TokenTree = { readonly [key: string]: DesignToken | TokenTree };
export interface FlatToken extends DesignToken {
  path: string[];
  name: string;
}

function isToken(value: DesignToken | TokenTree): value is DesignToken {
  return typeof value === "object" && value !== null && "value" in value;
}

function cssName(path: readonly string[], prefix: string): string {
  return (
    "--" +
    [prefix, ...path]
      .filter(Boolean)
      .join("-")
      .replace(/[^a-zA-Z0-9_-]+/g, "-")
      .toLowerCase()
  );
}

export function flattenTokens(tree: TokenTree, prefix = "tokens"): FlatToken[] {
  const result: FlatToken[] = [];
  const visit = (node: TokenTree, path: string[]) => {
    for (const [key, value] of Object.entries(node)) {
      const next = [...path, key];
      if (isToken(value)) result.push({ ...value, path: next, name: cssName(next, prefix) });
      else visit(value, next);
    }
  };
  visit(tree, []);
  return result;
}

function cssValue(value: TokenPrimitive, prefix: string): string {
  if (typeof value === "number") return String(value);
  return value.replace(/\{([^}]+)\}/g, (_match, path: string) => "var(" + cssName(path.split("."), prefix) + ")");
}

export function tokensToCss(tree: TokenTree, options: { prefix?: string; selector?: string } = {}): string {
  const prefix = options.prefix ?? "tokens";
  const lines = flattenTokens(tree, prefix).map(
    (token) => "  " + token.name + ": " + cssValue(token.value, prefix) + ";",
  );
  return (options.selector ?? ":root") + " {\n" + lines.join("\n") + "\n}";
}

export function tokensToDtcg(tree: TokenTree): Record<string, unknown> {
  const convert = (node: TokenTree): Record<string, unknown> =>
    Object.fromEntries(
      Object.entries(node).map(([key, value]) => [
        key,
        isToken(value)
          ? {
              $value: value.value,
              ...(value.type ? { $type: value.type } : {}),
              ...(value.description ? { $description: value.description } : {}),
            }
          : convert(value),
      ]),
    );
  return convert(tree);
}

/** Compile a nested token tree into flat, CSS, and DTCG representations.
 * @remarks String aliases such as `{color.blue.500}` become CSS variable references while remaining intact in DTCG output.
 * @param tree - Nested design-token groups and leaf values.
 * @param options - CSS custom-property prefix and containing selector.
 * @returns Flat tokens, a CSS declaration block, and DTCG-compatible JSON.
 * @example
 * const output = compileTokens(
 *   { color: { brand: { value: "#3366ff", type: "color" } } },
 *   { prefix: "carl", selector: ":root" },
 * );
 */
export function compileTokens(
  tree: TokenTree,
  options: {
    /** CSS custom-property namespace. @defaultValue `"tokens"` */
    prefix?: string;
    /** Selector containing generated declarations. @defaultValue `":root"` */
    selector?: string;
  } = {},
) {
  return { flat: flattenTokens(tree, options.prefix), css: tokensToCss(tree, options), dtcg: tokensToDtcg(tree) };
}
