"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { applySavedOrder, extractJsonFromText, inspectBase64, moveItem, parseJsonFromText, toCsv, type CsvValue } from "../packages/data/src/index";
import { compactNumber, dateFromPrefixedPath, formatBytes, formatCurrency, formatDateRange, formatDuration, formatTimeAgo, unixSecondsToDate } from "../packages/format/src/index";
import { analyzeKeywordMatch, rankRelatedContent } from "../packages/keywords/src/index";
import { pickBestReleaseMatch } from "../packages/music/src/index";
import { backoffDelay, debounce, fromThrowable, randomCode, sha256Hex, withBackoff } from "../packages/runtime/src/index";
import { branchSlug, extractMentions, htmlToText, isLikelyEmail, joinPath, markdownToText, renameMarkdownNoteLinks, richTextToHtml, safeRelativePath, sanitizeFileName, slugify, ticketBranchName } from "../packages/text/src/index";
import { compileTokens, resolveTheme, type ThemePreference, type TokenTree } from "../packages/tokens/src/index";
import { companyFromUrl, isUuid, normalizeHttpUrl, normalizeUuid, parseMusicIdentifier, parsePagination, type MusicIdentifier, type MusicPlatform } from "../packages/web/src/index";
import { buildBlockExplorerUrl, ethereumAddress, ipfsToGatewayUrl, isEthereumAddress } from "../packages/web3/src/index";
import { createTerminalIcon, pngDataUrl, scatterImageLayout, seededMeshGradient } from "../packages/visual/src/index";
import { estimateModelCost, estimateTokens } from "../packages/ai/src/index";
import { generateTypographySource, H1 as TypeH1, H2 as TypeH2, P as TypeP, Typography as TypographyProvider, type TypographySteps } from "../packages/typography/src/index";
import {
  aiToolDocumentation, dataToolDocumentation, formatToolDocumentation, keywordsToolDocumentation,
  musicToolDocumentation, runtimeToolDocumentation, textToolDocumentation, tokensToolDocumentation,
  typographyToolDocumentation, visualToolDocumentation, web3ToolDocumentation, webToolDocumentation,
  type DataToolId, type FormatToolId, type TextToolId,
} from "./generated/tool-documentation";
import { packages, type PackageName } from "./package-data";
import { ScatterTool } from "./scatter-tool";
import type { ToolDocumentation } from "./tool-documentation";
import { ToolUsageContext, useToolUsage } from "./tool-usage";
import { TypeScriptCode } from "./typescript-code";

type ToolId = "ethereum" | "mesh" | "scatter" | "music-id" | "album-match" | "keywords" | "json" | "html" | "markdown" | "slug" | "compact" | "currency" | "bytes" | "duration" | "time-ago" | "debounce" | "backoff" | "arrays" | "files" | "result" | "git-branch" | "url" | "pagination" | "uuid" | "timestamp" | "base64" | "markdown-path" | "markdown-links" | "rich-text" | "hash-cache" | "tokens" | "raster" | "ai-cost" | "relevance" | "ipfs" | "contact" | "csv" | "theme" | "random" | "date-range" | "typography";

const tools: ReadonlyArray<{ id: ToolId; number: string; title: string; shortTitle: string; description: string; category: string; packageName: string; importName: string }> = [
  { id: "ethereum", number: "01", title: "Ethereum address", shortTitle: "Ethereum\naddress", description: "Validate an address and create a compact, display-safe version.", category: "web3", packageName: "@carl.fyi/web3", importName: "buildBlockExplorerUrl, ethereumAddress" },
  { id: "mesh", number: "02", title: "Mesh gradient", shortTitle: "Mesh\ngradient", description: "Generate repeatable layered colour from any seed.", category: "visual", packageName: "@carl.fyi/visual", importName: "seededMeshGradient" },
  { id: "scatter", number: "03", title: "Image scatter", shortTitle: "Image\nscatter", description: "Compose collision-aware, seeded image layouts.", category: "visual", packageName: "@carl.fyi/visual", importName: "scatterImageLayout" },
  { id: "music-id", number: "04", title: "Music identifier", shortTitle: "Music\nidentifier", description: "Resolve namespaced music identifiers from provider URLs and URIs.", category: "web identifiers", packageName: "@carl.fyi/web", importName: "parseMusicIdentifier" },
  { id: "album-match", number: "05", title: "Album matcher", shortTitle: "Album\nmatcher", description: "Album titles often differ across regions, remasters and editions. Compare releases deterministically by title, artist and year.", category: "music", packageName: "@carl.fyi/music", importName: "pickBestReleaseMatch, scoreReleaseCandidate" },
  { id: "keywords", number: "06", title: "Keyword matcher", shortTitle: "Keyword\nmatcher", description: "Extract important terms from reference text and measure their coverage in another text.", category: "text analysis", packageName: "@carl.fyi/keywords", importName: "analyzeKeywordMatch, extractKeywords" },
  { id: "json", number: "07", title: "JSON extractor", shortTitle: "JSON\nextractor", description: "Pull the first complete object or array from messy text.", category: "data", packageName: "@carl.fyi/data", importName: "extractJsonFromText, parseJsonFromText" },
  { id: "html", number: "08", title: "HTML to text", shortTitle: "HTML\nto text", description: "Remove page chrome and markup while preserving readable structure.", category: "text", packageName: "@carl.fyi/text", importName: "htmlToText" },
  { id: "markdown", number: "09", title: "Markdown to text", shortTitle: "Markdown\nto text", description: "Remove formatting markers while keeping the words.", category: "text", packageName: "@carl.fyi/text", importName: "markdownToText" },
  { id: "slug", number: "10", title: "Slugify", shortTitle: "URL\nslugify", description: "Turn a title into a clean, bounded URL slug.", category: "text", packageName: "@carl.fyi/text", importName: "slugify" },
  { id: "compact", number: "11", title: "Compact number", shortTitle: "Compact\nnumber", description: "Format large values with readable K, M, B and T units.", category: "format", packageName: "@carl.fyi/format", importName: "compactNumber" },
  { id: "currency", number: "12", title: "Currency", shortTitle: "Currency\nformat", description: "Format ordinary and very small monetary values by locale.", category: "format", packageName: "@carl.fyi/format", importName: "formatCurrency" },
  { id: "bytes", number: "13", title: "Byte size", shortTitle: "Byte size\nformat", description: "Turn byte counts into decimal or binary display units.", category: "format", packageName: "@carl.fyi/format", importName: "formatBytes" },
  { id: "duration", number: "14", title: "Duration", shortTitle: "Duration\nformat", description: "Render milliseconds as clock or compact elapsed time.", category: "format", packageName: "@carl.fyi/format", importName: "formatDuration" },
  { id: "time-ago", number: "15", title: "Relative time", shortTitle: "Relative\ntime", description: "Describe a date relative to an injectable clock and locale.", category: "date", packageName: "@carl.fyi/format", importName: "formatTimeAgo" },
  { id: "debounce", number: "16", title: "Debounce", shortTitle: "Function\ndebounce", description: "Delay rapid calls with cancel, flush and pending controls.", category: "async", packageName: "@carl.fyi/runtime", importName: "debounce" },
  { id: "backoff", number: "17", title: "Retry backoff", shortTitle: "Retry\nbackoff", description: "Calculate and run bounded exponential retry schedules.", category: "async", packageName: "@carl.fyi/runtime", importName: "backoffDelay, withBackoff" },
  { id: "arrays", number: "18", title: "Array order", shortTitle: "Array\norder", description: "Move items immutably and reconcile saved identifier order.", category: "array", packageName: "@carl.fyi/data", importName: "applySavedOrder, moveItem" },
  { id: "files", number: "19", title: "Safe files", shortTitle: "Safe file\npaths", description: "Sanitise filenames and reject unsafe relative paths.", category: "files", packageName: "@carl.fyi/text", importName: "sanitizeFileName, safeRelativePath" },
  { id: "result", number: "20", title: "Result", shortTitle: "Typed\nresult", description: "Capture thrown and rejected operations in a serialisable Result.", category: "types", packageName: "@carl.fyi/runtime", importName: "fromThrowable" },
  { id: "git-branch", number: "21", title: "Git branch", shortTitle: "Git branch\nname", description: "Create safe, bounded branch names from tickets and titles.", category: "git", packageName: "@carl.fyi/text", importName: "ticketBranchName" },
  { id: "url", number: "22", title: "URL normaliser", shortTitle: "URL\nnormaliser", description: "Validate HTTP links, add a missing scheme and infer a host label.", category: "url", packageName: "@carl.fyi/web", importName: "companyFromUrl, normalizeHttpUrl" },
  { id: "pagination", number: "23", title: "Pagination", shortTitle: "Query\npagination", description: "Parse bounded page and limit values into a safe offset.", category: "http", packageName: "@carl.fyi/web", importName: "parsePagination" },
  { id: "uuid", number: "24", title: "UUID", shortTitle: "UUID\nvalidator", description: "Validate UUID structure, version and RFC variant.", category: "identifier", packageName: "@carl.fyi/web", importName: "isUuid, normalizeUuid" },
  { id: "timestamp", number: "25", title: "Unix timestamp", shortTitle: "Unix\ntimestamp", description: "Convert integer Unix seconds into an exact ISO date.", category: "date", packageName: "@carl.fyi/format", importName: "unixSecondsToDate" },
  { id: "base64", number: "26", title: "Base64 size", shortTitle: "Base64\nsize", description: "Inspect plain, URL-safe or data-URL Base64 without decoding it.", category: "encoding", packageName: "@carl.fyi/data", importName: "inspectBase64" },
  { id: "markdown-path", number: "27", title: "Join path", shortTitle: "Join\npath", description: "Join safe paths while preserving an optional protocol prefix.", category: "files", packageName: "@carl.fyi/text", importName: "joinPath" },
  { id: "markdown-links", number: "28", title: "Markdown links", shortTitle: "Markdown\nlinks", description: "Find and rewrite bare note links without touching code or ordinary links.", category: "markdown", packageName: "@carl.fyi/text", importName: "renameMarkdownNoteLinks" },
  { id: "rich-text", number: "29", title: "Rich text HTML", shortTitle: "Rich text\nto HTML", description: "Render a small rich-text AST as escaped, link-safe HTML.", category: "html", packageName: "@carl.fyi/text", importName: "richTextToHtml" },
  { id: "hash-cache", number: "30", title: "Content hash", shortTitle: "Content\nhash", description: "Create browser-safe SHA-256 keys for content-addressed caching.", category: "cache", packageName: "@carl.fyi/runtime", importName: "sha256Hex" },
  { id: "tokens", number: "31", title: "Design tokens", shortTitle: "Design token\ncompiler", description: "Compile nested tokens and aliases into CSS variables and DTCG JSON.", category: "tokens", packageName: "@carl.fyi/tokens", importName: "compileTokens" },
  { id: "raster", number: "32", title: "PNG icon", shortTitle: "PNG icon\ngenerator", description: "Generate deterministic RGBA PNG icons without image dependencies.", category: "visual", packageName: "@carl.fyi/visual", importName: "createTerminalIcon, pngDataUrl" },
  { id: "ai-cost", number: "33", title: "AI cost", shortTitle: "AI token\ncost", description: "Estimate tokens and invocation cost from configurable model rates.", category: "ai", packageName: "@carl.fyi/ai", importName: "estimateModelCost, estimateTokens" },
  { id: "relevance", number: "34", title: "Related content", shortTitle: "Related content\nranking", description: "Rank content using explainable tag and significant-term overlap.", category: "relevance", packageName: "@carl.fyi/keywords", importName: "rankRelatedContent" },
  { id: "ipfs", number: "35", title: "IPFS gateway", shortTitle: "IPFS gateway\nURL", description: "Convert validated IPFS URIs into path or subdomain gateway URLs.", category: "web3", packageName: "@carl.fyi/web3", importName: "ipfsToGatewayUrl" },
  { id: "contact", number: "36", title: "Email and mentions", shortTitle: "Email and\nmentions", description: "Check email-shaped values and extract deduplicated @mentions.", category: "text", packageName: "@carl.fyi/text", importName: "extractMentions" },
  { id: "csv", number: "37", title: "CSV encoder", shortTitle: "CSV\nencoder", description: "Turn JSON records into correctly escaped, column-stable CSV.", category: "data", packageName: "@carl.fyi/data", importName: "toCsv" },
  { id: "theme", number: "38", title: "Theme resolver", shortTitle: "Theme\nresolver", description: "Resolve light, dark and system preferences deterministically.", category: "theme", packageName: "@carl.fyi/tokens", importName: "resolveTheme" },
  { id: "random", number: "39", title: "Random code", shortTitle: "Secure random\ncode", description: "Generate unbiased, readable codes using cryptographic entropy.", category: "random", packageName: "@carl.fyi/runtime", importName: "randomCode" },
  { id: "date-range", number: "40", title: "Date range", shortTitle: "Date range\nformat", description: "Parse date-prefixed paths and format concise date ranges.", category: "date", packageName: "@carl.fyi/format", importName: "dateFromPrefixedPath, formatDateRange" },
  { id: "typography", number: "41", title: "Typography system", shortTitle: "Typography\nsystem", description: "Shape a small type scale and export semantic React text components.", category: "design system", packageName: "@carl.fyi/typography", importName: "generateTypographySource" },
];

const maxPackageTools = 5;

const exampleAddress = "0x1234567890abcdef1234567890ABCDEF12345678";
type ExampleMusicType = "artist" | "track" | "release";
const exampleMusicLinks: Record<MusicPlatform, Record<ExampleMusicType, string | null>> = {
  "spotify": {
    artist: "https://open.spotify.com/artist/3TVXtAsR1Inumwj472S9r4",
    track: "https://open.spotify.com/track/11dFghVXANMlKmJXsNCbNl",
    release: "https://open.spotify.com/album/4aawyAB9vmqN3uQ7FjRGTy?si=example",
  },
  "apple-music": {
    artist: "https://music.apple.com/gb/artist/john-coltrane/120250",
    track: "https://music.apple.com/gb/album/blue-train/1440852250?i=1440852254",
    release: "https://music.apple.com/gb/album/blue-train/1440852250",
  },
  "discogs": {
    artist: "https://www.discogs.com/artist/97545-John-Coltrane",
    track: null,
    release: "https://www.discogs.com/release/8128216-John-Coltrane-Blue-Train",
  },
  "deezer": {
    artist: "https://www.deezer.com/artist/120",
    track: "https://www.deezer.com/track/3135556",
    release: "https://www.deezer.com/album/302127",
  },
  "last-fm": {
    artist: "https://www.last.fm/music/John+Coltrane",
    track: "https://www.last.fm/music/John+Coltrane/_/Blue+Train",
    release: "https://www.last.fm/music/John+Coltrane/Blue+Train",
  },
  "musicbrainz": {
    artist: "https://musicbrainz.org/artist/b625448e-bf4a-41c3-a421-72ad46cdb831",
    track: "https://musicbrainz.org/recording/1f1fd94d-35f2-4ca4-8b29-01100caa2a19",
    release: "https://musicbrainz.org/release-group/12349ce8-2087-3d16-93da-70cd65621774",
  },
};
const serverScatterSeed = "scatter-header";
let browserScatterSeed: string | undefined;

