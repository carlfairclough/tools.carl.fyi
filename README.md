# tools.carl.fyi

Thirty-eight focused browser tools backed by the same implementations prepared for the `@carl.fyi` npm scope. Nothing is published automatically.

## Included tools

| Tool                                 | Package             | Export                                                  |
| ------------------------------------ | ------------------- | ------------------------------------------------------- |
| Ethereum address formatter           | `@carl.fyi/web3`    | `ethereumAddress` / `truncateEthereumAddress`           |
| Seeded mesh gradient                 | `@carl.fyi/visual`  | `seededMeshGradient`                                    |
| Deterministic image scatter          | `@carl.fyi/visual`  | `scatterImageLayout`                                    |
| Music identifier resolver            | `@carl.fyi/music`   | `parseMusicIdentifier`                                  |
| Keyword coverage                     | `@carl.fyi/text`    | `analyzeKeywordCoverage`                                |
| JSON extractor                       | `@carl.fyi/data`    | `extractJsonFromText`                                   |
| HTML-to-text cleaner                 | `@carl.fyi/text`    | `htmlToText`                                            |
| Markdown-to-text cleaner             | `@carl.fyi/text`    | `markdownToText`                                        |
| URL slug generator                   | `@carl.fyi/text`    | `slugify`                                               |
| Compact-number formatter             | `@carl.fyi/format`  | `compactNumber`                                         |
| Currency formatter                   | `@carl.fyi/format`  | `formatCurrency`                                        |
| Byte-size formatter                  | `@carl.fyi/format`  | `formatBytes`                                           |
| Duration formatter                   | `@carl.fyi/format`  | `formatDuration`                                        |
| Relative-time formatter              | `@carl.fyi/format`  | `formatTimeAgo`                                         |
| Cancellable function debounce        | `@carl.fyi/runtime` | `debounce`                                              |
| Exponential retry                    | `@carl.fyi/runtime` | `withBackoff`                                           |
| Immutable array ordering             | `@carl.fyi/data`    | `moveItem` / `applySavedOrder`                          |
| Safe filenames and paths             | `@carl.fyi/text`    | `sanitizeFileName` / `safeRelativePath`                 |
| Typed Result helpers                 | `@carl.fyi/runtime` | `ok` / `err` / `fromThrowable` / `fromPromise`          |
| Git branch-name generator            | `@carl.fyi/text`    | `branchSlug` / `ticketBranchName`                       |
| HTTP URL normaliser                  | `@carl.fyi/web`     | `normalizeHttpUrl` / `companyFromUrl`                   |
| Pagination parser                    | `@carl.fyi/web`     | `parsePagination` / `pageToOffset`                      |
| UUID validator                       | `@carl.fyi/web`     | `isUuid` / `normalizeUuid`                              |
| Unix timestamp converter             | `@carl.fyi/format`  | `unixSecondsToDate`                                     |
| Base64 inspector                     | `@carl.fyi/data`    | `inspectBase64` / `base64ByteLength`                    |
| Safe and Markdown-aware paths        | `@carl.fyi/text`    | `joinPath` / `isMarkdownNotePath` / `markdownNoteTitle` |
| Markdown note-link rewriter          | `@carl.fyi/text`    | `findMarkdownNoteLinks` / `renameMarkdownNoteLinks`     |
| Safe rich-text renderer              | `@carl.fyi/text`    | `richTextToHtml`                                        |
| SHA-256 and async cache              | `@carl.fyi/runtime` | `sha256Hex` / `createCachedAsyncFunction`               |
| Design-token compiler                | `@carl.fyi/visual`  | `compileTokens`                                         |
| Related-content ranking              | `@carl.fyi/text`    | `rankRelatedContent`                                    |
| IPFS gateway URL converter           | `@carl.fyi/web3`    | `ipfsToGatewayUrl`                                      |
| Email and mention extraction         | `@carl.fyi/text`    | `isLikelyEmail` / `extractMentions`                     |
| CSV encoder                          | `@carl.fyi/data`    | `toCsv` / `csvCell`                                     |
| Theme resolver                       | `@carl.fyi/visual`  | `resolveTheme`                                          |
| Secure random code generator         | `@carl.fyi/runtime` | `randomCode` / `randomString`                           |
| Date-prefix and date-range formatter | `@carl.fyi/format`  | `dateFromPrefixedPath` / `formatDateRange`              |
| Typography system generator          | `@carl.fyi/react`   | `createTypography` / `H1` / `H2` / `P`                  |

## Local development

```bash
npm install
npm run dev
```

PostHog analytics and privacy-masked session recordings are optional. To enable them, copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST` for your PostHog region. If either value is missing, analytics stays disabled and the site runs normally.

## Documentation standard

Every interactive catalogue item follows the shared [tool completion rules](docs/tool-completion-rules.md): representative controls, a visible result or safe preview, a complete TypeScript example, TSDoc-style API documentation, and the package install/import strip.

The nine public package boundaries and the rules for placing new tools are documented in [package architecture](docs/package-architecture.md).

Package metadata and source TSDoc are the documentation source of truth. `npm run docs:generate` compiles them into both the website API reference and a comprehensive README in every package; the development and site-build commands run this automatically. `npm run docs:check` fails when a package README has drifted from its source. Generated application files are ignored.

## Verification

```bash
npm test
```

This runs the package-level behaviour tests, builds the Vercel-compatible site, and checks the rendered HTML. Run `npm run build` for ESM JavaScript and TypeScript declarations for all nine npm packages, `npm run build:site` for the website, or `npm run build:all` for both.

## Package output

Each package compiles to its own `dist/` directory with:

- ESM JavaScript
- `.d.ts` declarations and declaration maps
- source maps
- explicit subpath exports
- MIT licence metadata

The repository-level MIT licence covers the clean-room implementations in this workspace. Code with uncertain company or sample provenance was used only as behavioural reference, not copied into the release sources.
