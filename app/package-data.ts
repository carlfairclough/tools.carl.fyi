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
    description: "Clean, name, analyse, rank and safely render text, Markdown and file-oriented content.",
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
    description: "Normalise URLs and resolve web-facing pagination and UUID identifiers.",
  },
  {
    slug: "visual",
    name: "Visual",
    packageName: "@carl.fyi/visual",
    description: "Build gradients, image layouts, generated assets, design tokens and themes.",
  },
  {
    slug: "music",
    name: "Music",
    packageName: "@carl.fyi/music",
    description: "Resolve provider identifiers across major music services and catalogue URL formats.",
  },
  {
    slug: "react",
    name: "React",
    packageName: "@carl.fyi/react",
    description: "Create semantic React components from compact, reusable design-system configuration.",
  },
  {
    slug: "web3",
    name: "Web3",
    packageName: "@carl.fyi/web3",
    description: "Strict IPFS, chain and on-chain display utilities.",
  },
] as const;

export type PackageName = (typeof packages)[number]["packageName"];