function subscribeToScatterSeed() {
  return () => undefined;
}

function getBrowserScatterSeed() {
  browserScatterSeed ??= window.crypto.randomUUID();
  return browserScatterSeed;
}

function getServerScatterSeed() {
  return serverScatterSeed;
}

function CopyButton({ value, label = "Copy result" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    if (!value) return;
    await navigator.clipboard?.writeText(value);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }
  return <button type="button" onClick={copy} disabled={!value}>{copied ? "Copied" : label}</button>;
}

function CodeBlock({ code, label = "Usage · TypeScript", copyLabel = "Copy code", ariaLabel }: { code: string; label?: string; copyLabel?: string; ariaLabel?: string }) {
  return <figure className="code-block debounce-code" aria-label={ariaLabel}><figcaption><span>{label}</span><CopyButton value={code} label={copyLabel} /></figcaption><pre><code className="typescript-code"><TypeScriptCode code={code} /></code></pre></figure>;
}

function ApiDocumentation({ documentation }: { documentation: ToolDocumentation }) {
  return (
    <section className="api-documentation" aria-label={`API documentation for ${documentation.functions.map(({ name }) => name).join(" and ")}`}>
      <header className="api-documentation-heading">
        <div><h2>API reference</h2><strong>TSDoc</strong></div>
        <code>{documentation.module}</code>
      </header>
      {documentation.functions.map((api) => (
        <article className="api-function" key={api.name}>
          <h3><code>{api.signature}</code></h3>
          <p className="api-summary">{api.summary}</p>
          <dl className="api-details">
            <div><dt><code>@remarks</code></dt><dd>{api.remarks}</dd></div>
            {api.parameters.map((parameter) => (
              <div key={parameter.name}>
                <dt><code>@param {parameter.name}</code></dt>
                <dd><code>{parameter.type}{parameter.optional ? " (optional)" : ""}</code><span>{parameter.description}</span>{parameter.defaultValue && <small>Default: <code>{parameter.defaultValue}</code></small>}</dd>
              </div>
            ))}
            <div><dt><code>@returns</code></dt><dd>{api.returns}</dd></div>
            {api.throws?.map((statement) => <div key={statement}><dt><code>@throws</code></dt><dd>{statement}</dd></div>)}
          </dl>
          <div className="api-example"><span><code>@example</code></span><pre><code className="typescript-code"><TypeScriptCode code={api.example} /></code></pre></div>
        </article>
      ))}
    </section>
  );
}

/** Required layout shared by every documented package playground. */
function ToolCompletion({ code, documentation, kind, id, children }: { code: string; documentation: ToolDocumentation; kind: string; id: string; children: ReactNode }) {
  return (
    <div className="tool-form tool-completion" data-tool-kind={kind} data-tool={id}>
      {children}
      <CodeBlock code={code} ariaLabel={`TypeScript usage for ${documentation.functions.map(({ name }) => name).join(" and ")}`} />
      <ApiDocumentation documentation={documentation} />
    </div>
  );
}

function TextToolCompletion({ id, code, children }: { id: TextToolId; code: string; children: ReactNode }) {
  return <ToolCompletion id={id} kind="text" code={code} documentation={textToolDocumentation[id]}>{children}</ToolCompletion>;
}

function DataToolCompletion({ id, code, children }: { id: DataToolId; code: string; children: ReactNode }) {
  return <ToolCompletion id={id} kind="data" code={code} documentation={dataToolDocumentation[id]}>{children}</ToolCompletion>;
}

function FormatToolCompletion({ id, code, children }: { id: FormatToolId; code: string; children: ReactNode }) {
  return <ToolCompletion id={id} kind="format" code={code} documentation={formatToolDocumentation[id]}>{children}</ToolCompletion>;
}

const remainingToolDocumentation = {
  ethereum: { kind: "web3", documentation: web3ToolDocumentation.ethereum },
  mesh: { kind: "visual", documentation: visualToolDocumentation.mesh },
  scatter: { kind: "visual", documentation: visualToolDocumentation.scatter },
  "music-id": { kind: "web", documentation: webToolDocumentation["music-id"] },
  "album-match": { kind: "music", documentation: musicToolDocumentation["album-match"] },
  keywords: { kind: "keywords", documentation: keywordsToolDocumentation.keywords },
  debounce: { kind: "runtime", documentation: runtimeToolDocumentation.debounce },
  backoff: { kind: "runtime", documentation: runtimeToolDocumentation.backoff },
  result: { kind: "runtime", documentation: runtimeToolDocumentation.result },
  url: { kind: "web", documentation: webToolDocumentation.url },
  pagination: { kind: "web", documentation: webToolDocumentation.pagination },
  uuid: { kind: "web", documentation: webToolDocumentation.uuid },
  "hash-cache": { kind: "runtime", documentation: runtimeToolDocumentation["hash-cache"] },
  tokens: { kind: "tokens", documentation: tokensToolDocumentation.tokens },
  raster: { kind: "visual", documentation: visualToolDocumentation.raster },
  "ai-cost": { kind: "ai", documentation: aiToolDocumentation["ai-cost"] },
  relevance: { kind: "keywords", documentation: keywordsToolDocumentation.relevance },
  ipfs: { kind: "web3", documentation: web3ToolDocumentation.ipfs },
  theme: { kind: "tokens", documentation: tokensToolDocumentation.theme },
  random: { kind: "runtime", documentation: runtimeToolDocumentation.random },
  typography: { kind: "typography", documentation: typographyToolDocumentation.typography },
} as const;

type RemainingToolId = keyof typeof remainingToolDocumentation;

function sourceExample(kind: string, documentation: ToolDocumentation) {
  const imports = documentation.functions.map(({ name }) => name).join(", ");
  const examples = documentation.functions.map(({ example }) => example).join("\n\n");
  return `import { ${imports} } from "@carl.fyi/${kind}";\n\n${examples}`;
}

function RemainingToolCompletion({ id, children }: { id: RemainingToolId; children: ReactNode }) {
  const entry = remainingToolDocumentation[id];
  const [code, setCode] = useState(() => sourceExample(entry.kind, entry.documentation));
  return <ToolUsageContext.Provider value={setCode}><ToolCompletion id={id} kind={entry.kind} code={code} documentation={entry.documentation}>{children}</ToolCompletion></ToolUsageContext.Provider>;
}

function PackageStrip({ tool }: { tool: (typeof tools)[number] }) {
  const snippet = `import { ${tool.importName} } from "${tool.packageName}";`;
  return (
    <div className="package-strip" id="npm">
      <div><span>npm</span><code>npm i {tool.packageName}</code></div>
      <div><span>import</span><code>{snippet}</code></div>
      <CopyButton value={snippet} label="Copy import" />
    </div>
  );
}

function EthereumTool() {
  const [address, setAddress] = useState(exampleAddress);
  const [leadingCharsInput, setLeadingCharsInput] = useState("6");
  const [trailingCharsInput, setTrailingCharsInput] = useState("4");
  const [addressBreak, setAddressBreak] = useState("…");
  const [explorerUrl, setExplorerUrl] = useState("https://etherscan.io");
  const [resource, setResource] = useState<"address" | "tx" | "token" | "block">("address");
  const value = address.trim();
  const valid = isEthereumAddress(value);
  const parseOptionalCount = (input: string) => input === "" ? undefined : Number(input);
  const leadingChars = parseOptionalCount(leadingCharsInput);
  const trailingChars = parseOptionalCount(trailingCharsInput);
  const validOptions = [leadingChars, trailingChars].every((count) => count === undefined || (Number.isInteger(count) && count >= 0));
  const options = {
    ...(leadingChars === undefined ? {} : { leadingChars }),
    ...(trailingChars === undefined ? {} : { trailingChars }),
    ...(addressBreak === "" ? {} : { break: addressBreak }),
  };
  const short = valid && validOptions ? ethereumAddress(value, options) : "";
  const explorerResult = fromThrowable(() => valid ? buildBlockExplorerUrl(explorerUrl, resource, value) : "", (error) => error instanceof Error ? error.message : String(error));
  const explorer = explorerResult.ok ? explorerResult.value : "";
  const source = `import { buildBlockExplorerUrl, ethereumAddress } from "@carl.fyi/web3";\n\nconst display = ethereumAddress(${JSON.stringify(value)}, ${JSON.stringify(options)}); // options optional\n// ${valid && validOptions ? `=> ${JSON.stringify(short)}` : valid ? "throws RangeError" : "throws TypeError"}\n\nconst explorer = buildBlockExplorerUrl(${JSON.stringify(explorerUrl)}, ${JSON.stringify(resource)}, ${JSON.stringify(value)});\n// ${explorerResult.ok ? `=> ${JSON.stringify(explorer)}` : `throws ${JSON.stringify(explorerResult.error)}`}`;
  useToolUsage(source);
  const status = !valid ? "Invalid address" : !validOptions ? "Invalid options" : "Valid address";
  return <div className="tool-form"><label className="field"><span>address / identifier</span><textarea value={address} onChange={(event) => setAddress(event.target.value)} spellCheck={false} rows={3} /></label><div className="text-option-grid"><label className="field"><span>options.leadingChars</span><input type="number" min="0" step="1" value={leadingCharsInput} onChange={(event) => setLeadingCharsInput(event.target.value)} /></label><label className="field"><span>options.trailingChars</span><input type="number" min="0" step="1" value={trailingCharsInput} onChange={(event) => setTrailingCharsInput(event.target.value)} /></label><label className="field"><span>options.break</span><input value={addressBreak} onChange={(event) => setAddressBreak(event.target.value)} spellCheck={false} /></label><label className="field"><span>explorerUrl</span><input value={explorerUrl} onChange={(event) => setExplorerUrl(event.target.value)} /></label><label className="field"><span>resource</span><select value={resource} onChange={(event) => setResource(event.target.value as typeof resource)}><option value="address">Address</option><option value="tx">Transaction</option><option value="token">Token</option><option value="block">Block</option></select></label></div><div className="result-row"><div><span className="result-label">Truncated</span><output>{short || "—"}</output></div><span className={valid && validOptions ? "status valid" : "status invalid"}>{status}</span></div><div className="action-row"><a className={valid && explorerResult.ok ? "text-link" : "text-link disabled"} href={explorer || undefined} target="_blank" rel="noreferrer">Open explorer ↗</a><CopyButton value={short} /></div>{!explorerResult.ok && <p className="error-result">{explorerResult.error}</p>}</div>;
}

function MeshTool() {
  const [seed, setSeed] = useState("carl.fyi");
  const [stops, setStops] = useState(7);
  const [saturation, setSaturation] = useState(88);
  const [lightness, setLightness] = useState(72);
  const [spread, setSpread] = useState(55);
  const options = { stops, saturation, lightness, spread };
  const mesh = seededMeshGradient(seed, options);
  const css = `background-color: ${mesh.backgroundColor};\nbackground-image: ${mesh.backgroundImage};`;
  useToolUsage(`import { seededMeshGradient } from "@carl.fyi/visual";\n\nconst mesh = seededMeshGradient(${JSON.stringify(seed)}, ${JSON.stringify(options)}); // options optional\n// => ${JSON.stringify(mesh.backgroundColor)}`);
  return <div className="tool-form"><label className="field"><span>seed</span><input value={seed} onChange={(event) => setSeed(event.target.value)} /></label><div className="text-option-grid"><label className="field"><span>options.stops · {stops}</span><input type="range" min="2" max="16" value={stops} onChange={(event) => setStops(Number(event.target.value))} /></label><label className="field"><span>options.saturation · {saturation}%</span><input type="range" min="0" max="100" value={saturation} onChange={(event) => setSaturation(Number(event.target.value))} /></label><label className="field"><span>options.lightness · {lightness}%</span><input type="range" min="10" max="95" value={lightness} onChange={(event) => setLightness(Number(event.target.value))} /></label><label className="field"><span>options.spread · {spread}%</span><input type="range" min="20" max="90" value={spread} onChange={(event) => setSpread(Number(event.target.value))} /></label></div><div className="mesh-preview" style={{ backgroundColor: mesh.backgroundColor, backgroundImage: mesh.backgroundImage }}><span>{seed || "empty seed"}</span></div><div className="code-result"><code>{css}</code><CopyButton value={css} label="Copy CSS" /></div></div>;
}

function musicCodePreviewText(input: string, result: MusicIdentifier | null) {
  return `parseMusicIdentifier(${JSON.stringify(input.trim())});\n// => MusicIdentifier | null\n\n${result ? JSON.stringify(result, null, 2) : "null"}`;
}

function MusicCodePreview({ input, result }: { input: string; result: MusicIdentifier | null }) {
  const entries = result ? Object.entries(result) : [];
  const source = musicCodePreviewText(input, result);

  return (
    <figure className="music-code-preview" aria-label="TypeScript call and return value">
      <figcaption className="music-code-toolbar">
        <span className="music-code-filename">parser.ts</span>
        <span className={`music-code-state ${result ? "valid" : "invalid"}`}>{result ? "Parsed" : "No match"}</span>
        <span className="music-code-language">TypeScript</span>
        <CopyButton value={source} label="Copy code" />
      </figcaption>
      <pre aria-live="polite"><code><span className="syntax-function">parseMusicIdentifier</span><span>(</span><span className="syntax-string">{JSON.stringify(input.trim())}</span><span>);</span>{"\n"}<span className="syntax-comment">{"// => MusicIdentifier | null"}</span>{"\n\n"}{result ? <><span>{"{"}</span>{entries.map(([key, value], index) => <span key={key}>{"\n  "}<span className="syntax-key">{JSON.stringify(key)}</span><span>: </span><span className="syntax-string">{JSON.stringify(value)}</span><span>{index < entries.length - 1 ? "," : ""}</span></span>)}{"\n"}<span>{"}"}</span></> : <span className="syntax-null">null</span>}</code></pre>
    </figure>
  );
}

