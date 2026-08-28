import dataPackage from "../packages/data/package.json";
import formatPackage from "../packages/format/package.json";
import musicPackage from "../packages/music/package.json";
import reactPackage from "../packages/react/package.json";
import runtimePackage from "../packages/runtime/package.json";
import textPackage from "../packages/text/package.json";
import visualPackage from "../packages/visual/package.json";
import webPackage from "../packages/web/package.json";
import web3Package from "../packages/web3/package.json";

export const packages = [
  {
    slug: "data",
    name: "Data",
    packageName: "@carl.fyi/data",
    description: dataPackage.description,
  },
  {
    slug: "text",
    name: "Text",
    packageName: "@carl.fyi/text",
    description: textPackage.description,
  },
  {
    slug: "format",
    name: "Format",
    packageName: "@carl.fyi/format",
    description: formatPackage.description,
  },
  {
    slug: "runtime",
    name: "Runtime",
    packageName: "@carl.fyi/runtime",
    description: runtimePackage.description,
  },
  {
    slug: "web",
    name: "Web",
    packageName: "@carl.fyi/web",
    description: webPackage.description,
  },
  {
    slug: "visual",
    name: "Visual",
    packageName: "@carl.fyi/visual",
    description: visualPackage.description,
  },
  {
    slug: "music",
    name: "Music",
    packageName: "@carl.fyi/music",
    description: musicPackage.description,
  },
  {
    slug: "react",
    name: "React",
    packageName: "@carl.fyi/react",
    description: reactPackage.description,
  },
  {
    slug: "web3",
    name: "Web3",
    packageName: "@carl.fyi/web3",
    description: web3Package.description,
  },
] as const;

export type PackageName = (typeof packages)[number]["packageName"];
