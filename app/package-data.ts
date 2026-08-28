export const packages = [
  {
    slug: "data",
    name: "Data",
    packageName: "@carl.fyi/data",
    description: "Transform arrays, JSON, Base64 and tabular data with predictable, dependency-free primitives.",
  },
  {
    slug: "text",
    name: "Text",
    packageName: "@carl.fyi/text",
    description: "Clean, name, render and safely link text, Markdown and file-oriented content.",
  },
  {
    slug: "format",
    name: "Format",
    packageName: "@carl.fyi/format",
    description: "Format numbers, money, byte sizes, durations, timestamps and date ranges.",
  },
  {
    slug: "runtime",
    name: "Runtime",
    packageName: "@carl.fyi/runtime",
    description: "Control asynchronous work, caching, typed failures and secure randomness.",
  },
  {
    slug: "web",
    name: "Web",
    packageName: "@carl.fyi/web",
    description: "Normalise URLs and resolve web-facing pagination, UUID and provider identifiers.",
  },
  {
    slug: "visual",
    name: "Visual",
    packageName: "@carl.fyi/visual",
    description: "Deterministic generators for gradients and image layouts.",
  },
  {
    slug: "music",
    name: "Music",
    packageName: "@carl.fyi/music",
    description: "Compare catalogue releases deterministically across titles, artists, editions and years.",
  },
  {
    slug: "keywords",
    name: "Keywords",
    packageName: "@carl.fyi/keywords",
    description: "Extract important terms from reference text and measure their coverage in another text.",
  },
  {
    slug: "tokens",
    name: "Tokens",
    packageName: "@carl.fyi/tokens",
    description: "Compile design tokens into CSS variables and DTCG-compatible JSON.",
  },
  {
    slug: "ai",
    name: "AI",
    packageName: "@carl.fyi/ai",
    description: "Provider-neutral token, cost and deterministic model-routing primitives.",
  },
  {
    slug: "web3",
    name: "Web3",
    packageName: "@carl.fyi/web3",
    description: "Strict IPFS, chain and on-chain display utilities.",
  },
  {
    slug: "typography",
    name: "Typography",
    packageName: "@carl.fyi/typography",
    description: "Create semantic React text components from a compact, reusable type scale.",
  },
] as const;

export type PackageName = (typeof packages)[number]["packageName"];