function MusicIdentifierTool() {
  const [platform, setPlatform] = useState<MusicPlatform>("spotify");
  const [entityType, setEntityType] = useState<ExampleMusicType>("release");
  const [input, setInput] = useState(exampleMusicLinks.spotify.release ?? "");
  const parsed = parseMusicIdentifier(input);
  useToolUsage(`import { parseMusicIdentifier } from "@carl.fyi/web";\n\nconst identifier = parseMusicIdentifier(${JSON.stringify(input.trim())});\n// => ${JSON.stringify(parsed)}`);
  function switchPlatform(nextPlatform: MusicPlatform) {
    const nextType = exampleMusicLinks[nextPlatform][entityType] ? entityType : "release";
    setPlatform(nextPlatform);
    setEntityType(nextType);
    setInput(exampleMusicLinks[nextPlatform][nextType] ?? "");
  }
  function switchEntityType(nextType: ExampleMusicType) {
    const nextInput = exampleMusicLinks[platform][nextType];
    if (!nextInput) return;
    setEntityType(nextType);
    setInput(nextInput);
  }
  function updateInput(nextInput: string) {
    setInput(nextInput);
    const nextIdentifier = parseMusicIdentifier(nextInput);
    if (!nextIdentifier) return;
    setPlatform(nextIdentifier.platform);
    if (nextIdentifier.type === "artist" || nextIdentifier.type === "track" || nextIdentifier.type === "release") {
      setEntityType(nextIdentifier.type);
    }
  }
  return <div className="tool-form"><div className="split music-link-controls"><label className="field"><span>Link or URI</span><textarea value={input} onChange={(event) => updateInput(event.target.value)} rows={3} /></label><label className="field"><span>Example provider</span><select value={platform} onChange={(event) => switchPlatform(event.target.value as MusicPlatform)}><option value="spotify">Spotify</option><option value="apple-music">Apple Music</option><option value="discogs">Discogs</option><option value="deezer">Deezer</option><option value="last-fm">Last.fm</option><option value="musicbrainz">MusicBrainz</option></select></label><label className="field"><span>Entity type</span><select value={entityType} onChange={(event) => switchEntityType(event.target.value as ExampleMusicType)}><option value="artist">Artist</option><option value="track" disabled={platform === "discogs"}>Track</option><option value="release">Release</option></select></label></div><div className="field"><span>Call and return value</span><MusicCodePreview input={input} result={parsed} /></div><div className="action-row">{parsed ? <a className="text-link" href={parsed.canonicalUrl} target="_blank" rel="noreferrer">Open canonical link ↗</a> : <span className="fine-print">No valid identifier found</span>}</div></div>;
}

function AlbumMatchTool() {
  const [target, setTarget] = useState({ title: "Blue Train", artist: "John Coltrane", year: "1957" });
  const [candidate, setCandidate] = useState({ id: "candidate", title: "Blue Train (Remastered)", artist: "John Coltrane", year: "1958" });
  const [verifiedAt, setVerifiedAt] = useState(0.75);
  const [minimum, setMinimum] = useState(0.4);
  const targetValue = { title: target.title, artist: target.artist, year: Number(target.year) || null };
  const candidateValue = { id: candidate.id, title: candidate.title, artist: candidate.artist, year: Number(candidate.year) || null };
  const options = { verifiedAt, minimum };
  const result = pickBestReleaseMatch(targetValue, [candidateValue], options);
  useToolUsage(`import { pickBestReleaseMatch, scoreReleaseCandidate } from "@carl.fyi/music";\n\nconst target = ${JSON.stringify(targetValue)};\nconst candidate = ${JSON.stringify(candidateValue)};\nconst score = scoreReleaseCandidate(target, candidate);\nconst match = pickBestReleaseMatch(target, [candidate], ${JSON.stringify(options)}); // options optional\n// => ${JSON.stringify(result.status)}`);
  const set = (side: "target" | "candidate", key: string, value: string) => side === "target" ? setTarget((current) => ({ ...current, [key]: value })) : setCandidate((current) => ({ ...current, [key]: value }));
  return <div className="tool-form"><div className="match-columns">{(["target", "candidate"] as const).map((side) => { const data = side === "target" ? target : candidate; return <fieldset key={side}><legend>{side === "target" ? "target" : "candidate"}</legend>{side === "candidate" && <label className="field"><span>id</span><input value={candidate.id} onChange={(event) => set("candidate", "id", event.target.value)} /></label>}<label className="field"><span>title</span><input value={data.title} onChange={(event) => set(side, "title", event.target.value)} /></label><label className="field"><span>artist</span><input value={data.artist} onChange={(event) => set(side, "artist", event.target.value)} /></label><label className="field"><span>year</span><input inputMode="numeric" value={data.year} onChange={(event) => set(side, "year", event.target.value)} /></label></fieldset>; })}</div><div className="split"><label className="field"><span>options.verifiedAt · {verifiedAt}</span><input type="range" min="0" max="1" step="0.05" value={verifiedAt} onChange={(event) => setVerifiedAt(Number(event.target.value))} /></label><label className="field"><span>options.minimum · {minimum}</span><input type="range" min="0" max="1" step="0.05" value={minimum} onChange={(event) => setMinimum(Number(event.target.value))} /></label></div><div className="score-row"><div className="score"><strong>{Math.round(result.score.confidence * 100)}</strong><span>% match</span></div><div className="score-breakdown"><span>Title <b>{Math.round(result.score.title * 100)}%</b></span><span>Artist <b>{Math.round(result.score.artist * 100)}%</b></span><span>Year <b>{Math.round(result.score.year * 100)}%</b></span></div><span className={`status ${result.status === "verified" ? "valid" : "invalid"}`}>{result.status}</span></div></div>;
}

function KeywordTool() {
  const [referenceText, setReferenceText] = useState("A component library should include accessible navigation, reusable form controls, design tokens and responsive layout primitives. Accessible components and design tokens are essential.");
  const [comparisonText, setComparisonText] = useState("This library provides accessible navigation, reusable form controls and responsive components.");
  const [maxKeywords, setMaxKeywords] = useState(25);
  const [phraseWeight, setPhraseWeight] = useState(2);
  const [extraStopwords, setExtraStopwords] = useState("");
  const options = { maxKeywords, phraseWeight, extraStopwords: extraStopwords.split(",").map((word) => word.trim()).filter(Boolean) };
  const result = analyzeKeywordMatch(referenceText, comparisonText, options);
  useToolUsage(`import { analyzeKeywordMatch, extractKeywords } from "@carl.fyi/keywords";\n\nconst reference = ${JSON.stringify(referenceText)};\nconst comparison = ${JSON.stringify(comparisonText)};\nconst options = ${JSON.stringify(options)};\nconst keywords = extractKeywords(reference, options); // options optional\nconst analysis = analyzeKeywordMatch(reference, comparison, options); // options optional\n// => ${result.score}%`);
  return <div className="tool-form"><div className="match-columns"><label className="field"><span>referenceText</span><textarea value={referenceText} onChange={(event) => setReferenceText(event.target.value)} rows={8} /></label><label className="field"><span>comparisonText</span><textarea value={comparisonText} onChange={(event) => setComparisonText(event.target.value)} rows={8} /></label></div><div className="text-option-grid"><label className="field"><span>options.maxKeywords</span><input type="number" min="1" value={maxKeywords} onChange={(event) => setMaxKeywords(Number(event.target.value))} /></label><label className="field"><span>options.phraseWeight</span><input type="number" min="1" step="0.5" value={phraseWeight} onChange={(event) => setPhraseWeight(Number(event.target.value))} /></label><label className="field"><span>options.extraStopwords · comma separated</span><input value={extraStopwords} onChange={(event) => setExtraStopwords(event.target.value)} /></label></div><div className="score-row"><div className="score"><strong>{result.score}</strong><span>% match</span></div><div className="keyword-list"><span>Missing</span>{result.missing.slice(0, 6).map((keyword) => <b key={keyword.key}>{keyword.display}</b>)}{result.missing.length === 0 && <b>Nothing</b>}</div></div></div>;
}

function JsonTool() {
  const [input, setInput] = useState('Here is the result:\n```json\n{"name":"carl.fyi","tools":["json","slugify"],"public":true}\n```');
  const extracted = extractJsonFromText(input);
  const parsed = parseJsonFromText(input);
  const formatted = parsed ? JSON.stringify(parsed, null, 2) : "";
  const source = `import { extractJsonFromText, parseJsonFromText } from "@carl.fyi/data";\n\nconst input = ${JSON.stringify(input)};\nconst extracted = extractJsonFromText(input);\n// => ${JSON.stringify(extracted)}\n\nconst parsed = parseJsonFromText(input);\n// => ${parsed === null ? "null" : JSON.stringify(parsed)}`;
  return <DataToolCompletion id="json" code={source}><div className="match-columns"><label className="field"><span>text · messy input</span><textarea value={input} onChange={(event) => setInput(event.target.value)} rows={10} /></label><div className="field"><span>Parsed JSON</span><pre className={formatted ? "text-result" : "text-result error-result"}>{formatted || "No parseable JSON object or array found."}</pre></div></div><div className="action-row"><span className="fine-print">{extracted ? `${extracted.length} characters extracted${parsed === null ? " · parsing failed" : ""}` : "No complete object or array"}</span><CopyButton value={formatted} /></div></DataToolCompletion>;
}

function HtmlTool() {
  const [input, setInput] = useState("<article><h1>Useful things</h1><p>Small tools, <strong>properly</strong> made.</p><script>console.log('ignored')</script><ul><li>Fast</li><li>Focused</li></ul></article>");
  const result = htmlToText(input);
  return <TextConversion id="html" functionName="htmlToText" inputLabel="HTML input" input={input} setInput={setInput} result={result} />;
}

function MarkdownTool() {
  const [input, setInput] = useState("# Useful things\n\nSmall tools, **properly** made.\n\n- Fast\n- Focused\n- [Available on npm](https://npmjs.com)");
  const result = markdownToText(input);
  return <TextConversion id="markdown" functionName="markdownToText" inputLabel="Markdown input" input={input} setInput={setInput} result={result} />;
}

function TextConversion({ id, functionName, inputLabel, input, setInput, result }: { id: "html" | "markdown"; functionName: "htmlToText" | "markdownToText"; inputLabel: string; input: string; setInput: (value: string) => void; result: string }) {
  const source = `import { ${functionName} } from "@carl.fyi/text";\n\nconst text = ${functionName}(${JSON.stringify(input)});\n// => ${JSON.stringify(result)}`;
  return <TextToolCompletion id={id} code={source}><div className="match-columns"><label className="field"><span>{inputLabel}</span><textarea value={input} onChange={(event) => setInput(event.target.value)} rows={10} /></label><div className="field"><span>Plain text</span><pre className="text-result prose-result">{result}</pre></div></div><div className="action-row"><span className="fine-print">{result.length} characters</span><CopyButton value={result} /></div></TextToolCompletion>;
}

function SlugTool() {
  const [input, setInput] = useState("Useful things for making things");
  const [separator, setSeparator] = useState("-");
  const [maxLength, setMaxLength] = useState(64);
  const [fallback, setFallback] = useState("untitled");
  const options = { separator, maxLength, fallback };
  const result = fromThrowable(() => slugify(input, options), (error) => error instanceof Error ? error.message : String(error));
  const optionsSource = `{\n  separator: ${JSON.stringify(separator)}, // optional\n  maxLength: ${maxLength}, // optional\n  fallback: ${JSON.stringify(fallback)}, // optional\n}`;
  const source = result.ok
    ? `import { slugify } from "@carl.fyi/text";\n\nconst options = ${optionsSource};\n\nconst slug = slugify(\n  ${JSON.stringify(input)},\n  options, // optional\n);\n// => ${JSON.stringify(result.value)}`
    : `import { slugify } from "@carl.fyi/text";\n\nconst options = ${optionsSource};\n\nslugify(\n  ${JSON.stringify(input)},\n  options, // optional\n);\n// throws: ${result.error}`;
  return <TextToolCompletion id="slug" code={source}>
    <label className="field"><span>Input · title or phrase</span><textarea value={input} onChange={(event) => setInput(event.target.value)} rows={3} /></label>
    <fieldset className="text-option-group"><legend><code>SlugifyOptions</code></legend><div className="text-option-grid">
      <label className="field"><span>options.separator</span><input value={separator} onChange={(event) => setSeparator(event.target.value)} spellCheck={false} /></label>
      <label className="field"><span>options.maxLength</span><input type="number" min="1" step="1" value={maxLength} onChange={(event) => setMaxLength(Number(event.target.value))} /></label>
      <label className="field"><span>options.fallback</span><input value={fallback} onChange={(event) => setFallback(event.target.value)} /></label>
    </div></fieldset>
    <div className="data-result"><span>{result.ok ? "Slug" : "Invalid options"}</span><output className={result.ok ? "" : "error-result"}>{result.ok ? result.value : result.error}</output><CopyButton value={result.ok ? result.value : ""} /></div>
  </TextToolCompletion>;
}

function numberFromInput(value: string) {
  return value.trim() === "" ? Number.NaN : Number(value);
}

function optionalNumberFromInput(value: string) {
  return value.trim() === "" ? undefined : Number(value);
}

function CompactNumberTool() {
  const [value, setValue] = useState("1250000");
  const [locale, setLocale] = useState("en-US");
  const [digitsInput, setDigitsInput] = useState("1");
  const digits = optionalNumberFromInput(digitsInput);
  const options = { ...(locale ? { locale } : {}), ...(digits === undefined ? {} : { maximumFractionDigits: digits }) };
  const result = fromThrowable(() => compactNumber(numberFromInput(value), options), (error) => error instanceof Error ? error.message : String(error));
  const optionLines = [locale ? `  locale: ${JSON.stringify(locale)}, // optional` : "", digits === undefined ? "" : `  maximumFractionDigits: Number(${JSON.stringify(digitsInput)}), // optional`].filter(Boolean).join("\n");
  const source = `import { compactNumber } from "@carl.fyi/format";\n\nconst value = Number(${JSON.stringify(value)});\nconst options = {\n${optionLines}\n} as const;\nconst compact = compactNumber(\n  value,\n  options, // optional\n);\n// ${result.ok ? `=> ${JSON.stringify(result.value)}` : `throws: ${result.error}`}`;
  return <FormatToolCompletion id="compact" code={source}><label className="field"><span>value · finite number</span><input inputMode="decimal" value={value} onChange={(event) => setValue(event.target.value)} /></label><fieldset className="text-option-group"><legend><code>CompactNumberOptions</code></legend><div className="split"><label className="field"><span>options.locale · empty uses runtime</span><input value={locale} onChange={(event) => setLocale(event.target.value)} /></label><label className="field"><span>options.maximumFractionDigits · empty uses dynamic default</span><input type="number" min="0" max="20" step="1" value={digitsInput} onChange={(event) => setDigitsInput(event.target.value)} /></label></div></fieldset><div className="data-result"><span>{result.ok ? "Compact value" : "Invalid number or options"}</span><output>{result.ok ? result.value : result.error}</output><CopyButton value={result.ok ? result.value : ""} /></div></FormatToolCompletion>;
}

