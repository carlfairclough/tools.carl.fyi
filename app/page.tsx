"use client";

import Link from "next/link";
import { ArrowRightIcon, ExternalLinkIcon, GitHubIcon } from "./link-icons";
import { useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { scatterImageLayout } from "../packages/visual/src/index";
import {
  musicToolDocumentation,
  reactToolDocumentation,
  runtimeToolDocumentation,
  textToolDocumentation,
  visualToolDocumentation,
  web3ToolDocumentation,
  webToolDocumentation,
} from "./generated/tool-documentation";
import { packages, type PackageName } from "./package-data";
import { ToolUsageContext } from "./tool-usage";

import {
  ArraysTool,
  BackoffTool,
  Base64Tool,
  BytesTool,
  CompactNumberTool,
  ContactTool,
  CsvTool,
  CurrencyTool,
  DateRangeTool,
  DebounceTool,
  DurationTool,
  EthereumTool,
  FilesTool,
  GitBranchTool,
  HashTool,
  HtmlTool,
  IpfsTool,
  JsonTool,
  KeywordTool,
  MarkdownLinksTool,
  MarkdownTool,
  MeshTool,
  MusicIdentifierTool,
  PaginationTool,
  PathTool,
  RandomTool,
  RelevanceTool,
  ResultTool,
  RichTextTool,
  ScatterTool,
  SlugTool,
  ThemeTool,
  TimeAgoTool,
  TimestampTool,
  TokensTool,
  TypographyTool,
  UrlTool,
  UuidTool,
} from "./tools";
import { CopyButton, ToolCompletion, documentationSnippet, packageImportSnippet } from "./tools/shared";
import { replaceUrlParams } from "./url-params";
import { capturePackageLinkCopied } from "./analytics";

type ToolId =
  | "ethereum"
  | "mesh"
  | "scatter"
  | "music-id"
  | "keywords"
  | "json"
  | "html"
  | "markdown"
  | "slug"
  | "compact"
  | "currency"
  | "bytes"
  | "duration"
  | "time-ago"
  | "debounce"
  | "backoff"
  | "arrays"
  | "files"
  | "result"
  | "git-branch"
  | "url"
  | "pagination"
  | "uuid"
  | "timestamp"
  | "base64"
  | "markdown-path"
  | "markdown-links"
  | "rich-text"
  | "hash-cache"
  | "tokens"
  | "relevance"
  | "ipfs"
  | "contact"
  | "csv"
  | "theme"
  | "random"
  | "date-range"
  | "typography";

const tools: ReadonlyArray<{
  id: ToolId;
  number: string;
  title: string;
  shortTitle: string;
  description: string;
  category: string;
  packageName: string;
  importName: string;
}> = [
  {
    id: "ethereum",
    number: "01",
    title: "Ethereum address",
    shortTitle: "Ethereum\naddress",
    description: "Validate an address and create a compact, display-safe version.",
    category: "web3",
    packageName: "@carl.fyi/web3",
    importName: "buildBlockExplorerUrl, ethereumAddress",
  },
  {
    id: "mesh",
    number: "02",
    title: "Mesh gradient",
    shortTitle: "Mesh\ngradient",
    description: "Generate repeatable layered colour from any seed.",
    category: "visual",
    packageName: "@carl.fyi/visual",
    importName: "seededMeshGradient",
  },
  {
    id: "scatter",
    number: "03",
    title: "Image scatter",
    shortTitle: "Image\nscatter",
    description: "Compose collision-aware, seeded image layouts.",
    category: "visual",
    packageName: "@carl.fyi/visual",
    importName: "scatterImageLayout",
  },
  {
    id: "music-id",
    number: "04",
    title: "Music identifier",
    shortTitle: "Music\nidentifier",
    description: "Resolve namespaced music identifiers from provider URLs and URIs.",
    category: "music identifiers",
    packageName: "@carl.fyi/music",
    importName: "parseMusicIdentifier",
  },
  {
    id: "keywords",
    number: "05",
    title: "Keyword coverage",
    shortTitle: "Keyword\ncoverage",
    description: "Extract important terms from reference text and report which ones another text covers.",
    category: "text analysis",
    packageName: "@carl.fyi/text",
    importName: "analyzeKeywordCoverage, extractKeywords",
  },
  {
    id: "json",
    number: "06",
    title: "JSON extractor",
    shortTitle: "JSON\nextractor",
    description: "Pull the first complete object or array from messy text.",
    category: "data",
    packageName: "@carl.fyi/data",
    importName: "extractJsonFromText, parseJsonFromText",
  },
  {
    id: "html",
    number: "07",
    title: "HTML to text",
    shortTitle: "HTML\nto text",
    description: "Remove page chrome and markup while preserving readable structure.",
    category: "text",
    packageName: "@carl.fyi/text",
    importName: "htmlToText",
  },
  {
    id: "markdown",
    number: "08",
    title: "Markdown to text",
    shortTitle: "Markdown\nto text",
    description: "Remove formatting markers while keeping the words.",
    category: "text",
    packageName: "@carl.fyi/text",
    importName: "markdownToText",
  },
  {
    id: "slug",
    number: "09",
    title: "Slugify",
    shortTitle: "URL\nslugify",
    description: "Turn a title into a clean, bounded URL slug.",
    category: "text",
    packageName: "@carl.fyi/text",
    importName: "slugify",
  },
  {
    id: "compact",
    number: "10",
    title: "Compact number",
    shortTitle: "Compact\nnumber",
    description: "Format large values with readable K, M, B and T units.",
    category: "format",
    packageName: "@carl.fyi/format",
    importName: "compactNumber",
  },
  {
    id: "currency",
    number: "11",
    title: "Currency",
    shortTitle: "Currency\nformat",
    description: "Format ordinary and very small monetary values by locale.",
    category: "format",
    packageName: "@carl.fyi/format",
    importName: "formatCurrency",
  },
  {
    id: "bytes",
    number: "12",
    title: "Byte size",
    shortTitle: "Byte size\nformat",
    description: "Turn byte counts into decimal or binary display units.",
    category: "format",
    packageName: "@carl.fyi/format",
    importName: "formatBytes",
  },
  {
    id: "duration",
    number: "13",
    title: "Duration",
    shortTitle: "Duration\nformat",
    description: "Render milliseconds as clock or compact elapsed time.",
    category: "format",
    packageName: "@carl.fyi/format",
    importName: "formatDuration",
  },
  {
    id: "time-ago",
    number: "14",
    title: "Relative time",
    shortTitle: "Relative\ntime",
    description: "Describe a date relative to an injectable clock and locale.",
    category: "date",
    packageName: "@carl.fyi/format",
    importName: "formatTimeAgo",
  },
  {
    id: "debounce",
    number: "15",
    title: "Debounce",
    shortTitle: "Function\ndebounce",
    description: "Delay rapid calls with cancel, flush and pending controls.",
    category: "async",
    packageName: "@carl.fyi/runtime",
    importName: "debounce",
  },
  {
    id: "backoff",
    number: "16",
    title: "Retry backoff",
    shortTitle: "Retry\nbackoff",
    description: "Calculate and run bounded exponential retry schedules.",
    category: "async",
    packageName: "@carl.fyi/runtime",
    importName: "backoffDelay, withBackoff",
  },
  {
    id: "arrays",
    number: "17",
    title: "Array order",
    shortTitle: "Array\norder",
    description: "Move items immutably and reconcile saved identifier order.",
    category: "array",
    packageName: "@carl.fyi/data",
    importName: "applySavedOrder, moveItem",
  },
  {
    id: "files",
    number: "18",
    title: "Safe files",
    shortTitle: "Safe file\npaths",
    description: "Sanitise filenames and reject unsafe relative paths.",
    category: "files",
    packageName: "@carl.fyi/text",
    importName: "sanitizeFileName, safeRelativePath",
  },
  {
    id: "result",
    number: "19",
    title: "Result",
    shortTitle: "Typed\nresult",
    description: "Capture thrown and rejected operations in a serialisable Result.",
    category: "types",
    packageName: "@carl.fyi/runtime",
    importName: "fromThrowable",
  },
  {
    id: "git-branch",
    number: "20",
    title: "Git branch",
    shortTitle: "Git branch\nname",
    description: "Create safe, bounded branch names from tickets and titles.",
    category: "git",
    packageName: "@carl.fyi/text",
    importName: "ticketBranchName",
  },
  {
    id: "url",
    number: "21",
    title: "URL normaliser",
    shortTitle: "URL\nnormaliser",
    description: "Validate HTTP links, add a missing scheme and infer a host label.",
    category: "url",
    packageName: "@carl.fyi/web",
    importName: "companyFromUrl, normalizeHttpUrl",
  },
  {
    id: "pagination",
    number: "22",
    title: "Pagination",
    shortTitle: "Query\npagination",
    description: "Parse bounded page and limit values into a safe offset.",
    category: "http",
    packageName: "@carl.fyi/web",
    importName: "parsePagination",
  },
  {
    id: "uuid",
    number: "23",
    title: "UUID",
    shortTitle: "UUID\nvalidator",
    description: "Validate UUID structure, version and RFC variant.",
    category: "identifier",
    packageName: "@carl.fyi/web",
    importName: "isUuid, normalizeUuid",
  },
  {
    id: "timestamp",
    number: "24",
    title: "Unix timestamp",
    shortTitle: "Unix\ntimestamp",
    description: "Convert integer Unix seconds into an exact ISO date.",
    category: "date",
    packageName: "@carl.fyi/format",
    importName: "unixSecondsToDate",
  },
  {
    id: "base64",
    number: "25",
    title: "Base64 size",
    shortTitle: "Base64\nsize",
    description: "Inspect plain, URL-safe or data-URL Base64 without decoding it.",
    category: "encoding",
    packageName: "@carl.fyi/data",
    importName: "inspectBase64",
  },
  {
    id: "markdown-path",
    number: "26",
    title: "Join path",
    shortTitle: "Join\npath",
    description: "Join safe paths while preserving an optional protocol prefix.",
    category: "files",
    packageName: "@carl.fyi/text",
    importName: "joinPath",
  },
  {
    id: "markdown-links",
    number: "27",
    title: "Markdown links",
    shortTitle: "Markdown\nlinks",
    description: "Find and rewrite bare note links without touching code or ordinary links.",
    category: "markdown",
    packageName: "@carl.fyi/text",
    importName: "renameMarkdownNoteLinks",
  },
  {
    id: "rich-text",
    number: "28",
    title: "Rich text HTML",
    shortTitle: "Rich text\nto HTML",
    description: "Render a small rich-text AST as escaped, link-safe HTML.",
    category: "html",
    packageName: "@carl.fyi/text",
    importName: "richTextToHtml",
  },
  {
    id: "hash-cache",
    number: "29",
    title: "Content hash",
    shortTitle: "Content\nhash",
    description: "Create browser-safe SHA-256 keys for content-addressed caching.",
    category: "cache",
    packageName: "@carl.fyi/runtime",
    importName: "sha256Hex",
  },
  {
    id: "tokens",
    number: "30",
    title: "Design tokens",
    shortTitle: "Design token\ncompiler",
    description: "Compile nested tokens and aliases into CSS variables and DTCG JSON.",
    category: "tokens",
    packageName: "@carl.fyi/visual",
    importName: "compileTokens",
  },
  {
    id: "relevance",
    number: "31",
    title: "Related content",
    shortTitle: "Related content\nranking",
    description: "Rank content using explainable tag and significant-term overlap.",
    category: "relevance",
    packageName: "@carl.fyi/text",
    importName: "rankRelatedContent",
  },
  {
    id: "ipfs",
    number: "32",
    title: "IPFS gateway",
    shortTitle: "IPFS gateway\nURL",
    description: "Convert validated IPFS URIs into path or subdomain gateway URLs.",
    category: "web3",
    packageName: "@carl.fyi/web3",
    importName: "ipfsToGatewayUrl",
  },
  {
    id: "contact",
    number: "33",
    title: "Email and mentions",
    shortTitle: "Email and\nmentions",
    description: "Check email-shaped values and extract deduplicated @mentions.",
    category: "text",
    packageName: "@carl.fyi/text",
    importName: "extractMentions",
  },
  {
    id: "csv",
    number: "34",
    title: "CSV encoder",
    shortTitle: "CSV\nencoder",
    description: "Turn JSON records into correctly escaped, column-stable CSV.",
    category: "data",
    packageName: "@carl.fyi/data",
    importName: "toCsv",
  },
  {
    id: "theme",
    number: "35",
    title: "Theme resolver",
    shortTitle: "Theme\nresolver",
    description: "Resolve light, dark and system preferences deterministically.",
    category: "theme",
    packageName: "@carl.fyi/visual",
    importName: "resolveTheme",
  },
  {
    id: "random",
    number: "36",
    title: "Random code",
    shortTitle: "Secure random\ncode",
    description: "Generate unbiased, readable codes using cryptographic entropy.",
    category: "random",
    packageName: "@carl.fyi/runtime",
    importName: "randomCode",
  },
  {
    id: "date-range",
    number: "37",
    title: "Date range",
    shortTitle: "Date range\nformat",
    description: "Parse date-prefixed paths and format concise date ranges.",
    category: "date",
    packageName: "@carl.fyi/format",
    importName: "dateFromPrefixedPath, formatDateRange",
  },
  {
    id: "typography",
    number: "38",
    title: "Typography system",
    shortTitle: "Typography\nsystem",
    description: "Shape a small type scale and export semantic React text components.",
    category: "design system",
    packageName: "@carl.fyi/react",
    importName: "generateTypographySource",
  },
];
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

const remainingToolDocumentation = {
  ethereum: { kind: "web3", documentation: web3ToolDocumentation.ethereum },
  mesh: { kind: "visual", documentation: visualToolDocumentation.mesh },
  scatter: { kind: "visual", documentation: visualToolDocumentation.scatter },
  "music-id": { kind: "music", documentation: musicToolDocumentation["music-id"] },
  keywords: { kind: "text", documentation: textToolDocumentation.keywords },
  debounce: { kind: "runtime", documentation: runtimeToolDocumentation.debounce },
  backoff: { kind: "runtime", documentation: runtimeToolDocumentation.backoff },
  result: { kind: "runtime", documentation: runtimeToolDocumentation.result },
  url: { kind: "web", documentation: webToolDocumentation.url },
  pagination: { kind: "web", documentation: webToolDocumentation.pagination },
  uuid: { kind: "web", documentation: webToolDocumentation.uuid },
  "hash-cache": { kind: "runtime", documentation: runtimeToolDocumentation["hash-cache"] },
  tokens: { kind: "visual", documentation: visualToolDocumentation.tokens },
  relevance: { kind: "text", documentation: textToolDocumentation.relevance },
  ipfs: { kind: "web3", documentation: web3ToolDocumentation.ipfs },
  theme: { kind: "visual", documentation: visualToolDocumentation.theme },
  random: { kind: "runtime", documentation: runtimeToolDocumentation.random },
  typography: { kind: "react", documentation: reactToolDocumentation.typography },
} as const;

type RemainingToolId = keyof typeof remainingToolDocumentation;

function RemainingToolCompletion({ id, children }: { id: RemainingToolId; children: ReactNode }) {
  const entry = remainingToolDocumentation[id];
  const [code, setCode] = useState(() => documentationSnippet(entry.kind, entry.documentation));
  return (
    <ToolUsageContext.Provider value={setCode}>
      <ToolCompletion id={id} kind={entry.kind} code={code} documentation={entry.documentation}>
        {children}
      </ToolCompletion>
    </ToolUsageContext.Provider>
  );
}

function PackageStrip({ tool }: { tool: (typeof tools)[number] }) {
  const snippet = packageImportSnippet(tool.importName, tool.packageName);
  return (
    <div className="package-strip" id="npm">
      <div>
        <span>npm</span>
        <code>npm i {tool.packageName}</code>
      </div>
      <div>
        <span>import</span>
        <code>{snippet}</code>
      </div>
      <CopyButton
        value={snippet}
        label="Copy import"
        onCopy={() =>
          capturePackageLinkCopied({
            packageName: tool.packageName,
            copyType: "import_statement",
            toolId: tool.id,
          })
        }
      />
    </div>
  );
}

function ToolBody({ id, initialParams }: { id: ToolId; initialParams?: Readonly<Record<string, string>> }) {
  if (id === "ethereum")
    return (
      <RemainingToolCompletion id={id}>
        <EthereumTool />
      </RemainingToolCompletion>
    );
  if (id === "mesh")
    return (
      <RemainingToolCompletion id={id}>
        <MeshTool />
      </RemainingToolCompletion>
    );
  if (id === "scatter")
    return (
      <RemainingToolCompletion id={id}>
        <ScatterTool />
      </RemainingToolCompletion>
    );
  if (id === "music-id")
    return (
      <RemainingToolCompletion id={id}>
        <MusicIdentifierTool />
      </RemainingToolCompletion>
    );
  if (id === "keywords")
    return (
      <RemainingToolCompletion id={id}>
        <KeywordTool />
      </RemainingToolCompletion>
    );
  if (id === "json") return <JsonTool />;
  if (id === "html") return <HtmlTool />;
  if (id === "markdown") return <MarkdownTool />;
  if (id === "slug") return <SlugTool />;
  if (id === "compact") return <CompactNumberTool />;
  if (id === "currency") return <CurrencyTool />;
  if (id === "bytes") return <BytesTool />;
  if (id === "duration") return <DurationTool />;
  if (id === "time-ago") return <TimeAgoTool />;
  if (id === "debounce")
    return (
      <RemainingToolCompletion id={id}>
        <DebounceTool />
      </RemainingToolCompletion>
    );
  if (id === "backoff")
    return (
      <RemainingToolCompletion id={id}>
        <BackoffTool />
      </RemainingToolCompletion>
    );
  if (id === "arrays") return <ArraysTool />;
  if (id === "files") return <FilesTool initialParams={initialParams} />;
  if (id === "result")
    return (
      <RemainingToolCompletion id={id}>
        <ResultTool />
      </RemainingToolCompletion>
    );
  if (id === "git-branch") return <GitBranchTool />;
  if (id === "url")
    return (
      <RemainingToolCompletion id={id}>
        <UrlTool />
      </RemainingToolCompletion>
    );
  if (id === "pagination")
    return (
      <RemainingToolCompletion id={id}>
        <PaginationTool />
      </RemainingToolCompletion>
    );
  if (id === "uuid")
    return (
      <RemainingToolCompletion id={id}>
        <UuidTool />
      </RemainingToolCompletion>
    );
  if (id === "timestamp") return <TimestampTool />;
  if (id === "base64") return <Base64Tool />;
  if (id === "markdown-path") return <PathTool />;
  if (id === "markdown-links") return <MarkdownLinksTool />;
  if (id === "rich-text") return <RichTextTool />;
  if (id === "hash-cache")
    return (
      <RemainingToolCompletion id={id}>
        <HashTool />
      </RemainingToolCompletion>
    );
  if (id === "tokens")
    return (
      <RemainingToolCompletion id={id}>
        <TokensTool />
      </RemainingToolCompletion>
    );
  if (id === "relevance")
    return (
      <RemainingToolCompletion id={id}>
        <RelevanceTool />
      </RemainingToolCompletion>
    );
  if (id === "ipfs")
    return (
      <RemainingToolCompletion id={id}>
        <IpfsTool />
      </RemainingToolCompletion>
    );
  if (id === "contact") return <ContactTool />;
  if (id === "csv") return <CsvTool />;
  if (id === "theme")
    return (
      <RemainingToolCompletion id={id}>
        <ThemeTool />
      </RemainingToolCompletion>
    );
  if (id === "random")
    return (
      <RemainingToolCompletion id={id}>
        <RandomTool />
      </RemainingToolCompletion>
    );
  if (id === "date-range") return <DateRangeTool />;
  return (
    <RemainingToolCompletion id="typography">
      <TypographyTool />
    </RemainingToolCompletion>
  );
}

function ScatterHeaderBackground() {
  const seed = useSyncExternalStore(subscribeToScatterSeed, getBrowserScatterSeed, getServerScatterSeed);
  const items = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => ({ id: `header-${index + 1}`, aspectRatio: 0.7 + (index % 4) * 0.2 })),
    [],
  );
  const result = useMemo(
    () =>
      scatterImageLayout(
        items,
        { width: 800, height: 420 },
        { seed, minSizeRatio: 0.14, maxSizeRatio: 0.25, gap: 8, avoid: [{ x: 0, y: 80, width: 520, height: 280 }] },
      ),
    [items, seed],
  );
  const colors = ["#d9ff43", "#ff5c35", "#77a7ff", "#f3a6cf", "#ffcf52", "#9b7cff", "#5bd6bb"];

  return (
    <div className="scatter-header-background" aria-hidden="true">
      {result.placements.map((placement, index) => (
        <div
          className="scatter-item"
          key={placement.id}
          style={{
            left: `${placement.x / 8}%`,
            top: `${placement.y / 4.2}%`,
            width: `${placement.width / 8}%`,
            height: `${placement.height / 4.2}%`,
            background: colors[index % colors.length],
            transform: `rotate(${(placement.scale - 0.5) * 10}deg)`,
            zIndex: index + 1,
          }}
        >
          <span>{String(index + 1).padStart(2, "0")}</span>
        </div>
      ))}
    </div>
  );
}

