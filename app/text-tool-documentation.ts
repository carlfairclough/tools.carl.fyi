/** Identifiers for every playground owned by `@carl.fyi/text`. */
export const textToolIds = [
  "html",
  "markdown",
  "slug",
  "files",
  "git-branch",
  "markdown-path",
  "markdown-links",
  "rich-text",
  "contact",
] as const;

export type TextToolId = (typeof textToolIds)[number];

export interface ApiParameterDocumentation {
  name: string;
  type: string;
  description: string;
  optional?: boolean;
  defaultValue?: string;
}

export interface ApiFunctionDocumentation {
  name: string;
  signature: string;
  summary: string;
  remarks: string;
  parameters: readonly ApiParameterDocumentation[];
  returns: string;
  throws?: readonly string[];
  example: string;
}

export interface TextToolDocumentation {
  module: string;
  functions: readonly ApiFunctionDocumentation[];
}

/**
 * Curated, TSDoc-shaped reference content for the text package playgrounds.
 *
 * Keep signatures and behavioural statements aligned with the TSDoc comments
 * beside the corresponding exports in `packages/text/src`.
 */
export const textToolDocumentation = {
  html: {
    module: "@carl.fyi/text/text",
    functions: [{
      name: "htmlToText",
      signature: "htmlToText(html: string): string",
      summary: "Convert an HTML fragment or document into readable plain text.",
      remarks: "Removes comments and non-content elements, adds line breaks around common block elements, decodes named and numeric entities, and normalises whitespace. This is a text extractor, not an HTML sanitizer or a full browser parser.",
      parameters: [{ name: "html", type: "string", description: "The HTML source to extract text from." }],
      returns: "Trimmed plain text with useful paragraph and list boundaries preserved.",
      example: 'htmlToText("<h1>Hello</h1><p>One <b>thing</b>.</p>");\n// => "Hello\\nOne thing."',
    }],
  },
  markdown: {
    module: "@carl.fyi/text/text",
    functions: [{
      name: "markdownToText",
      signature: "markdownToText(markdown: string): string",
      summary: "Remove common Markdown formatting while retaining readable content.",
      remarks: "Handles fenced-code markers, images, links, headings, quotes, rules, list markers, emphasis, and inline code. It intentionally targets predictable content cleanup rather than complete CommonMark parsing.",
      parameters: [{ name: "markdown", type: "string", description: "The Markdown source to flatten." }],
      returns: "Trimmed plain text with meaningful line breaks preserved.",
      example: 'markdownToText("# Hello\\n\\n- **One** [link](/one)");\n// => "Hello\\n\\nOne link"',
    }],
  },
  slug: {
    module: "@carl.fyi/text/text",
    functions: [{
      name: "slugify",
      signature: "slugify(input: string, options?: SlugifyOptions): string",
      summary: "Convert free text into a lower-case, URL-friendly slug.",
      remarks: "Uses Unicode compatibility decomposition, removes combining marks, collapses separators, and trims the final value to the configured bound. The fallback is returned when no ASCII letters or digits remain.",
      parameters: [
        { name: "input", type: "string", description: "The title or phrase to convert." },
        { name: "options.separator", type: "string", description: "The single character used between words.", optional: true, defaultValue: '"-"' },
        { name: "options.maxLength", type: "number", description: "A positive integer limiting the returned slug length.", optional: true },
        { name: "options.fallback", type: "string", description: "The value returned when the input produces an empty slug.", optional: true, defaultValue: '"untitled"' },
      ],
      returns: "A non-empty slug unless an explicitly empty fallback is supplied.",
      throws: ["`TypeError` when `separator` is not exactly one character.", "`RangeError` when `maxLength` is not a positive integer."],
      example: 'slugify("Déjà Vu — Again!", { maxLength: 20 });\n// => "deja-vu-again"',
    }],
  },
  files: {
    module: "@carl.fyi/text/files",
    functions: [
      {
        name: "sanitizeFileName",
        signature: "sanitizeFileName(input: string, options?: SanitizeFileNameOptions): string",
        summary: "Turn an untrusted display name into a portable filename.",
        remarks: "Normalises Unicode, replaces control and Windows-reserved characters, protects reserved device names, trims trailing path separators, dots, and spaces, and applies a character-count bound. It does not create a path or write a file.",
        parameters: [
          { name: "input", type: "string", description: "The proposed filename, without trusted path segments." },
          { name: "options.replacement", type: "string", description: "Text used for invalid characters and whitespace.", optional: true, defaultValue: '"-"' },
          { name: "options.maxLength", type: "number", description: "Maximum number of Unicode code units to retain.", optional: true, defaultValue: "255" },
          { name: "options.fallback", type: "string", description: "Name used when sanitizing removes all content.", optional: true, defaultValue: '"untitled"' },
        ],
        returns: "A filename with unsafe characters removed or replaced.",
        throws: ["`TypeError` when the replacement contains a slash, backslash, or null character."],
        example: 'sanitizeFileName("Q3/Q4: final?.pdf");\n// => "Q3-Q4-final-.pdf"',
      },
      {
        name: "safeRelativePath",
        signature: "safeRelativePath(input: string, options?: { allowHidden?: boolean }): string | null",
        summary: "Validate and return a relative path without traversal segments.",
        remarks: "Rejects absolute paths, Windows drive prefixes, backslashes, null bytes, empty segments, dot traversal, and hidden segments by default. Use this as one layer of path validation; resolve and constrain filesystem targets at the I/O boundary too.",
        parameters: [
          { name: "input", type: "string", description: "The candidate relative path." },
          { name: "options.allowHidden", type: "boolean", description: "Whether segments beginning with a dot are accepted.", optional: true, defaultValue: "false" },
        ],
        returns: "The trimmed path when safe; otherwise `null`.",
        example: 'safeRelativePath(" notes/plan.md ");\n// => "notes/plan.md"',
      },
    ],
  },
  "git-branch": {
    module: "@carl.fyi/text/git",
    functions: [
      {
        name: "ticketBranchName",
        signature: "ticketBranchName(ticketIdentifier: string, ticketTitle: string, prefix?: string): string",
        summary: "Build a predictable Git branch name from a ticket and title.",
        remarks: "Sanitizes the identifier, slugifies the title, and trims boundary slashes from the prefix. The helper produces safe conventional names but does not check whether a branch already exists.",
        parameters: [
          { name: "ticketIdentifier", type: "string", description: "A ticket key such as `CF-123`; invalid runs become hyphens." },
          { name: "ticketTitle", type: "string", description: "Free text appended as a normalized branch slug." },
          { name: "prefix", type: "string", description: "The branch namespace.", optional: true, defaultValue: '"agent"' },
        ],
        returns: "A slash-delimited branch name containing the identifier and optional title slug.",
        example: 'ticketBranchName("CF 123", "Add URL parser");\n// => "agent/CF-123-add-url-parser"',
      },
      {
        name: "branchSlug",
        signature: "branchSlug(text: string, options?: BranchSlugOptions | number): string",
        summary: "Convert free text into one safe Git branch-path segment.",
        remarks: "The numeric overload is retained as shorthand for `maxLength`. Accents are folded, unsupported runs become hyphens, and a fallback can be normalized recursively.",
        parameters: [
          { name: "text", type: "string", description: "The text to normalize." },
          { name: "options.maxLength", type: "number", description: "Positive segment-length bound.", optional: true, defaultValue: "40" },
          { name: "options.fallback", type: "string", description: "Text to normalize if the first input becomes empty.", optional: true },
        ],
        returns: "A lower-case ASCII branch segment, or an empty string when no value or fallback remains.",
        throws: ["`RangeError` when `maxLength` is not a positive integer."],
        example: 'branchSlug("Déjà vu / shipped!", { maxLength: 24 });\n// => "deja-vu-shipped"',
      },
    ],
  },
  "markdown-path": {
    module: "@carl.fyi/text/files",
    functions: [{
      name: "joinPath",
      signature: "joinPath(parentPath: string, name: string): string",
      summary: "Join two safe path fragments while preserving an optional URL-style protocol.",
      remarks: "Boundary slashes are removed before joining. The result is validated as a safe relative path after an optional `scheme://` prefix is removed. This helper does not resolve dot segments; it rejects them.",
      parameters: [
        { name: "parentPath", type: "string", description: "The parent path or protocol-prefixed base." },
        { name: "name", type: "string", description: "The child name or path fragment." },
      ],
      returns: "The normalized joined path with the original protocol prefix preserved.",
      throws: ["`TypeError` when the joined value is not a safe relative path."],
      example: 'joinPath("https://example.com/projects/", "/tools.md/");\n// => "https://example.com/projects/tools.md"',
    }],
  },
  "markdown-links": {
    module: "@carl.fyi/text/markdown-links",
    functions: [{
      name: "renameMarkdownNoteLinks",
      signature: "renameMarkdownNoteLinks(content: string, fromPath: string, toPath: string, isFolder?: boolean): MarkdownRewriteResult",
      summary: "Rename bare Markdown note links without changing code, images, or ordinary links.",
      remarks: "`.md` extensions are ignored for matching. Folder mode rewrites links beginning with the source folder; file mode only rewrites exact note targets. The result reports whether text changed and how many replacements were made.",
      parameters: [
        { name: "content", type: "string", description: "Markdown containing bracket-style note links." },
        { name: "fromPath", type: "string", description: "Current note or folder path, with an optional `.md` extension." },
        { name: "toPath", type: "string", description: "Replacement note or folder path, with an optional `.md` extension." },
        { name: "isFolder", type: "boolean", description: "Enable descendant-prefix rewriting.", optional: true, defaultValue: "false" },
      ],
      returns: "A `MarkdownRewriteResult` containing `value`, `changed`, and `replacements`.",
      example: 'renameMarkdownNoteLinks("See [notes/old]", "notes/old.md", "notes/new.md");\n// => { value: "See [notes/new]", changed: true, replacements: 1 }',
    }],
  },
  "rich-text": {
    module: "@carl.fyi/text/rich-text",
    functions: [{
      name: "richTextToHtml",
      signature: "richTextToHtml(content: RichTextContent): string",
      summary: "Render the package’s compact rich-text AST as escaped HTML.",
      remarks: "Text and attribute values are escaped before rendering. Only absolute HTTP and HTTPS links are emitted; unsafe or invalid links remain plain formatted text. The returned HTML is suitable for this constrained AST, not arbitrary user-supplied HTML.",
      parameters: [
        { name: "content", type: "RichTextContent", description: "Readonly paragraph and heading blocks containing inline text nodes." },
        { name: "content[].type", type: '"paragraph" | "heading"', description: "The HTML block family to emit." },
        { name: "content[].level", type: "1 | 2 | 3 | 4 | 5 | 6", description: "Heading rank, used when the block type is `heading`.", optional: true, defaultValue: "2" },
        { name: "children[].text", type: "string", description: "Literal inline content, escaped during rendering." },
        { name: "children[].bold", type: "boolean", description: "Wrap the inline text in `strong`.", optional: true, defaultValue: "false" },
        { name: "children[].italic", type: "boolean", description: "Wrap the inline text in `em`.", optional: true, defaultValue: "false" },
        { name: "children[].code", type: "boolean", description: "Wrap the inline text in `code`.", optional: true, defaultValue: "false" },
        { name: "children[].link", type: "string", description: "Optional absolute HTTP or HTTPS destination.", optional: true },
      ],
      returns: "An HTML string containing headings or paragraphs and safe inline formatting.",
      example: 'richTextToHtml([{ type: "paragraph", children: [{ text: "Hello", bold: true }] }]);\n// => "<p><strong>Hello</strong></p>"',
    }],
  },
  contact: {
    module: "@carl.fyi/text/contact",
    functions: [
      {
        name: "isLikelyEmail",
        signature: "isLikelyEmail(value: unknown): value is string",
        summary: "Check whether a value has a plausible email-address shape.",
        remarks: "Applies a deliberately lightweight length and structure check. It is useful for UI feedback, not proof that an address exists and not a replacement for confirmation email flows.",
        parameters: [{ name: "value", type: "unknown", description: "The value to inspect." }],
        returns: "`true` when the value is a string with a plausible local part, `@`, and dotted domain.",
        example: 'isLikelyEmail("carl@example.com");\n// => true',
      },
      {
        name: "extractMentions",
        signature: "extractMentions(text: string, options?: MentionOptions): string[]",
        summary: "Extract unique mention names in their first-seen order.",
        remarks: "Mentions must begin at the start of the input or after whitespace. Results are lower-cased and deduplicated by default. A custom prefix must be exactly one character.",
        parameters: [
          { name: "text", type: "string", description: "The text to scan." },
          { name: "options.prefix", type: "string", description: "Single-character mention prefix.", optional: true, defaultValue: '"@"' },
          { name: "options.allowDots", type: "boolean", description: "Whether dots may appear inside mention names.", optional: true, defaultValue: "false" },
          { name: "options.caseSensitive", type: "boolean", description: "Preserve case and deduplicate with case sensitivity.", optional: true, defaultValue: "false" },
        ],
        returns: "An array of mention names without their prefix.",
        throws: ["`TypeError` when `prefix` is not exactly one character."],
        example: 'extractMentions("Hello @Ada and @grace_hopper, then @ada");\n// => ["ada", "grace_hopper"]',
      },
    ],
  },
} as const satisfies Record<TextToolId, TextToolDocumentation>;