function CurrencyTool() {
  const [value, setValue] = useState("0.00425");
  const [currency, setCurrency] = useState("USD");
  const [locale, setLocale] = useState("en-US");
  const [maximumDigitsInput, setMaximumDigitsInput] = useState("6");
  const [minimumDigitsInput, setMinimumDigitsInput] = useState("0");
  const maximumFractionDigits = optionalNumberFromInput(maximumDigitsInput);
  const minimumFractionDigits = optionalNumberFromInput(minimumDigitsInput);
  const options = { ...(currency ? { currency } : {}), ...(locale ? { locale } : {}), ...(maximumFractionDigits === undefined ? {} : { maximumFractionDigits }), ...(minimumFractionDigits === undefined ? {} : { minimumFractionDigits }) };
  const result = fromThrowable(() => formatCurrency(numberFromInput(value), options), (error) => error instanceof Error ? error.message : String(error));
  const optionLines = [currency ? `  currency: ${JSON.stringify(currency)}, // optional` : "", locale ? `  locale: ${JSON.stringify(locale)}, // optional` : "", maximumFractionDigits === undefined ? "" : `  maximumFractionDigits: Number(${JSON.stringify(maximumDigitsInput)}), // optional`, minimumFractionDigits === undefined ? "" : `  minimumFractionDigits: Number(${JSON.stringify(minimumDigitsInput)}), // optional`].filter(Boolean).join("\n");
  const source = `import { formatCurrency } from "@carl.fyi/format";\n\nconst value = Number(${JSON.stringify(value)});\nconst options = {\n${optionLines}\n} as const;\nconst formatted = formatCurrency(\n  value,\n  options, // optional\n);\n// ${result.ok ? `=> ${JSON.stringify(result.value)}` : `throws: ${result.error}`}`;
  return <FormatToolCompletion id="currency" code={source}><label className="field"><span>value · monetary amount</span><input inputMode="decimal" value={value} onChange={(event) => setValue(event.target.value)} /></label><fieldset className="text-option-group"><legend><code>CurrencyOptions</code></legend><div className="text-option-grid"><label className="field"><span>options.currency</span><input value={currency} onChange={(event) => setCurrency(event.target.value.toUpperCase())} maxLength={3} /></label><label className="field"><span>options.locale</span><input value={locale} onChange={(event) => setLocale(event.target.value)} /></label><label className="field"><span>options.maximumFractionDigits · empty uses dynamic default</span><input type="number" min="0" max="20" value={maximumDigitsInput} onChange={(event) => setMaximumDigitsInput(event.target.value)} /></label><label className="field"><span>options.minimumFractionDigits</span><input type="number" min="0" max="20" value={minimumDigitsInput} onChange={(event) => setMinimumDigitsInput(event.target.value)} /></label></div></fieldset><div className="data-result"><span>{result.ok ? "Formatted amount" : "Invalid amount or options"}</span><output>{result.ok ? result.value : result.error}</output><CopyButton value={result.ok ? result.value : ""} /></div></FormatToolCompletion>;
}

function BytesTool() {
  const [value, setValue] = useState("18372910");
  const [base, setBase] = useState<1000 | 1024>(1024);
  const [digitsInput, setDigitsInput] = useState("1");
  const [locale, setLocale] = useState("en-US");
  const maximumFractionDigits = optionalNumberFromInput(digitsInput);
  const options = { base, ...(maximumFractionDigits === undefined ? {} : { maximumFractionDigits }), ...(locale ? { locale } : {}) };
  const result = fromThrowable(() => formatBytes(numberFromInput(value), options), (error) => error instanceof Error ? error.message : String(error));
  const optionLines = [`  base: ${base}, // optional`, maximumFractionDigits === undefined ? "" : `  maximumFractionDigits: Number(${JSON.stringify(digitsInput)}), // optional`, locale ? `  locale: ${JSON.stringify(locale)}, // optional` : ""].filter(Boolean).join("\n");
  const source = `import { formatBytes } from "@carl.fyi/format";\n\nconst bytes = Number(${JSON.stringify(value)});\nconst options = {\n${optionLines}\n} as const;\nconst formatted = formatBytes(\n  bytes,\n  options, // optional\n);\n// ${result.ok ? `=> ${JSON.stringify(result.value)}` : `throws: ${result.error}`}`;
  return <FormatToolCompletion id="bytes" code={source}><label className="field"><span>bytes · non-negative count</span><input inputMode="decimal" value={value} onChange={(event) => setValue(event.target.value)} /></label><fieldset className="text-option-group"><legend><code>ByteFormatOptions</code></legend><div className="text-option-grid"><label className="field"><span>options.base</span><select value={base} onChange={(event) => setBase(Number(event.target.value) as 1000 | 1024)}><option value="1024">1024 · binary KiB</option><option value="1000">1000 · decimal kB</option></select></label><label className="field"><span>options.maximumFractionDigits · empty uses dynamic default</span><input type="number" min="0" max="20" value={digitsInput} onChange={(event) => setDigitsInput(event.target.value)} /></label><label className="field"><span>options.locale · empty uses runtime</span><input value={locale} onChange={(event) => setLocale(event.target.value)} /></label></div></fieldset><div className="data-result"><span>{result.ok ? "File size" : "Invalid byte count or options"}</span><output>{result.ok ? result.value : result.error}</output><CopyButton value={result.ok ? result.value : ""} /></div></FormatToolCompletion>;
}

function DurationTool() {
  const [value, setValue] = useState("3726500");
  const [style, setStyle] = useState<"clock" | "short">("clock");
  const [includeMilliseconds, setIncludeMilliseconds] = useState(true);
  const options = { style, includeMilliseconds };
  const result = fromThrowable(() => formatDuration(numberFromInput(value), options), (error) => error instanceof Error ? error.message : String(error));
  const source = `import { formatDuration } from "@carl.fyi/format";\n\nconst milliseconds = Number(${JSON.stringify(value)});\nconst options = {\n  style: ${JSON.stringify(style)}, // optional\n  includeMilliseconds: ${includeMilliseconds}, // optional\n} as const;\nconst formatted = formatDuration(\n  milliseconds,\n  options, // optional\n);\n// ${result.ok ? `=> ${JSON.stringify(result.value)}` : `throws: ${result.error}`}`;
  return <FormatToolCompletion id="duration" code={source}><label className="field"><span>milliseconds · elapsed duration</span><input inputMode="decimal" value={value} onChange={(event) => setValue(event.target.value)} /></label><fieldset className="text-option-group"><legend><code>DurationOptions</code></legend><div className="split"><label className="field"><span>options.style</span><select value={style} onChange={(event) => setStyle(event.target.value as typeof style)}><option value="clock">Clock</option><option value="short">Short</option></select></label><label className="check-field text-option-check"><input type="checkbox" checked={includeMilliseconds} onChange={(event) => setIncludeMilliseconds(event.target.checked)} /><span>options.includeMilliseconds · {style === "short" ? "ignored in short style" : "clock fraction"}</span></label></div></fieldset><div className="data-result"><span>{result.ok ? "Duration" : "Invalid duration"}</span><output>{result.ok ? result.value : result.error}</output><CopyButton value={result.ok ? result.value : ""} /></div></FormatToolCompletion>;
}

function utcDateFromControl(value: string) {
  return new Date(value ? `${value}:00.000Z` : Number.NaN);
}

function TimeAgoTool() {
  const [valueInput, setValueInput] = useState("2026-08-25T12:00");
  const [nowInput, setNowInput] = useState("2026-08-26T12:00");
  const [locale, setLocale] = useState("en");
  const [numeric, setNumeric] = useState<Intl.RelativeTimeFormatNumeric>("auto");
  const value = utcDateFromControl(valueInput);
  const now = utcDateFromControl(nowInput);
  const options = { now, ...(locale ? { locale } : {}), numeric };
  const result = fromThrowable(() => formatTimeAgo(value, options), (error) => error instanceof Error ? error.message : String(error));
  const source = `import { formatTimeAgo } from "@carl.fyi/format";\n\nconst value = new Date(${JSON.stringify(valueInput ? `${valueInput}:00.000Z` : "invalid")});\nconst options = {\n  now: new Date(${JSON.stringify(nowInput ? `${nowInput}:00.000Z` : "invalid")}), // optional\n${locale ? `  locale: ${JSON.stringify(locale)}, // optional\n` : ""}  numeric: ${JSON.stringify(numeric)}, // optional\n} as const;\nconst relative = formatTimeAgo(\n  value,\n  options, // optional\n);\n// ${result.ok ? `=> ${JSON.stringify(result.value)}` : `throws: ${result.error}`}`;
  return <FormatToolCompletion id="time-ago" code={source}><div className="split"><label className="field"><span>value · UTC date and time</span><input type="datetime-local" value={valueInput} onChange={(event) => setValueInput(event.target.value)} /></label><label className="field"><span>options.now · UTC reference clock</span><input type="datetime-local" value={nowInput} onChange={(event) => setNowInput(event.target.value)} /></label></div><fieldset className="text-option-group"><legend><code>TimeAgoOptions</code></legend><div className="split"><label className="field"><span>options.locale · empty uses runtime</span><input value={locale} onChange={(event) => setLocale(event.target.value)} /></label><label className="field"><span>options.numeric</span><select value={numeric} onChange={(event) => setNumeric(event.target.value as typeof numeric)}><option value="auto">Auto · yesterday</option><option value="always">Always · 1 day ago</option></select></label></div></fieldset><div className="data-result"><span>{result.ok ? "Relative time · deterministic UTC preview" : "Invalid date or options"}</span><output>{result.ok ? result.value : result.error}</output><CopyButton value={result.ok ? result.value : ""} /></div></FormatToolCompletion>;
}

function DebounceTool() {
  const [input, setInput] = useState("Type quickly here");
  const [output, setOutput] = useState(input);
  const [waitMs, setWaitMs] = useState(600);
  const delayed = useMemo(() => debounce((value: string) => setOutput(value), waitMs), [waitMs]);
  useEffect(() => () => delayed.cancel(), [delayed]);
  useToolUsage(`import { debounce } from "@carl.fyi/runtime";\n\nconst update = debounce((value: string) => console.log(value), ${waitMs});\nupdate(${JSON.stringify(input)});\n// Call update.cancel() during cleanup, or update.flush() to run now.`);
  function change(value: string) { setInput(value); delayed(value); }
  return <div className="tool-form"><div className="split"><label className="field"><span>Input</span><textarea value={input} onChange={(event) => change(event.target.value)} rows={4} /></label><label className="field"><span>Delay · {waitMs}ms</span><input type="range" min="100" max="2000" step="100" value={waitMs} onChange={(event) => setWaitMs(Number(event.target.value))} /></label></div><div className="data-result"><span>Debounced value {delayed.pending() ? "· waiting" : ""}</span><output>{output || "—"}</output><button type="button" onClick={() => delayed.flush()} disabled={!delayed.pending()}>Flush now</button></div></div>;
}

function BackoffTool() {
  const [base, setBase] = useState(250);
  const [retries, setRetries] = useState(5);
  const [factor, setFactor] = useState(2);
  const [maxDelayMs, setMaxDelayMs] = useState(30000);
  const [jitter, setJitter] = useState(0);
  const [demo, setDemo] = useState<{ phase: "idle" | "running" | "complete" | "cancelled"; activeRetry: number | null; completedRetries: number }>({ phase: "idle", activeRetry: null, completedRetries: 0 });
  const demoController = useRef<AbortController | null>(null);
  const timing = { baseDelayMs: base, factor, maxDelayMs, jitter, random: () => 0.5 };
  const delays = Array.from({ length: retries }, (_, attempt) => backoffDelay(attempt, timing));
  useToolUsage(`import { backoffDelay, withBackoff } from "@carl.fyi/runtime";\n\nconst timing = { baseDelayMs: ${base}, factor: ${factor}, maxDelayMs: ${maxDelayMs}, jitter: ${jitter}, random: () => 0.5 };\nconst delays = Array.from({ length: ${retries} }, (_, attempt) => backoffDelay(attempt, timing)); // options optional\n\nconst controller = new AbortController();\nconst value = await withBackoff(async (attempt) => {\n  if (attempt < ${retries}) throw new Error("Simulated failure");\n  return "complete";\n}, { ...timing, retries: ${retries}, signal: controller.signal, shouldRetry: () => true, onRetry: console.info }); // options optional`);

  useEffect(() => () => {
    demoController.current?.abort();
    demoController.current = null;
  }, []);

  async function runDemo() {
    if (demoController.current) {
      demoController.current.abort();
      return;
    }

    const controller = new AbortController();
    demoController.current = controller;
    setDemo({ phase: "running", activeRetry: null, completedRetries: 0 });

    const sleep = (milliseconds: number) => new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(finish, milliseconds);
      function finish() {
        controller.signal.removeEventListener("abort", cancel);
        resolve();
      }
      function cancel() {
        window.clearTimeout(timer);
        reject(controller.signal.reason ?? new DOMException("Aborted", "AbortError"));
      }
      controller.signal.addEventListener("abort", cancel, { once: true });
    });

    try {
      await withBackoff(async (attempt) => {
        if (attempt < retries) throw new Error("Simulated failure");
      }, {
        retries,
        baseDelayMs: base,
        factor,
        maxDelayMs,
        jitter,
        random: () => 0.5,
        signal: controller.signal,
        sleep,
        onRetry: (_error, attempt) => setDemo({ phase: "running", activeRetry: attempt, completedRetries: attempt - 1 }),
      });
      if (demoController.current === controller) setDemo({ phase: "complete", activeRetry: null, completedRetries: retries });
    } catch {
      if (demoController.current === controller) setDemo({ phase: "cancelled", activeRetry: null, completedRetries: 0 });
    } finally {
      if (demoController.current === controller) demoController.current = null;
    }
  }

  const demoStatus = demo.phase === "running"
    ? demo.activeRetry === null ? "Starting…" : `Waiting for retry ${demo.activeRetry}`
    : demo.phase === "complete" ? `Succeeded on attempt ${retries + 1}`
    : demo.phase === "cancelled" ? "Cancelled"
    : "Ready";

  return <div className="tool-form"><div className="text-option-grid"><label className="field"><span>options.baseDelayMs · {base}ms</span><input type="range" min="50" max="2000" step="50" value={base} disabled={demo.phase === "running"} onChange={(event) => setBase(Number(event.target.value))} /></label><label className="field"><span>options.retries · {retries}</span><input type="range" min="1" max="8" value={retries} disabled={demo.phase === "running"} onChange={(event) => setRetries(Number(event.target.value))} /></label><label className="field"><span>options.factor</span><input type="number" min="1" step="0.5" value={factor} disabled={demo.phase === "running"} onChange={(event) => setFactor(Number(event.target.value))} /></label><label className="field"><span>options.maxDelayMs</span><input type="number" min="1" step="100" value={maxDelayMs} disabled={demo.phase === "running"} onChange={(event) => setMaxDelayMs(Number(event.target.value))} /></label><label className="field"><span>options.jitter · {jitter}</span><input type="range" min="0" max="1" step="0.1" value={jitter} disabled={demo.phase === "running"} onChange={(event) => setJitter(Number(event.target.value))} /></label></div><ol className="retry-schedule">{delays.map((delay, index) => <li key={index} className={demo.activeRetry === index + 1 ? "active" : demo.completedRetries > index ? "complete" : ""}><span>Retry {index + 1}</span><b>{formatDuration(delay, { includeMilliseconds: true })}</b></li>)}</ol><div className="action-row"><span className={`status ${demo.phase === "complete" ? "valid" : demo.phase === "running" ? "pending" : ""}`} aria-live="polite">{demoStatus}</span><button type="button" onClick={runDemo}>{demo.phase === "running" ? "Abort demo" : "Run demo"}</button></div><p className="fine-print">Deterministic random source; injected sleep, retry predicate, callback, and abort signal are exercised by the demo.</p></div>;
}