export function PackageWorkbench({
  packageName,
  initialParams = {},
}: {
  packageName: PackageName;
  initialParams?: Readonly<Record<string, string>>;
}) {
  const packageTools = tools.filter((item) => item.packageName === packageName);
  const initialTool = packageTools.some((item) => item.id === initialParams.tool)
    ? (initialParams.tool as ToolId)
    : null;
  const [active, setActive] = useState<ToolId | null>(initialTool);
  const [mountedTools, setMountedTools] = useState<ReadonlySet<ToolId>>(() =>
    initialTool ? new Set([initialTool]) : new Set(),
  );

  function toggleTool(id: ToolId) {
    const next = active === id ? null : id;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMountedTools(next ? new Set([next]) : new Set());
    } else {
      setMountedTools((current) => {
        const updated = new Set(current);
        updated.add(id);
        if (next) updated.add(next);
        return updated;
      });
    }

    setActive(next);
    replaceUrlParams({ tool: next });
  }

  return (
    <section className="package-tools" aria-label="Package tools">
      <div className="tool-accordion">
        {packageTools.map((item) => {
          const isOpen = active === item.id;
          const isMounted = mountedTools.has(item.id);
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
                <span className="tool-accordion-action" aria-hidden="true">
                  {isOpen ? "Close" : "View example"}
                </span>
                <span className="tool-accordion-icon" aria-hidden="true">
                  +
                </span>
              </button>
              <div
                className="tool-accordion-panel"
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                aria-hidden={!isOpen}
                inert={!isOpen}
                onTransitionEnd={(event) => {
                  if (event.currentTarget !== event.target || event.propertyName !== "grid-template-rows" || isOpen) {
                    return;
                  }

                  setMountedTools((current) => {
                    if (!current.has(item.id)) return current;
                    const updated = new Set(current);
                    updated.delete(item.id);
                    return updated;
                  });
                }}
              >
                <div className="tool-accordion-panel-clip">
                  {isMounted && (
                    <div className="tool-panel">
                      <ToolBody id={item.id} initialParams={initialParams} />
                      <PackageStrip tool={item} />
                    </div>
                  )}
                </div>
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
        <a className="wordmark" href="#top" aria-label="tools.carl.fyi home">
          tools.carl.fyi
        </a>
        <nav aria-label="Primary navigation">
          <a href="#packages">Packages</a>
          <a className="external-nav-link" href="https://github.com/carlfairclough/tools.carl.fyi">
            <GitHubIcon className="nav-link-icon" />
            GitHub
          </a>
          <a className="external-nav-link" href="https://carl.fyi">
            My website
            <ExternalLinkIcon className="nav-link-icon" />
          </a>
        </nav>
      </header>
      <section className="hero" id="top">
        <div className="hero-copy">
          <ScatterHeaderBackground />
          <div className="hero-intro">
            <h1>Useful things for making things.</h1>
            <p>A small collection of focused utilities, organised as ten packages.</p>
          </div>
        </div>
      </section>
      <section className="catalogue" id="packages" aria-label="Packages">
        <div className="package-list">
          {packages.map((item, index) => {
            const packageTools = tools.filter((tool) => tool.packageName === item.packageName);

            return (
              <Link className="package-row" href={`/packages/${item.slug}`} key={item.slug}>
                <span className="package-index">0{index + 1}</span>
                <div className="package-identity">
                  <h3>{item.name}</h3>
                  <code>{item.packageName}</code>
                </div>
                <p>{item.description}</p>
                <div className="package-tool-summary">
                  <ul className="package-tool-list" aria-label={`${item.name} tools`}>
                    {packageTools.map((tool) => (
                      <li className="package-tool-chip" key={tool.id}>
                        {tool.title}
                      </li>
                    ))}
                  </ul>
                </div>
                <ArrowRightIcon className="arrow" />
              </Link>
            );
          })}
        </div>
      </section>
      <footer>
        <span>tools.carl.fyi</span>
        <span>Code for the fiddly bits.</span>
        <span>2026</span>
      </footer>
    </main>
  );
}
