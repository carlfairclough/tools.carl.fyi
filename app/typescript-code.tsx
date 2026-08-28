const keywords = new Set([
  "as",
  "async",
  "await",
  "break",
  "case",
  "catch",
  "class",
  "const",
  "continue",
  "default",
  "delete",
  "do",
  "else",
  "export",
  "extends",
  "finally",
  "for",
  "from",
  "function",
  "if",
  "implements",
  "import",
  "in",
  "instanceof",
  "interface",
  "let",
  "new",
  "of",
  "private",
  "protected",
  "public",
  "readonly",
  "return",
  "satisfies",
  "static",
  "switch",
  "throw",
  "try",
  "type",
  "typeof",
  "var",
  "while",
  "with",
  "yield",
]);

const primitiveTypes = new Set([
  "any",
  "bigint",
  "boolean",
  "never",
  "number",
  "object",
  "string",
  "symbol",
  "unknown",
  "void",
]);

const literals = new Set(["false", "null", "true", "undefined"]);

type SyntaxKind = "comment" | "function" | "key" | "keyword" | "literal" | "number" | "string" | "type";

interface SyntaxToken {
  value: string;
  kind?: SyntaxKind;
}

function nextNonWhitespace(source: string, from: number): string {
  return source.slice(from).match(/\S/)?.[0] ?? "";
}

/** Tokenize the TypeScript subset used by the interactive examples. */
export function tokenizeTypeScript(source: string): SyntaxToken[] {
  const tokens: SyntaxToken[] = [];
  let index = 0;

  while (index < source.length) {
    const rest = source.slice(index);
    const whitespace = /^\s+/.exec(rest);
    if (whitespace) {
      tokens.push({ value: whitespace[0] });
      index += whitespace[0].length;
      continue;
    }

    if (rest.startsWith("//")) {
      const value = rest.match(/^\/\/[^\n]*/)?.[0] ?? rest;
      tokens.push({ value, kind: "comment" });
      index += value.length;
      continue;
    }

    if (rest.startsWith("/*")) {
      const end = source.indexOf("*/", index + 2);
      const value = source.slice(index, end === -1 ? source.length : end + 2);
      tokens.push({ value, kind: "comment" });
      index += value.length;
      continue;
    }

    const quote = source[index];
    if (quote === '"' || quote === "'" || quote === "`") {
      let cursor = index + 1;
      while (cursor < source.length) {
        if (source[cursor] === "\\") {
          cursor += 2;
          continue;
        }
        if (source[cursor] === quote) {
          cursor += 1;
          break;
        }
        cursor += 1;
      }
      const value = source.slice(index, cursor);
      tokens.push({ value, kind: nextNonWhitespace(source, cursor) === ":" ? "key" : "string" });
      index = cursor;
      continue;
    }

    const number = /^(?:0[xX][\da-fA-F]+|0[bB][01]+|0[oO][0-7]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?n?)/.exec(rest);
    if (number) {
      tokens.push({ value: number[0], kind: "number" });
      index += number[0].length;
      continue;
    }

    const identifier = /^[A-Za-z_$][\w$]*/.exec(rest);
    if (identifier) {
      const value = identifier[0];
      const previous = source.slice(0, index).match(/\S(?=\s*$)/)?.[0] ?? "";
      const next = nextNonWhitespace(source, index + value.length);
      const kind: SyntaxKind | undefined = literals.has(value)
        ? "literal"
        : keywords.has(value)
          ? "keyword"
          : primitiveTypes.has(value) || /^[A-Z]/.test(value)
            ? "type"
            : next === "("
              ? "function"
              : next === ":" || previous === "."
                ? "key"
                : undefined;
      tokens.push({ value, kind });
      index += value.length;
      continue;
    }

    tokens.push({ value: source[index] });
    index += 1;
  }

  return tokens;
}

export function TypeScriptCode({ code }: { code: string }) {
  return (
    <>
      {tokenizeTypeScript(code).map((token, index) => (
        <span className={token.kind ? `syntax-${token.kind}` : undefined} key={index}>
          {token.value}
        </span>
      ))}
    </>
  );
}