function ArraysTool() {
  const [mode, setMode] = useState<"move" | "restore">("move");
  const [input, setInput] = useState("alpha, bravo, charlie, delta");
  const [savedInput, setSavedInput] = useState("delta, alpha");
  const [idStrategy, setIdStrategy] = useState<"identity" | "lowercase">("identity");
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(2);
  const items = input.split(",").map((item) => item.trim()).filter(Boolean);
  const savedIds = savedInput.split(",").map((item) => item.trim()).filter(Boolean);
  const maxIndex = Math.max(0, items.length - 1);
  const effectiveFrom = Math.min(from, maxIndex);
  const effectiveTo = Math.min(to, maxIndex);
  const getId = (item: string) => idStrategy === "lowercase" ? item.toLowerCase() : item;
  const result = fromThrowable(
    () => mode === "move" ? moveItem(items, effectiveFrom, effectiveTo) : applySavedOrder(items, savedIds, getId),
    (error) => error instanceof Error ? error.message : String(error),
  );
  const source = mode === "move"
    ? `import { moveItem } from "@carl.fyi/data";\n\nconst items = ${JSON.stringify(items)};\nconst reordered = moveItem(items, ${effectiveFrom}, ${effectiveTo});\n// ${result.ok ? `=> ${JSON.stringify(result.value)}` : `throws RangeError: ${result.error}`}`
    : `import { applySavedOrder } from "@carl.fyi/data";\n\nconst items = ${JSON.stringify(items)};\nconst savedIds = ${JSON.stringify(savedIds)};\nconst getId = (item: string) => ${idStrategy === "lowercase" ? "item.toLowerCase()" : "item"};\n\nconst reordered = applySavedOrder(items, savedIds, getId);\n// => ${result.ok ? JSON.stringify(result.value) : "[]"}`;

  return <DataToolCompletion id="arrays" code={source}>
    <div className="array-mode-switch" role="group" aria-label="Array order operation">
      <button type="button" aria-pressed={mode === "move"} onClick={() => setMode("move")}>Move item</button>
      <button type="button" aria-pressed={mode === "restore"} onClick={() => setMode("restore")}>Restore order</button>
    </div>
    <p className="array-mode-description">{mode === "move" ? "Move one item to a new index. The original array stays unchanged." : "Reapply a stored list of IDs. Items not in that list are appended in their current order."}</p>
    <label className="field"><span>items · comma-separated</span><textarea value={input} onChange={(event) => setInput(event.target.value)} rows={3} /></label>
    <fieldset className="text-option-group" disabled={mode !== "move"}><legend><code>moveItem</code> parameters {mode !== "move" && "· select Move item to edit"}</legend><div className="split range-field">
      <label className="field"><span>fromIndex · {items[effectiveFrom] ?? "none"} ({effectiveFrom})</span><input type="range" min="0" max={maxIndex} value={effectiveFrom} disabled={!items.length} onChange={(event) => setFrom(Number(event.target.value))} /></label>
      <label className="field"><span>toIndex · {effectiveTo}</span><input type="range" min="0" max={maxIndex} value={effectiveTo} disabled={!items.length} onChange={(event) => setTo(Number(event.target.value))} /></label>
    </div></fieldset>
    <fieldset className="text-option-group" disabled={mode !== "restore"}><legend><code>applySavedOrder</code> parameters {mode !== "restore" && "· select Restore order to edit"}</legend><div className="split range-field"><label className="field"><span>savedIds · comma-separated</span><input value={savedInput} onChange={(event) => setSavedInput(event.target.value)} /></label><label className="field"><span>getId · identifier strategy</span><select value={idStrategy} onChange={(event) => setIdStrategy(event.target.value as typeof idStrategy)}><option value="identity">Use item text</option><option value="lowercase">Lower-case item text</option></select></label></div></fieldset>
    <div className="data-result"><span>{result.ok ? "Reordered copy · source unchanged" : "Invalid array operation"}</span><output>{result.ok ? JSON.stringify(result.value) : result.error}</output><CopyButton value={result.ok ? JSON.stringify(result.value) : ""} /></div>
  </DataToolCompletion>;
}

const fileToolDefaults = {
  fileName: "Q3/Q4: final?.pdf",
  replacement: "-",
  maxLength: 255,
  fallback: "untitled",
  path: "notes/2026/plan.md",
  allowHidden: false,
} as const;

function positiveIntegerParam(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return value !== undefined && Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function replaceUrlParams(values: Readonly<Record<string, string | null>>) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  for (const [name, value] of Object.entries(values)) {
    if (value === null) url.searchParams.delete(name);
    else url.searchParams.set(name, value);
  }
  window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
}

function FilesTool({ initialParams = {} }: { initialParams?: Readonly<Record<string, string>> }) {
  const [fileName, setFileName] = useState(initialParams.fileName ?? fileToolDefaults.fileName);
  const [replacement, setReplacement] = useState(initialParams.replacement ?? fileToolDefaults.replacement);
  const [maxLength, setMaxLength] = useState(() => positiveIntegerParam(initialParams.maxLength, fileToolDefaults.maxLength));
  const [fallback, setFallback] = useState(initialParams.fallback ?? fileToolDefaults.fallback);
  const [path, setPath] = useState(initialParams.path ?? fileToolDefaults.path);
  const [allowHidden, setAllowHidden] = useState(initialParams.allowHidden === undefined ? fileToolDefaults.allowHidden : initialParams.allowHidden === "true");
  const fileNameOptions = { replacement, maxLength, fallback };
  const pathOptions = { allowHidden };
  const clean = fromThrowable(() => sanitizeFileName(fileName, fileNameOptions), (error) => error instanceof Error ? error.message : String(error));
  const safePath = safeRelativePath(path, pathOptions);
  const source = `import { safeRelativePath, sanitizeFileName } from "@carl.fyi/text";\n\nconst fileNameOptions = {\n  replacement: ${JSON.stringify(replacement)}, // optional\n  maxLength: ${maxLength}, // optional\n  fallback: ${JSON.stringify(fallback)}, // optional\n};\nconst fileName = sanitizeFileName(\n  ${JSON.stringify(fileName)},\n  fileNameOptions, // optional\n);\n// => ${clean.ok ? JSON.stringify(clean.value) : `throws: ${clean.error}`}\n\nconst pathOptions = {\n  allowHidden: ${allowHidden}, // optional\n};\nconst path = safeRelativePath(\n  ${JSON.stringify(path)},\n  pathOptions, // optional\n);\n// => ${JSON.stringify(safePath)}`;

  useEffect(() => replaceUrlParams({
    tool: "files",
    fileName,
    replacement,
    maxLength: String(maxLength),
    fallback,
    path,
    allowHidden: String(allowHidden),
  }), [allowHidden, fallback, fileName, maxLength, path, replacement]);

  return <TextToolCompletion id="files" code={source}>
    <label className="field"><span>input · filename</span><input value={fileName} onChange={(event) => setFileName(event.target.value)} /></label>
    <fieldset className="text-option-group"><legend><code>SanitizeFileNameOptions</code></legend><div className="text-option-grid">
      <label className="field"><span>options.replacement</span><input value={replacement} onChange={(event) => setReplacement(event.target.value)} spellCheck={false} /></label>
      <label className="field"><span>options.maxLength</span><input type="number" min="1" step="1" value={maxLength} onChange={(event) => setMaxLength(Number(event.target.value))} /></label>
      <label className="field"><span>options.fallback</span><input value={fallback} onChange={(event) => setFallback(event.target.value)} /></label>
    </div></fieldset>
    <label className="field"><span>input · relative path</span><input value={path} onChange={(event) => setPath(event.target.value)} /></label>
    <fieldset className="text-option-group"><legend><code>safeRelativePath options</code></legend><label className="check-field"><input type="checkbox" checked={allowHidden} onChange={(event) => setAllowHidden(event.target.checked)} /><span>options.allowHidden</span></label></fieldset>
    <div className="split text-tool-results"><div className="mini-result"><b>Sanitised filename</b><code className={clean.ok ? "" : "error-result"}>{clean.ok ? clean.value : clean.error}</code></div><div className="mini-result"><b>Safe relative path</b><code>{safePath ?? "null · unsafe path"}</code></div></div>
  </TextToolCompletion>;
}

function ResultTool() {
  const [input, setInput] = useState('{"name":"carl.fyi","ok":true}');
  const result = fromThrowable(() => JSON.parse(input) as unknown, (error) => error instanceof Error ? error.message : String(error));
  const serialised = JSON.stringify(result, null, 2);
  useToolUsage(`import { fromThrowable } from "@carl.fyi/runtime";\n\nconst result = fromThrowable(\n  () => JSON.parse(${JSON.stringify(input)}),\n  (error) => error instanceof Error ? error.message : String(error), // optional\n);\n// => ${JSON.stringify(result)}`);
  return <div className="tool-form"><div className="match-columns"><label className="field"><span>Operation input · JSON.parse</span><textarea value={input} onChange={(event) => setInput(event.target.value)} rows={9} /></label><div className="field"><span>Serialisable Result</span><pre className={`text-result ${result.ok ? "" : "error-result"}`}>{serialised}</pre></div></div><div className="action-row"><span className={`status ${result.ok ? "valid" : "invalid"}`}>{result.ok ? "ok" : "error"}</span><CopyButton value={serialised} /></div></div>;
}

function GitBranchTool() {
  const [identifier, setIdentifier] = useState("CF-123");
  const [title, setTitle] = useState("Add URL parser and tests");
  const [prefix, setPrefix] = useState("agent");
  const [maxLength, setMaxLength] = useState(40);
  const [fallback, setFallback] = useState("ticket");
  const slugOptions = { maxLength, fallback };
  const titleSlug = fromThrowable(() => branchSlug(title, slugOptions), (error) => error instanceof Error ? error.message : String(error));
  const branch = ticketBranchName(identifier, title, prefix);
  const source = `import { branchSlug, ticketBranchName } from "@carl.fyi/text";\n\nconst slugOptions = {\n  maxLength: ${maxLength}, // optional\n  fallback: ${JSON.stringify(fallback)}, // optional\n};\nconst titleSlug = branchSlug(\n  ${JSON.stringify(title)},\n  slugOptions, // optional\n);\n// => ${titleSlug.ok ? JSON.stringify(titleSlug.value) : `throws: ${titleSlug.error}`}\n\nconst branch = ticketBranchName(\n  ${JSON.stringify(identifier)},\n  ${JSON.stringify(title)},\n  ${JSON.stringify(prefix)}, // optional\n);\n// => ${JSON.stringify(branch)}`;
  return <TextToolCompletion id="git-branch" code={source}>
    <div className="text-option-grid"><label className="field"><span>ticketIdentifier</span><input value={identifier} onChange={(event) => setIdentifier(event.target.value)} /></label><label className="field"><span>ticketTitle / branchSlug text</span><input value={title} onChange={(event) => setTitle(event.target.value)} /></label><label className="field"><span>prefix</span><input value={prefix} onChange={(event) => setPrefix(event.target.value)} /></label></div>
    <fieldset className="text-option-group"><legend><code>BranchSlugOptions</code></legend><div className="split">
      <label className="field"><span>options.maxLength</span><input type="number" min="1" step="1" value={maxLength} onChange={(event) => setMaxLength(Number(event.target.value))} /></label>
      <label className="field"><span>options.fallback</span><input value={fallback} onChange={(event) => setFallback(event.target.value)} /></label>
    </div></fieldset>
    <div className="data-result"><span>Branch · title slug: {titleSlug.ok ? titleSlug.value : titleSlug.error}</span><output>{branch}</output><CopyButton value={branch} /></div>
  </TextToolCompletion>;
}

function UrlTool() {
  const [input, setInput] = useState("jobs.acme-studio.co.uk/openings#product-designer");
  const [defaultProtocol, setDefaultProtocol] = useState<"http:" | "https:">("https:");
  const [stripHash, setStripHash] = useState(true);
  const options = { defaultProtocol, stripHash };
  const result = fromThrowable(() => normalizeHttpUrl(input, options), (error) => error instanceof Error ? error.message : String(error));
  const company = result.ok ? companyFromUrl(result.value) : null;
  useToolUsage(`import { companyFromUrl, normalizeHttpUrl } from "@carl.fyi/web";\n\nconst url = normalizeHttpUrl(${JSON.stringify(input)}, ${JSON.stringify(options)}); // options optional\n// ${result.ok ? `=> ${JSON.stringify(result.value)}` : `throws ${JSON.stringify(result.error)}`}\nconst company = companyFromUrl(url);\n// => ${JSON.stringify(company)}`);
  return <div className="tool-form"><label className="field"><span>URL</span><textarea value={input} onChange={(event) => setInput(event.target.value)} rows={3} /></label><div className="split"><label className="field"><span>options.defaultProtocol</span><select value={defaultProtocol} onChange={(event) => setDefaultProtocol(event.target.value as typeof defaultProtocol)}><option value="https:">HTTPS</option><option value="http:">HTTP</option></select></label><label className="check-field"><input type="checkbox" checked={stripHash} onChange={(event) => setStripHash(event.target.checked)} /><span>options.stripHash</span></label></div><div className="data-result"><span>{result.ok ? "Host label · " + company : "Invalid URL"}</span><output>{result.ok ? result.value : result.error}</output><CopyButton value={result.ok ? result.value : ""} /></div></div>;
}

function PaginationTool() {
  const [page, setPage] = useState("3");
  const [limit, setLimit] = useState("25");
  const [defaultPage, setDefaultPage] = useState(1);
  const [defaultLimit, setDefaultLimit] = useState(20);
  const [maxLimit, setMaxLimit] = useState(100);
  const options = { defaultPage, defaultLimit, maxLimit };
  const parsed = fromThrowable(() => parsePagination(page, limit, options), (error) => error instanceof Error ? error.message : String(error));
  const serialised = parsed.ok ? JSON.stringify(parsed.value, null, 2) : "";
  useToolUsage(`import { parsePagination } from "@carl.fyi/web";\n\nconst pagination = parsePagination(${JSON.stringify(page)}, ${JSON.stringify(limit)}, ${JSON.stringify(options)}); // options optional\n// ${parsed.ok ? `=> ${JSON.stringify(parsed.value)}` : `throws ${JSON.stringify(parsed.error)}`}`);
  return <div className="tool-form"><div className="split"><label className="field"><span>page</span><input inputMode="numeric" value={page} onChange={(event) => setPage(event.target.value)} /></label><label className="field"><span>limit</span><input inputMode="numeric" value={limit} onChange={(event) => setLimit(event.target.value)} /></label></div><fieldset className="text-option-group"><legend><code>Pagination options</code></legend><div className="text-option-grid"><label className="field"><span>options.defaultPage</span><input type="number" min="1" value={defaultPage} onChange={(event) => setDefaultPage(Number(event.target.value))} /></label><label className="field"><span>options.defaultLimit</span><input type="number" min="1" value={defaultLimit} onChange={(event) => setDefaultLimit(Number(event.target.value))} /></label><label className="field"><span>options.maxLimit</span><input type="number" min="1" value={maxLimit} onChange={(event) => setMaxLimit(Number(event.target.value))} /></label></div></fieldset><div className="data-result"><span>{parsed.ok ? "Parsed query" : "Invalid pagination options"}</span><output>{parsed.ok ? `page ${parsed.value.page} · limit ${parsed.value.limit} · offset ${parsed.value.offset}` : parsed.error}</output><CopyButton value={serialised} /></div></div>;
}

