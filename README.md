# tools.carl.fyi

Forty-one focused browser tools backed by the same implementations prepared for the `@carl.fyi` npm scope. Nothing is published automatically.

## Included tools

| Tool | Package | Export |
|---|---|---|
| Ethereum address formatter | `@carl.fyi/web3` | `ethereumAddress` / `truncateEthereumAddress` |
| Seeded mesh gradient | `@carl.fyi/visual` | `seededMeshGradient` |
| Deterministic image scatter | `@carl.fyi/visual` | `scatterImageLayout` |
| Music identifier resolver | `@carl.fyi/web` | `parseMusicIdentifier` |
| Album match scorer | `@carl.fyi/music` | `scoreReleaseCandidate` |
| Keyword matcher | `@carl.fyi/keywords` | `analyzeKeywordMatch` |
| JSON extractor | `@carl.fyi/data` | `extractJsonFromText` |
| HTML-to-text cleaner | `@carl.fyi/text` | `htmlToText` |
| Markdown-to-text cleaner | `@carl.fyi/text` | `markdownToText` |
| URL slug generator | `@carl.fyi/text` | `slugify` |
| Compact-number formatter | `@carl.fyi/format` | `compactNumber` |
| Currency formatter | `@carl.fyi/format` | `formatCurrency` |
| Byte-size formatter | `@carl.fyi/format` | `formatBytes` |
| Duration formatter | `@carl.fyi/format` | `formatDuration` |
| Relative-time formatter | `@carl.fyi/format` | `formatTimeAgo` |
| Cancellable function debounce | `@carl.fyi/runtime` | `debounce` |
| Exponential retry | `@carl.fyi/runtime` | `withBackoff` |
| Immutable array ordering | `@carl.fyi/data` | `moveItem` / `applySavedOrder` |
| Safe filenames and paths | `@carl.fyi/text` | `sanitizeFileName` / `safeRelativePath` |
| Typed Result helpers | `@carl.fyi/runtime` | `ok` / `err` / `fromThrowable` / `fromPromise` |
| Git branch-name generator | `@carl.fyi/text` | `branchSlug` / `ticketBranchName` |
| HTTP URL normaliser | `@carl.fyi/web` | `normalizeHttpUrl` / `companyFromUrl` |
| Pagination parser | `@carl.fyi/web` | `parsePagination` / `pageToOffset` |
| UUID validator | `@carl.fyi/web` | `isUuid` / `normalizeUuid` |
| Unix timestamp converter | `@carl.fyi/format` | `unixSecondsToDate` |
| Base64 inspector | `@carl.fyi/data` | `inspectBase64` / `base64ByteLength` |
| Safe and Markdown-aware paths | `@carl.fyi/text` | `joinPath` / `isMarkdownNotePath` / `markdownNoteTitle` |
| Markdown note-link rewriter | `@carl.fyi/text` | `findMarkdownNoteLinks` / `renameMarkdownNoteLinks` |
| Safe rich-text renderer | `@carl.fyi/text` | `richTextToHtml` |
| SHA-256 and async cache | `@carl.fyi/runtime` | `sha256Hex` / `createCachedAsyncFunction` |
| Design-token compiler | `@carl.fyi/tokens` | `compileTokens` |
| Dependency-free PNG icon generator | `@carl.fyi/visual` | `createTerminalIcon` / `encodePngRgba` |
| AI token and cost estimator | `@carl.fyi/ai` | `estimateTokens` / `estimateModelCost` |
| Related-content ranking | `@carl.fyi/keywords` | `rankRelatedContent` |
| IPFS gateway URL converter | `@carl.fyi/web3` | `ipfsToGatewayUrl` |
| Email and mention extraction | `@carl.fyi/text` | `isLikelyEmail` / `extractMentions` |
| CSV encoder | `@carl.fyi/data` | `toCsv` / `csvCell` |
| Theme resolver | `@carl.fyi/tokens` | `resolveTheme` |
| Secure random code generator | `@carl.fyi/runtime` | `randomCode` / `randomString` |
| Date-prefix and date-range formatter | `@carl.fyi/format` | `dateFromPrefixedPath` / `formatDateRange` |
| Typography system generator | `@carl.fyi/typography` | `createTypography` / `H1` / `H2` / `P` |

## Local development

```bash
npm install
npm run dev
```

## Documentation standard

Every interactive catalogue item follows the shared [tool completion rules](docs/tool-completion-rules.md): representative controls, a visible result or safe preview, a complete TypeScript example, TSDoc-style API documentation, and the package install/import strip.

API reference content is compiled from package source TSDoc by `npm run docs:generate`. The development and site-build commands run this automatically; generated application files are ignored.

## Verification

```bash
npm test
```

This runs the package-level behaviour tests, builds the Vercel-compatible site, and checks the rendered HTML. Run `npm run build` for ESM JavaScript and TypeScript declarations for all twelve npm packages, `npm run build:site` for the website, or `npm run build:all` for both.

## Package output

Each package compiles to its own `dist/` directory with:

- ESM JavaScript
- `.d.ts` declarations and declaration maps
- source maps
- explicit subpath exports
- MIT licence metadata

The repository-level MIT licence covers the clean-room implementations in this workspace. Code with uncertain company or sample provenance was used only as behavioural reference, not copied into the release sources.
