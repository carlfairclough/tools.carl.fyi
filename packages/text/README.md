<!-- Generated from package.json and src TSDoc by scripts/generate-tool-documentation.mjs. Do not edit by hand. -->

# @carl.fyi/text

Make unruly text usable, from safe filenames and slugs to Markdown cleanup, keyword analysis and content ranking.

[Interactive documentation](https://tools.carl.fyi/packages/text)

## Install

```sh
npm install @carl.fyi/text
```

## Quick start

```ts
import { htmlToText } from "@carl.fyi/text";

htmlToText("<h1>Hello</h1><p>One <b>thing</b>.</p>");
// => "Hello\nOne thing."
```

## Entry points

| Import                          | Purpose                |
| ------------------------------- | ---------------------- |
| `@carl.fyi/text`                | All public exports     |
| `@carl.fyi/text/contact`        | Focused subpath import |
| `@carl.fyi/text/files`          | Focused subpath import |
| `@carl.fyi/text/git`            | Focused subpath import |
| `@carl.fyi/text/keywords`       | Focused subpath import |
| `@carl.fyi/text/markdown-links` | Focused subpath import |
| `@carl.fyi/text/markdown-path`  | Focused subpath import |
| `@carl.fyi/text/rich-text`      | Focused subpath import |
| `@carl.fyi/text/relevance`      | Focused subpath import |
| `@carl.fyi/text/text`           | Focused subpath import |

All entry points are ESM, side-effect-free, and include TypeScript declarations.

## Public API

This is the complete export inventory. The detailed reference below mirrors the APIs demonstrated on the documentation website; its signatures, descriptions, defaults, errors, and examples are compiled from the package source.

| Export                     | Kind      | Import from                     | Description                                                                   |
| -------------------------- | --------- | ------------------------------- | ----------------------------------------------------------------------------- |
| `extractMentions`          | function  | `@carl.fyi/text/contact`        | Extract unique mention names in their first-seen order.                       |
| `isLikelyEmail`            | function  | `@carl.fyi/text/contact`        | Check whether a value has a plausible email-address shape.                    |
| `MentionOptions`           | interface | `@carl.fyi/text/contact`        | Options controlling mention recognition in {@link extractMentions}.           |
| `isSafeRelativePath`       | function  | `@carl.fyi/text/files`          | Determine whether a string is a traversal-free relative path.                 |
| `joinPath`                 | function  | `@carl.fyi/text/files`          | Join safe path fragments while preserving an optional URL-style protocol.     |
| `safeRelativePath`         | function  | `@carl.fyi/text/files`          | Return a trimmed relative path when safe, or `null` otherwise.                |
| `SafeRelativePathOptions`  | interface | `@carl.fyi/text/files`          | Options controlling relative-path validation.                                 |
| `sanitizeFileName`         | function  | `@carl.fyi/text/files`          | Turn an untrusted display name into a portable filename.                      |
| `SanitizeFileNameOptions`  | interface | `@carl.fyi/text/files`          | Options controlling portable filename generation.                             |
| `branchSlug`               | function  | `@carl.fyi/text/git`            | Convert free text into one safe Git branch-path segment.                      |
| `BranchSlugOptions`        | interface | `@carl.fyi/text/git`            | Options controlling a single Git branch segment.                              |
| `integrationBranchName`    | function  | `@carl.fyi/text/git`            | Create a namespaced integration branch for a session.                         |
| `ticketBranchName`         | function  | `@carl.fyi/text/git`            | Build a predictable Git branch name from a ticket and title.                  |
| `analyzeKeywordCoverage`   | function  | `@carl.fyi/text/keywords`       | Measure how many extracted reference keywords appear in comparison text.      |
| `extractKeywords`          | function  | `@carl.fyi/text/keywords`       | Extract weighted keywords and recurring phrases from reference text.          |
| `Keyword`                  | interface | `@carl.fyi/text/keywords`       | Public interface exported by this package.                                    |
| `KeywordCoverageAnalysis`  | interface | `@carl.fyi/text/keywords`       | Public interface exported by this package.                                    |
| `KeywordCoverageOptions`   | interface | `@carl.fyi/text/keywords`       | Public interface exported by this package.                                    |
| `tokenizeForCoverage`      | function  | `@carl.fyi/text/keywords`       | Public function exported by this package.                                     |
| `findMarkdownNoteLinks`    | function  | `@carl.fyi/text/markdown-links` | Find bare bracket note links while ignoring code, images, and standard links. |
| `MarkdownNoteLink`         | interface | `@carl.fyi/text/markdown-links` | Location and label of a bare bracket note link.                               |
| `MarkdownRewriteResult`    | interface | `@carl.fyi/text/markdown-links` | Result returned by Markdown note-link rewrite operations.                     |
| `renameMarkdownNoteLinks`  | function  | `@carl.fyi/text/markdown-links` | Rename bare Markdown note links by file or folder path.                       |
| `rewriteMarkdownNoteLinks` | function  | `@carl.fyi/text/markdown-links` | Rewrite bare note-link targets selected by a callback.                        |
| `ensureMarkdownExtension`  | function  | `@carl.fyi/text/markdown-path`  | Add `.md` when a path has no case-insensitive Markdown extension.             |
| `isMarkdownNotePath`       | function  | `@carl.fyi/text/markdown-path`  | Determine whether a value is a safe relative path ending in `.md`.            |
| `markdownNoteTitle`        | function  | `@carl.fyi/text/markdown-path`  | Return a Markdown note's filename without its extension.                      |
| `parentMarkdownPath`       | function  | `@carl.fyi/text/markdown-path`  | Return the parent portion of a safe Markdown path.                            |
| `stripMarkdownExtension`   | function  | `@carl.fyi/text/markdown-path`  | Remove one case-insensitive `.md` extension from a path.                      |
| `RankedRelevanceItem`      | interface | `@carl.fyi/text/relevance`      | Public interface exported by this package.                                    |
| `rankRelatedContent`       | function  | `@carl.fyi/text/relevance`      | Rank related content with explainable tag, term, and diversity signals.       |
| `RelevanceItem`            | interface | `@carl.fyi/text/relevance`      | Public interface exported by this package.                                    |
| `searchableTerms`          | function  | `@carl.fyi/text/relevance`      | Public function exported by this package.                                     |
| `escapeHtml`               | function  | `@carl.fyi/text/rich-text`      | Escape a string for safe placement in HTML text or quoted attributes.         |
| `RichTextBlock`            | interface | `@carl.fyi/text/rich-text`      | A paragraph or heading in the compact rich-text AST.                          |
| `RichTextContent`          | type      | `@carl.fyi/text/rich-text`      | Readonly block collection accepted by {@link richTextToHtml}.                 |
| `RichTextInline`           | interface | `@carl.fyi/text/rich-text`      | A text leaf and its supported inline formatting.                              |
| `richTextToHtml`           | function  | `@carl.fyi/text/rich-text`      | Render the package's compact rich-text AST as escaped HTML.                   |
| `htmlToText`               | function  | `@carl.fyi/text/text`           | Convert an HTML fragment or document into readable plain text.                |
| `markdownToText`           | function  | `@carl.fyi/text/text`           | Remove common Markdown formatting while retaining readable content.           |
| `slugify`                  | function  | `@carl.fyi/text/text`           | Convert free text into a lower-case, URL-friendly slug.                       |
| `SlugifyOptions`           | interface | `@carl.fyi/text/text`           | Options controlling {@link slugify}.                                          |

# API reference

## `@carl.fyi/text/text`

### `htmlToText`

```ts
htmlToText(html: string): string
```

Convert an HTML fragment or document into readable plain text.

Comments and non-content elements such as `script`, `style`, `noscript`, and `head` are removed. Common block elements become line boundaries and named or numeric entities are decoded. This is a text extractor, not an HTML sanitizer and not a replacement for a browser-grade HTML parser.

| Parameter | Type     | Description                           |
| --------- | -------- | ------------------------------------- |
| `html`    | `string` | The HTML source to extract text from. |

**Returns:** Trimmed plain text with useful paragraph and list boundaries.

**Example**

```ts
import { htmlToText } from "@carl.fyi/text";

htmlToText("<h1>Hello</h1><p>One <b>thing</b>.</p>");
// => "Hello\nOne thing."
```

## `@carl.fyi/text/text`

### `markdownToText`

```ts
markdownToText(markdown: string): string
```

Remove common Markdown formatting while retaining readable content.

This predictable cleanup helper handles the most common block and inline markers. It is not a standards-complete CommonMark parser and does not aim to reproduce the rendering semantics of every Markdown extension.

| Parameter  | Type     | Description                     |
| ---------- | -------- | ------------------------------- |
| `markdown` | `string` | The Markdown source to flatten. |

**Returns:** Trimmed plain text with meaningful line breaks preserved.

**Example**

```ts
import { markdownToText } from "@carl.fyi/text";

markdownToText("# Hello\n\n- **One** [link](/one)");
// => "Hello\n\nOne link"
```

## `@carl.fyi/text/text`

### `slugify`

```ts
slugify(input: string, options?: SlugifyOptions): string
```

Convert free text into a lower-case, URL-friendly slug.

The input is compatibility-normalized, combining marks are removed, and unsupported character runs are collapsed into one separator. This utility deliberately produces an ASCII slug rather than transliterating every writing system.

| Parameter                      | Type             | Description                                                                                   |
| ------------------------------ | ---------------- | --------------------------------------------------------------------------------------------- |
| `input`                        | `string`         | The title or phrase to normalize.                                                             |
| `options (optional)`           | `SlugifyOptions` | Separator, length bound, and empty-input fallback.                                            |
| `options.separator (optional)` | `string`         | The single character inserted between words. Default: `"-"`.                                  |
| `options.maxLength (optional)` | `number`         | Maximum returned length. Must be a positive integer when supplied.                            |
| `options.fallback (optional)`  | `string`         | Value returned when the input contains no supported letters or digits. Default: `"untitled"`. |

**Returns:** The normalized slug, or the configured fallback when it is empty.

**Throws**

- `TypeError` if `separator` is not exactly one character.
- `RangeError` if `maxLength` is not a positive integer.

**Example**

```ts
import { slugify } from "@carl.fyi/text";

slugify("Déjà Vu — Again!", { maxLength: 20 });
// => "deja-vu-again"
```

## `@carl.fyi/text/files`

### `sanitizeFileName`

```ts
sanitizeFileName(input: string, options?: SanitizeFileNameOptions): string
```

Turn an untrusted display name into a portable filename.

Normalizes Unicode, replaces control and Windows-reserved characters, protects reserved device names, and removes trailing path separators, dots, and spaces. The function returns a name only: it never creates directories or writes files.

| Parameter                        | Type                      | Description                                                             |
| -------------------------------- | ------------------------- | ----------------------------------------------------------------------- |
| `input`                          | `string`                  | The proposed filename without trusted path segments.                    |
| `options (optional)`             | `SanitizeFileNameOptions` | Replacement, length, and fallback behaviour.                            |
| `options.replacement (optional)` | `string`                  | Text used for invalid characters and whitespace. Default: `"-"`.        |
| `options.maxLength (optional)`   | `number`                  | Maximum number of UTF-16 code units retained. Default: `255`.           |
| `options.fallback (optional)`    | `string`                  | Name used when sanitization removes all content. Default: `"untitled"`. |

**Returns:** A non-empty portable filename unless an empty fallback is explicit.

**Throws**

- `TypeError` if `replacement` contains a slash, backslash, or null.

**Example**

```ts
import { sanitizeFileName } from "@carl.fyi/text";

sanitizeFileName("Q3/Q4: final?.pdf");
// => "Q3-Q4-final-.pdf"
```

### `safeRelativePath`

```ts
safeRelativePath(input: string, options?: SafeRelativePathOptions): string | null
```

Return a trimmed relative path when safe, or `null` otherwise.

This applies the same shape checks as `isSafeRelativePath` after trimming surrounding whitespace. It does not resolve the path or prove containment inside a filesystem root.

| Parameter                        | Type                      | Description                                                        |
| -------------------------------- | ------------------------- | ------------------------------------------------------------------ |
| `input`                          | `string`                  | The candidate relative path.                                       |
| `options (optional)`             | `SafeRelativePathOptions` | Set `allowHidden` to accept dot-prefixed segments.                 |
| `options.allowHidden (optional)` | `boolean`                 | Whether dot-prefixed path segments are accepted. Default: `false`. |

**Returns:** The trimmed path when `isSafeRelativePath` accepts it; otherwise `null`.

**Example**

```ts
import { safeRelativePath } from "@carl.fyi/text";

safeRelativePath(" notes/plan.md ");
// => "notes/plan.md"
```

## `@carl.fyi/text/git`

### `ticketBranchName`

```ts
ticketBranchName(ticketIdentifier: string, ticketTitle: string, prefix?: string): string
```

Build a predictable Git branch name from a ticket and title.

The identifier is sanitized, the title is processed with `branchSlug`, and boundary slashes are removed from the prefix. Existence is not checked.

| Parameter           | Type     | Description                                     |
| ------------------- | -------- | ----------------------------------------------- |
| `ticketIdentifier`  | `string` | Ticket key such as `CF-123`.                    |
| `ticketTitle`       | `string` | Free text appended as a normalized branch slug. |
| `prefix (optional)` | `string` | Branch namespace. Default: `"agent"`.           |

**Returns:** A branch such as `agent/CF-123-add-search`.

**Example**

```ts
import { ticketBranchName } from "@carl.fyi/text";

ticketBranchName("CF 123", "Add URL parser");
// => "agent/CF-123-add-url-parser"
```

### `branchSlug`

```ts
branchSlug(text: string, options?: BranchSlugOptions | number): string
```

Convert free text into one safe Git branch-path segment.

Accents are folded, unsupported runs become hyphens, and boundary hyphens are removed. Passing a number as `options` is shorthand for `maxLength`.

| Parameter                      | Type                          | Description                                               |
| ------------------------------ | ----------------------------- | --------------------------------------------------------- |
| `text`                         | `string`                      | The text to normalize.                                    |
| `options (optional)`           | `BranchSlugOptions \| number` | Length and fallback behaviour, or a numeric length limit. |
| `options.maxLength (optional)` | `number`                      | Positive maximum segment length. Default: `40`.           |
| `options.fallback (optional)`  | `string`                      | Text to normalize if the primary input becomes empty.     |

**Returns:** A lower-case ASCII segment, or an empty string if no value remains.

**Throws**

- `RangeError` if `maxLength` is not a positive integer.

**Example**

```ts
import { branchSlug } from "@carl.fyi/text";

branchSlug("Déjà vu / shipped!", { maxLength: 24 });
// => "deja-vu-shipped"
```

## `@carl.fyi/text/files`

### `joinPath`

```ts
joinPath(parentPath: string, name: string): string
```

Join safe path fragments while preserving an optional URL-style protocol.

Boundary slashes are removed before joining. After an optional `scheme://` prefix is removed, the result must pass `isSafeRelativePath`. Dot segments are rejected rather than resolved.

| Parameter    | Type     | Description                                |
| ------------ | -------- | ------------------------------------------ |
| `parentPath` | `string` | The parent path or protocol-prefixed base. |
| `name`       | `string` | The child name or path fragment.           |

**Returns:** The normalized joined path with its protocol prefix preserved.

**Throws**

- `TypeError` if the joined value is not a safe relative path.

**Example**

```ts
import { joinPath } from "@carl.fyi/text";

joinPath("https://example.com/projects/", "/tools.md/");
// => "https://example.com/projects/tools.md"
```

## `@carl.fyi/text/markdown-links`

### `renameMarkdownNoteLinks`

```ts
renameMarkdownNoteLinks(content: string, fromPath: string, toPath: string, isFolder?: boolean): MarkdownRewriteResult
```

Rename bare Markdown note links by file or folder path.

`.md` extensions are ignored for matching. File mode rewrites exact targets; folder mode rewrites descendants beginning with the source folder.

| Parameter             | Type      | Description                                                  |
| --------------------- | --------- | ------------------------------------------------------------ |
| `content`             | `string`  | Markdown containing bracket-style note links.                |
| `fromPath`            | `string`  | Existing note or folder path, optionally ending in `.md`.    |
| `toPath`              | `string`  | Replacement note or folder path, optionally ending in `.md`. |
| `isFolder (optional)` | `boolean` | Whether to rewrite descendant paths. Default: `false`.       |

**Returns:** Rewritten content and change metadata.

**Example**

```ts
import { renameMarkdownNoteLinks } from "@carl.fyi/text";

renameMarkdownNoteLinks("See [notes/old]", "notes/old.md", "notes/new.md");
// => { value: "See [notes/new]", changed: true, replacements: 1 }
```

## `@carl.fyi/text/rich-text`

### `richTextToHtml`

```ts
richTextToHtml(content: RichTextContent): string
```

Render the package's compact rich-text AST as escaped HTML.

Text and link attributes are escaped. Only absolute HTTP and HTTPS links are emitted; invalid or unsafe destinations leave the formatted text unlinked. The returned HTML is safe for this constrained AST, not arbitrary HTML input.

| Parameter                                | Type                         | Description                                                       |
| ---------------------------------------- | ---------------------------- | ----------------------------------------------------------------- |
| `content`                                | `RichTextContent`            | Paragraph and heading blocks containing inline text nodes.        |
| `content[].type`                         | `"paragraph" \| "heading"`   | Element family emitted for the block.                             |
| `content[].level (optional)`             | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | Heading rank. Used only when `type` is `"heading"`. Default: `2`. |
| `content[].children`                     | `readonly RichTextInline[]`  | Inline nodes rendered in source order.                            |
| `content[].children[].text`              | `string`                     | Literal text content. It is always HTML-escaped while rendering.  |
| `content[].children[].bold (optional)`   | `boolean`                    | Wrap the text in `strong`.                                        |
| `content[].children[].italic (optional)` | `boolean`                    | Wrap the text in `em`.                                            |
| `content[].children[].code (optional)`   | `boolean`                    | Wrap the text in `code`.                                          |
| `content[].children[].link (optional)`   | `string`                     | Optional absolute HTTP or HTTPS destination.                      |

**Returns:** An HTML string containing the requested safe structure and styles.

**Example**

```ts
import { richTextToHtml } from "@carl.fyi/text";

richTextToHtml([{ type: "paragraph", children: [{ text: "Hello", bold: true }] }]);
// => "<p><strong>Hello</strong></p>"
```

## `@carl.fyi/text/contact`

### `isLikelyEmail`

```ts
isLikelyEmail(value: unknown): value is string
```

Check whether a value has a plausible email-address shape.

This is intentionally a lightweight UI validation check. It does not prove that the mailbox exists and should not replace an address-confirmation flow.

| Parameter | Type      | Description                   |
| --------- | --------- | ----------------------------- |
| `value`   | `unknown` | The unknown value to inspect. |

**Returns:** `true` when the value is a string with a plausible local part, `@`, and dotted domain.

**Example**

```ts
import { isLikelyEmail } from "@carl.fyi/text";

isLikelyEmail("carl@example.com"); // true
```

### `extractMentions`

```ts
extractMentions(text: string, options?: MentionOptions): string[]
```

Extract unique mention names in their first-seen order.

A mention must begin at the start of the input or immediately after whitespace. Names are lower-cased and deduplicated by default. Returned values do not include the prefix.

| Parameter                          | Type             | Description                                                       |
| ---------------------------------- | ---------------- | ----------------------------------------------------------------- |
| `text`                             | `string`         | The text to scan.                                                 |
| `options (optional)`               | `MentionOptions` | Prefix and name-matching behaviour.                               |
| `options.prefix (optional)`        | `string`         | Single character placed before each mention. Default: `"@"`.      |
| `options.allowDots (optional)`     | `boolean`        | Allow dots inside mention names. Default: `false`.                |
| `options.caseSensitive (optional)` | `boolean`        | Preserve case and deduplicate case-sensitively. Default: `false`. |

**Returns:** Mention names in their first-seen order.

**Throws**

- `TypeError` if `prefix` is not exactly one character.

**Example**

```ts
import { extractMentions } from "@carl.fyi/text";

extractMentions("Hello @Ada and @grace_hopper, then @ada");
// => ["ada", "grace_hopper"]
```

## `@carl.fyi/text/keywords`

### `extractKeywords`

```ts
extractKeywords(referenceText: string, options?: KeywordCoverageOptions): Keyword[]
```

Extract weighted keywords and recurring phrases from reference text.

Comparison is case-insensitive, common stopwords and standalone numbers are removed, and recurring phrases replace their component words.

| Parameter                           | Type                     | Description                                                     |
| ----------------------------------- | ------------------------ | --------------------------------------------------------------- |
| `referenceText`                     | `string`                 | Source text from which keywords are derived.                    |
| `options (optional)`                | `KeywordCoverageOptions` | Result limit, phrase weighting, and extra stopwords.            |
| `options.maxKeywords (optional)`    | `number`                 | Maximum number of terms and phrases to retain. Default: `25`.   |
| `options.phraseWeight (optional)`   | `number`                 | Multiplier applied to recurring two-word phrases. Default: `2`. |
| `options.extraStopwords (optional)` | `Iterable<string>`       | Additional case-insensitive words to exclude. Default: `[]`.    |

**Returns:** Keywords sorted by descending weight and then alphabetically.

**Example**

```ts
import { extractKeywords } from "@carl.fyi/text";

const keywords = extractKeywords("Design tokens make design systems consistent.", { maxKeywords: 10 });
```

### `analyzeKeywordCoverage`

```ts
analyzeKeywordCoverage(referenceText: string, comparisonText: string, options?: KeywordCoverageOptions): KeywordCoverageAnalysis
```

Measure how many extracted reference keywords appear in comparison text.

Phrases require adjacent tokens while single words require exact token coverage. An empty keyword set reports 100% coverage.

| Parameter                           | Type                     | Description                                                     |
| ----------------------------------- | ------------------------ | --------------------------------------------------------------- |
| `referenceText`                     | `string`                 | Text that defines the important terms.                          |
| `comparisonText`                    | `string`                 | Text checked for keyword coverage.                              |
| `options (optional)`                | `KeywordCoverageOptions` | Extraction limit, phrase weighting, and extra stopwords.        |
| `options.maxKeywords (optional)`    | `number`                 | Maximum number of terms and phrases to retain. Default: `25`.   |
| `options.phraseWeight (optional)`   | `number`                 | Multiplier applied to recurring two-word phrases. Default: `2`. |
| `options.extraStopwords (optional)` | `Iterable<string>`       | Additional case-insensitive words to exclude. Default: `[]`.    |

**Returns:** Coverage percentage, covered and missing keywords, the full keyword set, and a readable summary.

**Example**

```ts
import { analyzeKeywordCoverage } from "@carl.fyi/text";

const analysis = analyzeKeywordCoverage(
  "Design tokens support consistent interfaces.",
  "Use design tokens across the interface.",
);
```

## `@carl.fyi/text/relevance`

### `rankRelatedContent`

```ts
rankRelatedContent<T extends RelevanceItem>(current: RelevanceItem, candidates: readonly T[], options?: { limit?: number; tagWeight?: number; termWeight?: number; differentKindBoost?: number; }): RankedRelevanceItem<T>[]
```

Rank related content with explainable tag, term, and diversity signals.

The current item is excluded, ties preserve candidate order, and every result reports the exact tags and terms that contributed.

| Parameter                               | Type                                                                                                                                                                                                                                                                                                                                                                                       | Description                                                       |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `current`                               | `RelevanceItem`                                                                                                                                                                                                                                                                                                                                                                            | Content item that establishes the matching context.               |
| `current.id`                            | `string`                                                                                                                                                                                                                                                                                                                                                                                   | Stable identifier used to exclude the current item.               |
| `current.title`                         | `string`                                                                                                                                                                                                                                                                                                                                                                                   | Human-readable content title.                                     |
| `current.description (optional)`        | `string`                                                                                                                                                                                                                                                                                                                                                                                   | Optional summary included in term matching.                       |
| `current.tags (optional)`               | `readonly string[]`                                                                                                                                                                                                                                                                                                                                                                        | Optional explicit tags, matched case-insensitively.               |
| `current.kind (optional)`               | `string`                                                                                                                                                                                                                                                                                                                                                                                   | Optional content kind used for diversity boosting.                |
| `candidates`                            | `readonly T[]`                                                                                                                                                                                                                                                                                                                                                                             | Potential related items in stable tie-break order.                |
| `candidates[].id`                       | `string`                                                                                                                                                                                                                                                                                                                                                                                   | Stable identifier used to exclude the current item.               |
| `candidates[].title`                    | `string`                                                                                                                                                                                                                                                                                                                                                                                   | Human-readable content title.                                     |
| `candidates[].description (optional)`   | `string`                                                                                                                                                                                                                                                                                                                                                                                   | Optional summary included in term matching.                       |
| `candidates[].tags (optional)`          | `readonly string[]`                                                                                                                                                                                                                                                                                                                                                                        | Optional explicit tags, matched case-insensitively.               |
| `candidates[].kind (optional)`          | `string`                                                                                                                                                                                                                                                                                                                                                                                   | Optional content kind used for diversity boosting.                |
| `options (optional)`                    | ``{     /** Maximum results returned. @defaultValue `3` */     limit?: number;     /** Points for each matching tag. @defaultValue `6` */     tagWeight?: number;     /** Points for each matching significant term. @defaultValue `2` */     termWeight?: number;     /** Points for a candidate of a different content kind. @defaultValue `1` */     differentKindBoost?: number;   }`` | Result limit and scoring weights.                                 |
| `options.limit (optional)`              | `number`                                                                                                                                                                                                                                                                                                                                                                                   | Maximum results returned. Default: `3`.                           |
| `options.tagWeight (optional)`          | `number`                                                                                                                                                                                                                                                                                                                                                                                   | Points for each matching tag. Default: `6`.                       |
| `options.termWeight (optional)`         | `number`                                                                                                                                                                                                                                                                                                                                                                                   | Points for each matching significant term. Default: `2`.          |
| `options.differentKindBoost (optional)` | `number`                                                                                                                                                                                                                                                                                                                                                                                   | Points for a candidate of a different content kind. Default: `1`. |

**Returns:** Ranked candidates with integer scores and matching evidence.

**Example**

```ts
import { rankRelatedContent } from "@carl.fyi/text";

const related = rankRelatedContent(
  { id: "current", title: "Design tokens", tags: ["design"] },
  [{ id: "system", title: "Design systems", tags: ["design"] }],
  { limit: 3 },
);
```

## License

[MIT](./LICENSE)