function UuidTool() {
  const [value, setValue] = useState("550e8400-e29b-41d4-a716-446655440000");
  const [version, setVersion] = useState("4");
  const [requireRfcVariant, setRequireRfcVariant] = useState(true);
  const options = { ...(version ? { version: Number(version) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 } : {}), requireRfcVariant };
  const valid = isUuid(value.trim(), options);
  const normalized = valid ? normalizeUuid(value.trim(), options) : "";
  useToolUsage(`import { isUuid, normalizeUuid } from "@carl.fyi/web";\n\nconst value = ${JSON.stringify(value.trim())};\nconst options = ${JSON.stringify(options)};\nconst valid = isUuid(value, options); // options optional\nconst normalized = valid ? normalizeUuid(value, options) : null; // options optional\n// => ${JSON.stringify(normalized || null)}`);
  return <div className="tool-form"><div className="split wide-left"><label className="field"><span>value</span><input value={value} onChange={(event) => setValue(event.target.value)} spellCheck={false} /></label><label className="field"><span>options.version</span><select value={version} onChange={(event) => setVersion(event.target.value)}><option value="">Any</option>{[1,2,3,4,5,6,7,8].map((item) => <option key={item}>{item}</option>)}</select></label><label className="check-field"><input type="checkbox" checked={requireRfcVariant} onChange={(event) => setRequireRfcVariant(event.target.checked)} /><span>options.requireRfcVariant</span></label></div><div className="result-row"><output>{normalized || value.toLowerCase()}</output><span className={"status " + (valid ? "valid" : "invalid")}>{valid ? "Valid UUID" : "Invalid UUID"}</span></div></div>;
}

function TimestampTool() {
  const [value, setValue] = useState("1787745600");
  const result = fromThrowable(() => {
    if (!value.trim()) throw new TypeError("seconds must not be empty");
    return unixSecondsToDate(BigInt(value.trim())).toISOString();
  }, (error) => error instanceof Error ? error.message : String(error));
  const source = `import { unixSecondsToDate } from "@carl.fyi/format";\n\nconst input = ${JSON.stringify(value.trim())};\nif (!input) throw new TypeError("seconds must not be empty");\nconst seconds = BigInt(input);\nconst date = unixSecondsToDate(seconds);\n// ${result.ok ? `=> ${JSON.stringify(result.value)}` : `throws: ${result.error}`}`;
  return <FormatToolCompletion id="timestamp" code={source}><label className="field"><span>seconds · integer Unix timestamp</span><input inputMode="numeric" value={value} onChange={(event) => setValue(event.target.value)} spellCheck={false} /></label><div className="data-result"><span>{result.ok ? "ISO date · UTC" : "Invalid Unix timestamp"}</span><output>{result.ok ? result.value : result.error}</output><CopyButton value={result.ok ? result.value : ""} /></div></FormatToolCompletion>;
}

function Base64Tool() {
  const [value, setValue] = useState("data:text/plain;base64,SGVsbG8sIHRvb2xzLmNhcmwuZnlh");
  const result = fromThrowable(() => inspectBase64(value), (error) => error instanceof Error ? error.message : String(error));
  const snippet = result.ok
    ? `import { inspectBase64 } from "@carl.fyi/data";\n\nconst info = inspectBase64(${JSON.stringify(value)});\n\ninfo.byteLength; // ${result.value.byteLength} bytes\ninfo.mediaType;  // ${JSON.stringify(result.value.mediaType)}\ninfo.urlSafe;    // ${result.value.urlSafe}`
    : `import { inspectBase64 } from "@carl.fyi/data";\n\ninspectBase64(${JSON.stringify(value)});\n// throws TypeError: ${result.error}`;
  return <DataToolCompletion id="base64" code={snippet}><label className="field"><span>input · Base64 or data URL</span><textarea value={value} onChange={(event) => setValue(event.target.value)} rows={5} spellCheck={false} /></label><div className="data-result"><span>{result.ok ? (result.value.mediaType ?? "Plain Base64") + (result.value.urlSafe ? " · URL-safe" : "") : "Invalid Base64"}</span><output>{result.ok ? formatBytes(result.value.byteLength) : result.error}</output><CopyButton value={result.ok ? JSON.stringify(result.value) : ""} /></div></DataToolCompletion>;
}

function PathTool() {
  const [parent, setParent] = useState("https://tools.carl.fyi/packages/");
  const [name, setName] = useState("/text/");
  const result = fromThrowable(() => joinPath(parent, name), (error) => error instanceof Error ? error.message : String(error));
  const snippet = result.ok
    ? `import { joinPath } from "@carl.fyi/text";\n\nconst path = joinPath(${JSON.stringify(parent)}, ${JSON.stringify(name)});\n\n// ${result.value}`
    : `import { joinPath } from "@carl.fyi/text";\n\njoinPath(${JSON.stringify(parent)}, ${JSON.stringify(name)});\n// throws TypeError: ${result.error}`;
  return <TextToolCompletion id="markdown-path" code={snippet}><div className="split"><label className="field"><span>Parent path</span><input value={parent} onChange={(event) => setParent(event.target.value)} /></label><label className="field"><span>Name</span><input value={name} onChange={(event) => setName(event.target.value)} /></label></div><div className="data-result"><span>{result.ok ? "Joined path" : "Invalid path"}</span><output>{result.ok ? result.value : result.error}</output></div></TextToolCompletion>;
}

function MarkdownLinksTool() {
  const tick = String.fromCharCode(96);
  const example = "See [projects/old-name] and [the website](https://carl.fyi).\n\n" + tick + "[code-is-ignored]" + tick;
  const [input, setInput] = useState(example);
  const [from, setFrom] = useState("projects/old-name.md");
  const [to, setTo] = useState("projects/tools-catalogue.md");
  const [isFolder, setIsFolder] = useState(false);
  const result = renameMarkdownNoteLinks(input, from, to, isFolder);
  const source = `import { renameMarkdownNoteLinks } from "@carl.fyi/text";\n\nconst result = renameMarkdownNoteLinks(\n  ${JSON.stringify(input)},\n  ${JSON.stringify(from)},\n  ${JSON.stringify(to)},\n  ${isFolder}, // optional\n);\n\n// => ${JSON.stringify(result)}`;
  return <TextToolCompletion id="markdown-links" code={source}><div className="match-columns"><label className="field"><span>content · Markdown</span><textarea value={input} onChange={(event) => setInput(event.target.value)} rows={9} /></label><div className="field"><span>Rewritten · {result.replacements} replacement{result.replacements === 1 ? "" : "s"}</span><pre className="text-result prose-result">{result.value}</pre></div></div><div className="text-option-grid"><label className="field"><span>fromPath</span><input value={from} onChange={(event) => setFrom(event.target.value)} /></label><label className="field"><span>toPath</span><input value={to} onChange={(event) => setTo(event.target.value)} /></label><label className="check-field text-option-check"><input type="checkbox" checked={isFolder} onChange={(event) => setIsFolder(event.target.checked)} /><span>isFolder</span></label></div></TextToolCompletion>;
}

function RichTextTool() {
  const [blockType, setBlockType] = useState<"paragraph" | "heading">("paragraph");
  const [level, setLevel] = useState<1 | 2 | 3 | 4 | 5 | 6>(2);
  const [text, setText] = useState("Small tools, safely rendered.");
  const [link, setLink] = useState("https://tools.carl.fyi");
  const [bold, setBold] = useState(true);
  const [italic, setItalic] = useState(false);
  const [code, setCode] = useState(false);
  const content = [{ type: blockType, ...(blockType === "heading" ? { level } : {}), children: [{ text, bold, italic, code, link }] }];
  const html = richTextToHtml(content);
  const levelSource = blockType === "heading" ? `    level: ${level}, // optional\n` : "";
  const contentSource = `[\n  {\n    type: ${JSON.stringify(blockType)},\n${levelSource}    children: [\n      {\n        text: ${JSON.stringify(text)},\n        bold: ${bold}, // optional\n        italic: ${italic}, // optional\n        code: ${code}, // optional\n        link: ${JSON.stringify(link)}, // optional\n      },\n    ],\n  },\n] as const`;
  const source = `import { richTextToHtml } from "@carl.fyi/text";\n\nconst content = ${contentSource};\n\nconst html = richTextToHtml(content);\n// => ${JSON.stringify(html)}`;
  return <TextToolCompletion id="rich-text" code={source}>
    <div className="match-columns"><div>
      <div className="split"><label className="field"><span>block.type</span><select value={blockType} onChange={(event) => setBlockType(event.target.value as typeof blockType)}><option value="paragraph">Paragraph</option><option value="heading">Heading</option></select></label><label className="field"><span>block.level</span><select value={level} disabled={blockType !== "heading"} onChange={(event) => setLevel(Number(event.target.value) as typeof level)}>{[1, 2, 3, 4, 5, 6].map((item) => <option value={item} key={item}>{item}</option>)}</select></label></div>
      <label className="field"><span>children[0].text</span><textarea value={text} onChange={(event) => setText(event.target.value)} rows={4} /></label>
      <label className="field range-field"><span>children[0].link · optional HTTP URL</span><input value={link} onChange={(event) => setLink(event.target.value)} /></label>
      <fieldset className="text-option-group"><legend><code>Inline formatting</code></legend><div className="text-boolean-options"><label className="check-field"><input type="checkbox" checked={bold} onChange={(event) => setBold(event.target.checked)} /><span>children[0].bold</span></label><label className="check-field"><input type="checkbox" checked={italic} onChange={(event) => setItalic(event.target.checked)} /><span>children[0].italic</span></label><label className="check-field"><input type="checkbox" checked={code} onChange={(event) => setCode(event.target.checked)} /><span>children[0].code</span></label></div></fieldset>
    </div><div className="field"><span>Safe preview</span><div className="rich-text-preview" dangerouslySetInnerHTML={{ __html: html }} /></div></div>
    <div className="code-result"><code>{html}</code><CopyButton value={html} label="Copy HTML" /></div>
  </TextToolCompletion>;
}

function HashTool() {
  const [input, setInput] = useState("Useful things for making things.");
  const [hash, setHash] = useState("");
  useEffect(() => {
    let current = true;
    sha256Hex(input).then((value) => { if (current) setHash(value); });
    return () => { current = false; };
  }, [input]);
  useToolUsage(`import { sha256Hex } from "@carl.fyi/runtime";\n\nconst key = await sha256Hex(${JSON.stringify(input)});\n// => ${JSON.stringify(hash || "calculating")}`);
  return <div className="tool-form"><label className="field"><span>Content</span><textarea value={input} onChange={(event) => setInput(event.target.value)} rows={5} /></label><div className="data-result hash-result"><span>SHA-256 cache key</span><output>{hash || "Calculating…"}</output><CopyButton value={hash} /></div></div>;
}

type EditableTypographyStep = "h1" | "h2" | "p";

const initialTypographySteps: Record<EditableTypographyStep, { size: number; weight: number; italic: boolean; color: string }> = {
  h1: { size: 56, weight: 600, italic: false, color: "#172033" },
  h2: { size: 32, weight: 500, italic: false, color: "#334155" },
  p: { size: 16, weight: 400, italic: false, color: "text-slate-700" },
};

function TypographyTool() {
  const [steps, setSteps] = useState(initialTypographySteps);
  const [packageName, setPackageName] = useState("@carl.fyi/typography");
  const updateStep = <Key extends keyof (typeof initialTypographySteps)[EditableTypographyStep]>(step: EditableTypographyStep, key: Key, value: (typeof initialTypographySteps)[EditableTypographyStep][Key]) => {
    setSteps((current) => ({ ...current, [step]: { ...current[step], [key]: value } }));
  };
  const source = generateTypographySource(steps satisfies TypographySteps, packageName);
  useToolUsage(`import { generateTypographySource } from "@carl.fyi/typography";\n\nconst steps = ${JSON.stringify(steps, null, 2)} as const;\nconst source = generateTypographySource(steps, ${JSON.stringify(packageName)}); // packageName optional\n// => a complete typography module`);

  return <div className="tool-form typography-tool"><label className="field"><span>packageName · generated import</span><input value={packageName} onChange={(event) => setPackageName(event.target.value)} /></label><div className="typography-controls">{(Object.keys(steps) as EditableTypographyStep[]).map((name) => <fieldset key={name}><legend>{name.toUpperCase()}</legend><label className="field"><span>Size · {steps[name].size}px</span><input type="range" min={name === "p" ? 12 : 18} max={name === "p" ? 28 : 96} value={steps[name].size} onChange={(event) => updateStep(name, "size", Number(event.target.value))} /></label><label className="field"><span>Weight</span><select value={steps[name].weight} onChange={(event) => updateStep(name, "weight", Number(event.target.value))}><option value="300">300 · Light</option><option value="400">400 · Regular</option><option value="500">500 · Medium</option><option value="600">600 · Semibold</option><option value="700">700 · Bold</option><option value="800">800 · Extra bold</option></select></label><label className="field"><span>Colour or utility class</span><input value={steps[name].color} onChange={(event) => updateStep(name, "color", event.target.value)} spellCheck={false} /></label><label className="check-field"><input type="checkbox" checked={steps[name].italic} onChange={(event) => updateStep(name, "italic", event.target.checked)} /><span>Italic</span></label></fieldset>)}</div><div className="typography-preview"><span>Live component preview</span><TypographyProvider steps={steps}><TypeH1>Useful things for making things.</TypeH1><TypeH2 as="h3">A scale with semantic defaults.</TypeH2><TypeP>Each component gets its visual step from the provider, while the <code>as</code> prop controls the HTML element it renders.</TypeP></TypographyProvider></div><div className="field"><span>Generated module</span><pre className="text-result">{source}</pre></div></div>;
}

function TokensTool() {
  const [input, setInput] = useState(() => JSON.stringify({
    color: { blue: { 500: { value: "#3366ff", type: "color" } } },
    semantic: { action: { value: "{color.blue.500}", type: "color" } },
    spacing: { medium: { value: "16px", type: "dimension" } },
  }, null, 2));
  const [prefix, setPrefix] = useState("carl");
  const [selector, setSelector] = useState(":root");
  const options = { prefix, selector };
  const result = fromThrowable(() => compileTokens(JSON.parse(input) as TokenTree, options), (error) => error instanceof Error ? error.message : String(error));
  useToolUsage(`import { compileTokens, type TokenTree } from "@carl.fyi/tokens";\n\nconst tree = JSON.parse(${JSON.stringify(input)}) as TokenTree;\nconst output = compileTokens(tree, ${JSON.stringify(options)}); // options optional\n// ${result.ok ? `=> ${result.value.flat.length} compiled tokens` : `throws ${JSON.stringify(result.error)}`}`);
  return <div className="tool-form"><div className="match-columns"><label className="field"><span>tree · token JSON</span><textarea value={input} onChange={(event) => setInput(event.target.value)} rows={13} spellCheck={false} /></label><div className="field"><span>CSS variables</span><pre className={result.ok ? "text-result" : "text-result error-result"}>{result.ok ? result.value.css : result.error}</pre></div></div><div className="split"><label className="field"><span>options.prefix</span><input value={prefix} onChange={(event) => setPrefix(event.target.value)} /></label><label className="field"><span>options.selector</span><input value={selector} onChange={(event) => setSelector(event.target.value)} /></label></div><div className="action-row"><span className="fine-print">{result.ok ? result.value.flat.length + " compiled tokens" : "Invalid token input"}</span><CopyButton value={result.ok ? result.value.css : ""} label="Copy CSS" /></div></div>;
}

function RasterTool() {
  const [accent, setAccent] = useState("#d9ff43");
  const [background, setBackground] = useState("#15151f");
  const [tile, setTile] = useState("#1c1c2a");
  const [size, setSize] = useState(128);
  const options = useMemo(() => ({ size, background, tile, accent }), [accent, background, size, tile]);
  const icon = useMemo(() => createTerminalIcon(options), [options]);
  const dataUrl = useMemo(() => pngDataUrl(icon.png), [icon]);
  useToolUsage(`import { createTerminalIcon, pngDataUrl } from "@carl.fyi/visual";\n\nconst icon = createTerminalIcon(${JSON.stringify(options)}); // options optional\nconst dataUrl = pngDataUrl(icon.png);\n// => ${icon.width} × ${icon.height}px, ${icon.png.length} bytes`);
  return <div className="tool-form"><div className="text-option-grid"><label className="field"><span>options.accent</span><input type="color" value={accent} onChange={(event) => setAccent(event.target.value)} /></label><label className="field"><span>options.background</span><input type="color" value={background} onChange={(event) => setBackground(event.target.value)} /></label><label className="field"><span>options.tile</span><input type="color" value={tile} onChange={(event) => setTile(event.target.value)} /></label><label className="field"><span>options.size · {size}px</span><input type="range" min="32" max="256" step="32" value={size} onChange={(event) => setSize(Number(event.target.value))} /></label></div><div className="icon-preview"><img src={dataUrl} width={size} height={size} alt="Generated terminal icon" /></div><div className="action-row"><span className="fine-print">{formatBytes(icon.png.length)} · dependency-free PNG</span><a className="text-link" href={dataUrl} download="carl-terminal-icon.png">Download PNG ↓</a></div></div>;
}

function AiCostTool() {
  const [prompt, setPrompt] = useState("Summarise this product brief and return a concise JSON response.");
  const [output, setOutput] = useState(800);
  const [charactersPerToken, setCharactersPerToken] = useState(4);
  const [inputRate, setInputRate] = useState("3");
  const [outputRate, setOutputRate] = useState("15");
  const [location, setLocation] = useState<"hosted" | "local">("hosted");
  const inputTokens = estimateTokens(prompt, charactersPerToken);
  const price = { inputCostPerMillion: inputRate === "" ? null : Number(inputRate), outputCostPerMillion: outputRate === "" ? null : Number(outputRate), location };
  const estimate = fromThrowable(() => estimateModelCost(price, inputTokens, output), (error) => error instanceof Error ? error.message : String(error));
  useToolUsage(`import { estimateModelCost, estimateTokens } from "@carl.fyi/ai";\n\nconst inputTokens = estimateTokens(${JSON.stringify(prompt)}, ${charactersPerToken}); // charactersPerToken optional\nconst cost = estimateModelCost(${JSON.stringify(price)}, inputTokens, ${output});\n// ${estimate.ok ? `=> ${JSON.stringify(estimate.value)}` : `throws ${JSON.stringify(estimate.error)}`}`);
  return <div className="tool-form"><label className="field"><span>text</span><textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} rows={5} /></label><div className="text-option-grid"><label className="field"><span>charactersPerToken · {charactersPerToken}</span><input type="range" min="1" max="10" value={charactersPerToken} onChange={(event) => setCharactersPerToken(Number(event.target.value))} /></label><label className="field"><span>outputTokens · {output}</span><input type="range" min="100" max="8000" step="100" value={output} onChange={(event) => setOutput(Number(event.target.value))} /></label><label className="field"><span>price.inputCostPerMillion · blank is unknown</span><input type="number" min="0" step=".1" value={inputRate} onChange={(event) => setInputRate(event.target.value)} /></label><label className="field"><span>price.outputCostPerMillion · blank is unknown</span><input type="number" min="0" step=".1" value={outputRate} onChange={(event) => setOutputRate(event.target.value)} /></label><label className="field"><span>price.location</span><select value={location} onChange={(event) => setLocation(event.target.value as typeof location)}><option value="hosted">Hosted</option><option value="local">Local</option></select></label></div><div className="score-row"><div className="score"><strong>{inputTokens}</strong><span>input tokens</span></div><div className="score"><strong>{estimate.ok ? estimate.value === null ? "Unknown" : `USD ${estimate.value.toFixed(5)}` : "Invalid"}</strong><span>{estimate.ok ? "estimated cost" : estimate.error}</span></div></div></div>;
}

function RelevanceTool() {
  const [title, setTitle] = useState("Design system tooling");
  const [description, setDescription] = useState("Reusable colour and spacing foundations");
  const [tags, setTags] = useState("design, tokens");
  const [kind, setKind] = useState("writing");
  const [limit, setLimit] = useState(3);
  const [tagWeight, setTagWeight] = useState(6);
  const [termWeight, setTermWeight] = useState(2);
  const [differentKindBoost, setDifferentKindBoost] = useState(1);
  const candidates = [
    { id: "tokens", title: "Building design tokens", description: "A practical system for shared colour and spacing", tags: ["design", "tokens"], kind: "work" },
    { id: "portfolio", title: "Portfolio interaction design", description: "Motion and visual design decisions", tags: ["design", "motion"], kind: "writing" },
    { id: "music", title: "Matching music catalogues", description: "Identifiers and fuzzy release matching", tags: ["music", "data"], kind: "work" },
  ];
  const current = { id: "current", title, description, tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean), kind };
  const options = { limit, tagWeight, termWeight, differentKindBoost };
  const ranked = rankRelatedContent(current, candidates, options);
  useToolUsage(`import { rankRelatedContent } from "@carl.fyi/keywords";\n\nconst current = ${JSON.stringify(current)};\nconst candidates = ${JSON.stringify(candidates, null, 2)};\nconst ranked = rankRelatedContent(current, candidates, ${JSON.stringify(options)}); // options optional\n// => ${JSON.stringify(ranked.map(({ item, score }) => ({ id: item.id, score })))}`);
  return <div className="tool-form"><div className="text-option-grid"><label className="field"><span>current.title</span><input value={title} onChange={(event) => setTitle(event.target.value)} /></label><label className="field"><span>current.description</span><input value={description} onChange={(event) => setDescription(event.target.value)} /></label><label className="field"><span>current.tags · comma separated</span><input value={tags} onChange={(event) => setTags(event.target.value)} /></label><label className="field"><span>current.kind</span><input value={kind} onChange={(event) => setKind(event.target.value)} /></label><label className="field"><span>options.limit</span><input type="number" min="0" value={limit} onChange={(event) => setLimit(Number(event.target.value))} /></label><label className="field"><span>options.tagWeight</span><input type="number" value={tagWeight} onChange={(event) => setTagWeight(Number(event.target.value))} /></label><label className="field"><span>options.termWeight</span><input type="number" value={termWeight} onChange={(event) => setTermWeight(Number(event.target.value))} /></label><label className="field"><span>options.differentKindBoost</span><input type="number" value={differentKindBoost} onChange={(event) => setDifferentKindBoost(Number(event.target.value))} /></label></div><ol className="rank-list">{ranked.map((item, index) => <li key={item.item.id}><span>{index + 1}</span><div><b>{item.item.title}</b><small>{item.matchedTags.join(", ") || item.matchedTerms.join(", ") || "diversity match"}</small></div><output>{item.score}</output></li>)}</ol></div>;
}

function IpfsTool() {
  const [value, setValue] = useState("ipfs://QmYwAPJzv5CZsnAzt8auVZRnGiRAzrQ1hW8mD9a1B3vL4B/image.png?raw=1");
  const [gateway, setGateway] = useState("https://ipfs.io");
  const [mode, setMode] = useState<"path" | "subdomain">("path");
  const result = fromThrowable(() => ipfsToGatewayUrl(value, { gateway, mode }), (error) => error instanceof Error ? error.message : String(error));
  useToolUsage(`import { ipfsToGatewayUrl } from "@carl.fyi/web3";\n\nconst url = ipfsToGatewayUrl(${JSON.stringify(value)}, { gateway: ${JSON.stringify(gateway)}, mode: ${JSON.stringify(mode)} }); // options optional\n// ${result.ok ? `=> ${JSON.stringify(result.value)}` : `throws ${JSON.stringify(result.error)}`}`);
  return <div className="tool-form"><label className="field"><span>IPFS URI or CID</span><textarea value={value} onChange={(event) => setValue(event.target.value)} rows={3} spellCheck={false} /></label><div className="split"><label className="field"><span>Gateway</span><input value={gateway} onChange={(event) => setGateway(event.target.value)} /></label><label className="field"><span>Mode</span><select value={mode} onChange={(event) => setMode(event.target.value as typeof mode)}><option value="path">Path</option><option value="subdomain">Subdomain</option></select></label></div><div className="data-result"><span>{result.ok ? "Gateway URL" : "Invalid IPFS input"}</span><output>{result.ok ? result.value : result.error}</output><CopyButton value={result.ok ? result.value : ""} /></div></div>;
}

function ContactTool() {
  const [email, setEmail] = useState("carl@example.com");
  const [text, setText] = useState("Thanks @Ada and @grace_hopper. Loop in @ada too.");
  const [prefix, setPrefix] = useState("@");
  const [allowDots, setAllowDots] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const options = { prefix, allowDots, caseSensitive };
  const mentions = fromThrowable(() => extractMentions(text, options), (error) => error instanceof Error ? error.message : String(error));
  const valid = isLikelyEmail(email);
  const source = `import { extractMentions, isLikelyEmail } from "@carl.fyi/text";\n\nconst valid = isLikelyEmail(${JSON.stringify(email)});\n// => ${valid}\n\nconst options = {\n  prefix: ${JSON.stringify(prefix)}, // optional\n  allowDots: ${allowDots}, // optional\n  caseSensitive: ${caseSensitive}, // optional\n};\nconst mentions = extractMentions(\n  ${JSON.stringify(text)},\n  options, // optional\n);\n// => ${mentions.ok ? JSON.stringify(mentions.value) : `throws: ${mentions.error}`}`;
  return <TextToolCompletion id="contact" code={source}>
    <label className="field"><span>value · email-shaped input</span><input value={email} onChange={(event) => setEmail(event.target.value)} /></label><span className={"status " + (valid ? "valid" : "invalid")}>{valid ? "Likely email" : "Invalid shape"}</span>
    <label className="field range-field"><span>text · containing mentions</span><textarea value={text} onChange={(event) => setText(event.target.value)} rows={5} /></label>
    <fieldset className="text-option-group"><legend><code>MentionOptions</code></legend><div className="text-option-grid"><label className="field"><span>options.prefix</span><input value={prefix} onChange={(event) => setPrefix(event.target.value)} spellCheck={false} /></label><label className="check-field text-option-check"><input type="checkbox" checked={allowDots} onChange={(event) => setAllowDots(event.target.checked)} /><span>options.allowDots</span></label><label className="check-field text-option-check"><input type="checkbox" checked={caseSensitive} onChange={(event) => setCaseSensitive(event.target.checked)} /><span>options.caseSensitive</span></label></div></fieldset>
    <div className="keyword-list"><span>Mentions</span>{mentions.ok ? <>{mentions.value.map((mention) => <b key={mention}>{prefix}{mention}</b>)}{!mentions.value.length && <b>None</b>}</> : <b>{mentions.error}</b>}</div>
  </TextToolCompletion>;
}

function CsvTool() {
  const [input, setInput] = useState(() => JSON.stringify([{ name: "Carl", role: "Designer", note: "Tools, properly made" }, { name: "Ada", role: "Engineer", note: "One\nline at a time" }], null, 2));
  const [columnsInput, setColumnsInput] = useState("name, role, note");
  const [delimiter, setDelimiter] = useState(",");
  const [includeHeader, setIncludeHeader] = useState(true);
  const [newline, setNewline] = useState<"\n" | "\r\n">("\n");
  const columns = columnsInput.split(",").map((column) => column.trim()).filter(Boolean);
  const options = { ...(columns.length ? { columns } : {}), delimiter, includeHeader, newline };
  const result = fromThrowable(() => {
    const parsed: unknown = JSON.parse(input);
    if (!Array.isArray(parsed)) throw new TypeError("Input must be a JSON array");
    if (parsed.some((row) => row === null || Array.isArray(row) || typeof row !== "object")) throw new TypeError("Every row must be a JSON object");
    if (parsed.some((row) => Object.values(row as Record<string, unknown>).some((value) => value !== null && !["string", "number", "boolean"].includes(typeof value)))) throw new TypeError("Cell values must be strings, numbers, booleans, or null");
    const rows = parsed as Record<string, CsvValue>[];
    return { rows, csv: toCsv(rows, options) };
  }, (error) => error instanceof Error ? error.message : String(error));
  const columnLine = columns.length ? `\n  columns: ${JSON.stringify(columns)}, // optional` : "";
  const usage = `import { toCsv } from "@carl.fyi/data";\n\ntype Cell = string | number | boolean | null;\nconst input = ${JSON.stringify(input)};\nconst parsed: unknown = JSON.parse(input);\nif (!Array.isArray(parsed)) throw new TypeError("Input must be a JSON array");\nconst rows = parsed.map((row: unknown) => {\n  if (row === null || Array.isArray(row) || typeof row !== "object") {\n    throw new TypeError("Every row must be a JSON object");\n  }\n  if (Object.values(row).some(\n    (value) => value !== null && !["string", "number", "boolean"].includes(typeof value),\n  )) {\n    throw new TypeError("Cell values must be strings, numbers, booleans, or null");\n  }\n  return row as Record<string, Cell>;\n});\nconst options = {${columnLine}\n  delimiter: ${JSON.stringify(delimiter)}, // optional\n  includeHeader: ${includeHeader}, // optional\n  newline: ${JSON.stringify(newline)}, // optional\n} as const;\n\nconst csv = toCsv(\n  rows,\n  options, // optional\n);\n// ${result.ok ? `=> ${JSON.stringify(result.value.csv)}` : `throws: ${result.error}`}`;
  return <DataToolCompletion id="csv" code={usage}>
    <label className="field"><span>rows · JSON records</span><textarea value={input} onChange={(event) => setInput(event.target.value)} rows={12} spellCheck={false} /></label>
    <fieldset className="text-option-group"><legend><code>CsvOptions</code></legend><div className="text-option-grid">
      <label className="field"><span>options.columns · comma-separated</span><input value={columnsInput} onChange={(event) => setColumnsInput(event.target.value)} placeholder="Infer from first row" /></label>
      <label className="field"><span>options.delimiter</span><input value={delimiter} onChange={(event) => setDelimiter(event.target.value)} spellCheck={false} /></label>
      <label className="field"><span>options.newline</span><select value={newline} onChange={(event) => setNewline(event.target.value as typeof newline)}><option value="\n">LF · \\n</option><option value="\r\n">CRLF · \\r\\n</option></select></label>
      <label className="check-field text-option-check"><input type="checkbox" checked={includeHeader} onChange={(event) => setIncludeHeader(event.target.checked)} /><span>options.includeHeader</span></label>
    </div></fieldset>
    <div className="field"><span>{result.ok ? `CSV · ${result.value.rows.length} rows` : "Invalid CSV input"}</span><pre className={result.ok ? "text-result" : "text-result error-result"}>{result.ok ? result.value.csv || "Empty CSV" : result.error}</pre></div>
    <div className="action-row"><span className="fine-print">Cells containing delimiters, quotes, or line breaks are escaped.</span><CopyButton value={result.ok ? result.value.csv : ""} label="Copy CSV" /></div>
  </DataToolCompletion>;
}

function ThemeTool() {
  const [preference, setPreference] = useState<ThemePreference>("system");
  const [systemDark, setSystemDark] = useState(true);
  const resolved = resolveTheme(preference, systemDark);
  useToolUsage(`import { resolveTheme } from "@carl.fyi/tokens";\n\nconst theme = resolveTheme(${JSON.stringify(preference)}, ${systemDark});\n// => ${JSON.stringify(resolved)}`);
  return <div className="tool-form"><div className="split"><label className="field"><span>Preference</span><select value={preference} onChange={(event) => setPreference(event.target.value as ThemePreference)}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label><label className="check-field theme-check"><input type="checkbox" checked={systemDark} onChange={(event) => setSystemDark(event.target.checked)} /><span>System prefers dark</span></label></div><div className={"theme-preview " + resolved}><span>Resolved theme</span><strong>{resolved}</strong><p>Small tools, properly themed.</p></div></div>;
}

function RandomTool() {
  const [length, setLength] = useState(8);
  const [value, setValue] = useState("PRESS-GENERATE");
  const [deterministic, setDeterministic] = useState(false);
  const deterministicBytes = (size: number) => Uint8Array.from({ length: size }, (_, index) => (index * 31 + 17) % 256);
  useToolUsage(`import { randomCode } from "@carl.fyi/runtime";\n\n${deterministic ? "const randomBytes = (size: number) => Uint8Array.from({ length: size }, (_, index) => (index * 31 + 17) % 256);\nconst code = randomCode(" + length + ", { randomBytes }); // options optional" : `const code = randomCode(${length}); // options optional`}\n// => a ${length}-character ${deterministic ? "deterministic test" : "cryptographically random"} code`);
  function generate() { setValue(randomCode(length, deterministic ? { randomBytes: deterministicBytes } : {})); }
  return <div className="tool-form"><label className="field"><span>length · {length}</span><input type="range" min="4" max="32" value={length} onChange={(event) => setLength(Number(event.target.value))} /></label><label className="check-field"><input type="checkbox" checked={deterministic} onChange={(event) => setDeterministic(event.target.checked)} /><span>options.randomBytes · deterministic test source</span></label><div className="data-result"><span>Readable alphabet · no 0/O or 1/I</span><output>{value}</output><button type="button" onClick={generate}>Generate</button></div><div className="action-row"><span className="fine-print">{deterministic ? "Injected deterministic bytes for repeatable testing" : "Cryptographic entropy with unbiased rejection sampling"}</span><CopyButton value={value === "PRESS-GENERATE" ? "" : value} /></div></div>;
}

function DateRangeTool() {
  const [start, setStart] = useState("2024-01-01");
  const [end, setEnd] = useState("2026-08-01");
  const [locale, setLocale] = useState("en-GB");
  const [presentLabel, setPresentLabel] = useState("Present");
  const [month, setMonth] = useState<"short" | "long">("short");
  const [path, setPath] = useState("writing/260826-tools.mdx");
  const [pivotYearInput, setPivotYearInput] = useState("70");
  const pivotYear = optionalNumberFromInput(pivotYearInput);
  const rangeOptions = { ...(locale ? { locale } : {}), presentLabel, month };
  const range = fromThrowable(() => formatDateRange(start, end || null, rangeOptions), (error) => error instanceof Error ? error.message : String(error));
  const prefixed = pivotYear === undefined ? dateFromPrefixedPath(path) : dateFromPrefixedPath(path, pivotYear);
  const pathResult = prefixed?.toISOString() ?? null;
  const localeLine = locale ? `  locale: ${JSON.stringify(locale)}, // optional\n` : "";
  const pivotLine = pivotYear === undefined ? "" : `,\n  Number(${JSON.stringify(pivotYearInput)}) // optional`;
  const source = `import { dateFromPrefixedPath, formatDateRange } from "@carl.fyi/format";\n\nconst rangeOptions = {\n${localeLine}  presentLabel: ${JSON.stringify(presentLabel)}, // optional\n  month: ${JSON.stringify(month)}, // optional\n} as const;\nconst range = formatDateRange(\n  ${JSON.stringify(start)},\n  ${end ? JSON.stringify(end) : "null"},\n  rangeOptions, // optional\n);\n// ${range.ok ? `=> ${JSON.stringify(range.value)}` : `throws: ${range.error}`}\n\nconst date = dateFromPrefixedPath(\n  ${JSON.stringify(path)}${pivotLine}\n);\n// => ${JSON.stringify(pathResult)}`;
  return <FormatToolCompletion id="date-range" code={source}><div className="split"><label className="field"><span>start · UTC date</span><input type="date" value={start} onChange={(event) => setStart(event.target.value)} /></label><label className="field"><span>end · empty means ongoing</span><input type="date" value={end} onChange={(event) => setEnd(event.target.value)} /></label></div><fieldset className="text-option-group"><legend><code>DateRangeOptions</code></legend><div className="text-option-grid"><label className="field"><span>options.locale · empty uses default</span><input value={locale} onChange={(event) => setLocale(event.target.value)} /></label><label className="field"><span>options.presentLabel</span><input value={presentLabel} onChange={(event) => setPresentLabel(event.target.value)} /></label><label className="field"><span>options.month</span><select value={month} onChange={(event) => setMonth(event.target.value as typeof month)}><option value="short">Short · Jan</option><option value="long">Long · January</option></select></label></div></fieldset><div className="data-result"><span>{range.ok ? "Formatted date range" : "Invalid date range"}</span><output>{range.ok ? range.value : range.error}</output><CopyButton value={range.ok ? range.value : ""} /></div><fieldset className="text-option-group"><legend><code>dateFromPrefixedPath</code></legend><div className="split"><label className="field"><span>path · YYMMDD-prefixed segment</span><input value={path} onChange={(event) => setPath(event.target.value)} /></label><label className="field"><span>pivotYear</span><input type="number" step="1" value={pivotYearInput} onChange={(event) => setPivotYearInput(event.target.value)} /></label></div></fieldset><div className="data-result"><span>{pathResult ? "Parsed path date · midnight UTC" : "No valid YYMMDD prefix found"}</span><output>{pathResult ?? "null"}</output><CopyButton value={pathResult ?? ""} /></div></FormatToolCompletion>;
}

function ToolBody({ id, initialParams }: { id: ToolId; initialParams?: Readonly<Record<string, string>> }) {
  if (id === "ethereum") return <RemainingToolCompletion id={id}><EthereumTool /></RemainingToolCompletion>;
  if (id === "mesh") return <RemainingToolCompletion id={id}><MeshTool /></RemainingToolCompletion>;
  if (id === "scatter") return <RemainingToolCompletion id={id}><ScatterTool /></RemainingToolCompletion>;
  if (id === "music-id") return <RemainingToolCompletion id={id}><MusicIdentifierTool /></RemainingToolCompletion>;
  if (id === "album-match") return <RemainingToolCompletion id={id}><AlbumMatchTool /></RemainingToolCompletion>;
  if (id === "keywords") return <RemainingToolCompletion id={id}><KeywordTool /></RemainingToolCompletion>;
  if (id === "json") return <JsonTool />;
  if (id === "html") return <HtmlTool />;
  if (id === "markdown") return <MarkdownTool />;
  if (id === "slug") return <SlugTool />;
  if (id === "compact") return <CompactNumberTool />;
  if (id === "currency") return <CurrencyTool />;
  if (id === "bytes") return <BytesTool />;
  if (id === "duration") return <DurationTool />;
  if (id === "time-ago") return <TimeAgoTool />;
  if (id === "debounce") return <RemainingToolCompletion id={id}><DebounceTool /></RemainingToolCompletion>;
  if (id === "backoff") return <RemainingToolCompletion id={id}><BackoffTool /></RemainingToolCompletion>;
  if (id === "arrays") return <ArraysTool />;
  if (id === "files") return <FilesTool initialParams={initialParams} />;
  if (id === "result") return <RemainingToolCompletion id={id}><ResultTool /></RemainingToolCompletion>;
  if (id === "git-branch") return <GitBranchTool />;
  if (id === "url") return <RemainingToolCompletion id={id}><UrlTool /></RemainingToolCompletion>;
  if (id === "pagination") return <RemainingToolCompletion id={id}><PaginationTool /></RemainingToolCompletion>;
  if (id === "uuid") return <RemainingToolCompletion id={id}><UuidTool /></RemainingToolCompletion>;
  if (id === "timestamp") return <TimestampTool />;
  if (id === "base64") return <Base64Tool />;
  if (id === "markdown-path") return <PathTool />;
  if (id === "markdown-links") return <MarkdownLinksTool />;
  if (id === "rich-text") return <RichTextTool />;
  if (id === "hash-cache") return <RemainingToolCompletion id={id}><HashTool /></RemainingToolCompletion>;
  if (id === "tokens") return <RemainingToolCompletion id={id}><TokensTool /></RemainingToolCompletion>;
  if (id === "raster") return <RemainingToolCompletion id={id}><RasterTool /></RemainingToolCompletion>;
  if (id === "ai-cost") return <RemainingToolCompletion id={id}><AiCostTool /></RemainingToolCompletion>;
  if (id === "relevance") return <RemainingToolCompletion id={id}><RelevanceTool /></RemainingToolCompletion>;
  if (id === "ipfs") return <RemainingToolCompletion id={id}><IpfsTool /></RemainingToolCompletion>;
  if (id === "contact") return <ContactTool />;
  if (id === "csv") return <CsvTool />;
  if (id === "theme") return <RemainingToolCompletion id={id}><ThemeTool /></RemainingToolCompletion>;
  if (id === "random") return <RemainingToolCompletion id={id}><RandomTool /></RemainingToolCompletion>;
  if (id === "date-range") return <DateRangeTool />;
  return <RemainingToolCompletion id="typography"><TypographyTool /></RemainingToolCompletion>;
}

function ScatterHeaderBackground() {
  const seed = useSyncExternalStore(subscribeToScatterSeed, getBrowserScatterSeed, getServerScatterSeed);
  const items = useMemo(() => Array.from({ length: 7 }, (_, index) => ({ id: `header-${index + 1}`, aspectRatio: 0.7 + (index % 4) * 0.2 })), []);
  const result = useMemo(() => scatterImageLayout(items, { width: 800, height: 420 }, { seed, minSizeRatio: 0.14, maxSizeRatio: 0.25, gap: 8, avoid: [{ x: 0, y: 80, width: 520, height: 280 }] }), [items, seed]);
  const colors = ["#d9ff43", "#ff5c35", "#77a7ff", "#f3a6cf", "#ffcf52", "#9b7cff", "#5bd6bb"];

  return <div className="scatter-header-background" aria-hidden="true">{result.placements.map((placement, index) => <div className="scatter-item" key={placement.id} style={{ left: `${placement.x / 8}%`, top: `${placement.y / 4.2}%`, width: `${placement.width / 8}%`, height: `${placement.height / 4.2}%`, background: colors[index % colors.length], transform: `rotate(${(placement.scale - .5) * 10}deg)`, zIndex: index + 1 }}><span>{String(index + 1).padStart(2, "0")}</span></div>)}</div>;
}

export function PackageWorkbench({ packageName, initialParams = {} }: { packageName: PackageName; initialParams?: Readonly<Record<string, string>> }) {
  const packageTools = tools.filter((item) => item.packageName === packageName);
  const initialTool = packageTools.some((item) => item.id === initialParams.tool) ? initialParams.tool as ToolId : null;
  const [active, setActive] = useState<ToolId | null>(initialTool);

  function toggleTool(id: ToolId) {
    const next = active === id ? null : id;
    setActive(next);
    replaceUrlParams({ tool: next });
  }

  return (
    <section className="package-tools" aria-label="Package tools">
      <div className="tool-accordion">
        {packageTools.map((item) => {
          const isOpen = active === item.id;
          const triggerId = `tool-${item.id}-trigger`;
          const panelId = `tool-${item.id}-panel`;

          return (
            <div className={`tool-accordion-item ${isOpen ? "open" : ""}`} key={item.id}>
              <button
                type="button"
                className="tool-accordion-trigger"
                id={triggerId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleTool(item.id)}
              >
                <span className="tool-accordion-number">{item.number}</span>
                <span className="tool-accordion-title">{item.title}</span>
                <span className="tool-accordion-description">{item.description}</span>
                <span className="tool-accordion-action" aria-hidden="true">{isOpen ? "Close" : "View example"}</span>
                <span className="tool-accordion-icon" aria-hidden="true">+</span>
              </button>
              <div className="tool-accordion-panel" id={panelId} role="region" aria-labelledby={triggerId} hidden={!isOpen}>
                {isOpen && (
                  <div className="tool-panel">
                    <ToolBody id={item.id} initialParams={initialParams} />
                    <PackageStrip tool={item} />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="tools.carl.fyi home">tools.carl.fyi</a>
        <nav aria-label="Primary navigation"><a href="#packages">Packages</a><a href="https://carl.fyi">carl.fyi ↗</a></nav>
      </header>
      <section className="hero" id="top">
        <p className="section-label">Tools</p>
        <div className="hero-copy"><ScatterHeaderBackground /><div className="hero-intro"><h1>Useful things for making things.</h1><p>A small collection of focused utilities, organised as nine packages.</p></div></div>
      </section>
      <section className="catalogue" id="packages" aria-label="Packages">
        <div className="package-list">
          {packages.map((item, index) => {
            const packageTools = tools.filter((tool) => tool.packageName === item.packageName);
            const remainingTools = Math.max(0, packageTools.length - maxPackageTools);

            return (
              <Link className="package-row" href={`/packages/${item.slug}`} key={item.slug}>
                <span className="package-index">0{index + 1}</span>
                <div className="package-identity"><h3>{item.name}</h3><code>{item.packageName}</code></div>
                <p>{item.description}</p>
                <div className="package-tool-summary">
                  <ul className="package-tool-list" aria-label={`${item.name} tools`}>
                    {packageTools.slice(0, maxPackageTools).map((tool) => <li key={tool.id}>{tool.title}</li>)}
                  </ul>
                  {remainingTools > 0 && <span className="package-more">{remainingTools} more</span>}
                </div>
                <span className="arrow" aria-hidden="true">↗</span>
              </Link>
            );
          })}
        </div>
      </section>
      <footer><span>tools.carl.fyi</span><span>Code for the fiddly bits.</span><span>2026</span></footer>
    </main>
  );
}
