import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import prettier from "prettier";
import ts from "typescript";

const projectRoot = process.cwd();
const outputPath = path.join(projectRoot, "app/generated/tool-documentation.ts");
const prettierConfig = (await prettier.resolveConfig(path.join(projectRoot, "package.json"))) ?? {};

// This is intentionally only an association manifest. All displayed signatures,
// prose, parameters, defaults, errors, and examples come from package source.
const manifest = {
  data: {
    json: { source: "json.ts", exports: ["extractJsonFromText", "parseJsonFromText"] },
    arrays: { source: "arrays.ts", exports: ["moveItem", "applySavedOrder"] },
    base64: { source: "encoding.ts", exports: ["inspectBase64"] },
    csv: { source: "csv.ts", exports: ["toCsv"] },
  },
  format: {
    compact: { source: "format.ts", exports: ["compactNumber"] },
    currency: { source: "format.ts", exports: ["formatCurrency"] },
    bytes: { source: "format.ts", exports: ["formatBytes"] },
    duration: { source: "format.ts", exports: ["formatDuration"] },
    "time-ago": { source: "format.ts", exports: ["formatTimeAgo"] },
    timestamp: { source: "dates.ts", exports: ["unixSecondsToDate"] },
    "date-range": { source: "dates.ts", exports: ["formatDateRange", "dateFromPrefixedPath"] },
  },
  runtime: {
    debounce: { source: "async.ts", exports: ["debounce"] },
    backoff: { source: "async.ts", exports: ["backoffDelay", "withBackoff"] },
    result: { source: "result.ts", exports: ["fromThrowable"] },
    "hash-cache": { source: "cache.ts", exports: ["sha256Hex"] },
    random: { source: "random.ts", exports: ["randomCode"] },
  },
  web: {
    url: { source: "url.ts", exports: ["normalizeHttpUrl", "companyFromUrl"] },
    pagination: { source: "http.ts", exports: ["parsePagination"] },
    uuid: { source: "identifiers.ts", exports: ["isUuid", "normalizeUuid"] },
  },
  visual: {
    mesh: { source: "mesh-gradient.ts", exports: ["seededMeshGradient"] },
    scatter: { source: "scatter-layout.ts", exports: ["scatterImageLayout"] },
    tokens: { source: "tokens.ts", exports: ["compileTokens"] },
    theme: { source: "theme.ts", exports: ["resolveTheme"] },
  },
  music: {
    "music-id": { source: "music-identifiers.ts", exports: ["parseMusicIdentifier"] },
  },
  react: {
    typography: { source: "index.ts", exports: ["generateTypographySource"] },
  },
  text: {
    html: { source: "text.ts", exports: ["htmlToText"] },
    markdown: { source: "text.ts", exports: ["markdownToText"] },
    slug: { source: "text.ts", exports: ["slugify"] },
    files: { source: "files.ts", exports: ["sanitizeFileName", "safeRelativePath"] },
    "git-branch": { source: "git.ts", exports: ["ticketBranchName", "branchSlug"] },
    "markdown-path": { source: "files.ts", exports: ["joinPath"] },
    "markdown-links": { source: "markdown-links.ts", exports: ["renameMarkdownNoteLinks"] },
    "rich-text": { source: "rich-text.ts", exports: ["richTextToHtml"] },
    contact: { source: "contact.ts", exports: ["isLikelyEmail", "extractMentions"] },
    keywords: { source: "keywords.ts", exports: ["extractKeywords", "analyzeKeywordCoverage"] },
    relevance: { source: "relevance.ts", exports: ["rankRelatedContent"] },
  },
  web3: {
    ethereum: { source: "ethereum.ts", exports: ["ethereumAddress", "buildBlockExplorerUrl"] },
    ipfs: { source: "ipfs.ts", exports: ["ipfsToGatewayUrl"] },
  },
};

const packageSlugs = Object.keys(manifest);
const sourcePaths = packageSlugs.flatMap((packageSlug) => {
  const sourceDirectory = path.join(projectRoot, "packages", packageSlug, "src");
  return fs
    .readdirSync(sourceDirectory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
    .map((entry) => path.join(sourceDirectory, entry.name));
});

const program = ts.createProgram(sourcePaths, {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.NodeNext,
  moduleResolution: ts.ModuleResolutionKind.NodeNext,
  strict: true,
  skipLibCheck: true,
});
const checker = program.getTypeChecker();

function textOf(comment) {
  return (ts.getTextOfJSDocComment(comment) ?? "")
    .replace(
      /\{@link\s+([^\s}|]+)(?:\s*\|\s*([^}]+))?\}/g,
      (_match, target, label) => `\`${(label ?? target).trim()}\``,
    )
    .replace(/\s+/g, " ")
    .trim();
}

function rawTextOf(comment) {
  return (ts.getTextOfJSDocComment(comment) ?? "").trim();
}

function documentationFor(node, label) {
  const jsDoc = node.jsDoc?.at(-1);
  if (!jsDoc) throw new Error(`${label} is missing a TSDoc block`);

  const tags = [...(jsDoc.tags ?? [])];
  const values = (name) => tags.filter((tag) => tag.tagName.text === name);
  const summary = textOf(jsDoc.comment);
  const remarks = textOf(values("remarks")[0]?.comment);
  const returns = textOf(values("returns")[0]?.comment);
  const exampleTag = values("example")[0];
  const example = rawTextOf(exampleTag?.comment)
    .replace(/^```(?:ts|typescript)?\s*/i, "")
    .replace(/\s*```$/, "")
    .replace(/\\u0040/gi, "@")
    .trim();

  if (!summary) throw new Error(`${label} is missing a summary`);
  if (!remarks) throw new Error(`${label} is missing @remarks`);
  if (!returns) throw new Error(`${label} is missing @returns`);
  if (!example) throw new Error(`${label} is missing @example`);

  const parameters = new Map(
    values("param").map((tag) => [tag.name?.getText(), textOf(tag.comment).replace(/^-\s*/, "")]),
  );
  return {
    summary,
    remarks,
    returns,
    throws: values("throws")
      .map((tag) => textOf(tag.comment))
      .filter(Boolean),
    example,
    parameters,
  };
}

function propertyDocumentation(declaration, label) {
  const jsDoc = declaration.jsDoc?.at(-1);
  const description = textOf(jsDoc?.comment);
  if (!description) throw new Error(`${label} is missing a property description`);
  const defaultTag = [...(jsDoc?.tags ?? [])].find((tag) => tag.tagName.text === "defaultValue");
  const defaultValue = rawTextOf(defaultTag?.comment).replace(/^`|`$/g, "").trim();
  return { description, ...(defaultValue ? { defaultValue } : {}) };
}

function localPropertyDeclarations(type) {
  const value = checker.getNonNullableType(type);
  if (value.isUnion()) return value.types.flatMap(localPropertyDeclarations);
  return checker.getPropertiesOfType(value).flatMap((symbol) => {
    const declaration = symbol.declarations?.find(
      (candidate) =>
        ts.isPropertySignature(candidate) &&
        candidate.getSourceFile().fileName.startsWith(path.join(projectRoot, "packages/")),
    );
    return declaration ? [{ symbol, declaration }] : [];
  });
}

function nestedParameters(type, rootName) {
  const result = [];
  const seenPaths = new Set();

  function visit(currentType, currentPath, depth) {
    if (depth > 6) throw new Error(`Nested API type exceeds six levels at ${currentPath}`);
    const value = checker.getNonNullableType(currentType);
    if (value.isUnion()) {
      for (const member of value.types) visit(member, currentPath, depth);
      return;
    }
    if (checker.isArrayType(value) || checker.isTupleType(value)) {
      const element = checker.getIndexTypeOfType(value, ts.IndexKind.Number);
      if (element && localPropertyDeclarations(element).length) visit(element, `${currentPath}[]`, depth + 1);
      return;
    }

    for (const { symbol, declaration } of localPropertyDeclarations(value)) {
      const name = `${currentPath}.${symbol.name}`;
      if (seenPaths.has(name)) continue;
      seenPaths.add(name);
      const docs = propertyDocumentation(declaration, name);
      const propertyType = checker.getTypeOfSymbolAtLocation(symbol, declaration);
      result.push({
        name,
        type: declaration.type?.getText(declaration.getSourceFile()) ?? checker.typeToString(propertyType),
        description: docs.description,
        ...(declaration.questionToken ? { optional: true } : {}),
        ...(docs.defaultValue ? { defaultValue: docs.defaultValue } : {}),
      });
      visit(propertyType, name, depth + 1);
    }
  }

  visit(type, rootName, 0);
  return result;
}

function functionDocumentation(sourceFile, exportName) {
  const declaration = sourceFile.statements.find(
    (statement) =>
      ts.isFunctionDeclaration(statement) &&
      statement.name?.text === exportName &&
      statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword),
  );
  if (!declaration) throw new Error(`${sourceFile.fileName} does not export ${exportName}`);

  const docs = documentationFor(declaration, exportName);
  const signature = checker.getSignatureFromDeclaration(declaration);
  if (!signature) throw new Error(`Unable to resolve the signature for ${exportName}`);

  const parameters = declaration.parameters.flatMap((parameter) => {
    if (!ts.isIdentifier(parameter.name)) throw new Error(`${exportName} uses an unsupported destructured parameter`);
    const name = parameter.name.text;
    const description = docs.parameters.get(name);
    if (!description) throw new Error(`${exportName} is missing @param ${name}`);
    const initializer = parameter.initializer?.getText(sourceFile);
    const primary = {
      name,
      type: parameter.type?.getText(sourceFile) ?? checker.typeToString(checker.getTypeAtLocation(parameter)),
      description,
      ...(parameter.questionToken || parameter.initializer ? { optional: true } : {}),
      ...(initializer && initializer !== "{}" ? { defaultValue: initializer } : {}),
    };
    return [primary, ...nestedParameters(checker.getTypeAtLocation(parameter), name)];
  });

  return {
    name: exportName,
    signature: `${exportName}${checker.signatureToString(signature, declaration, ts.TypeFormatFlags.NoTruncation)}`,
    summary: docs.summary,
    remarks: docs.remarks,
    parameters,
    returns: docs.returns,
    ...(docs.throws.length ? { throws: docs.throws } : {}),
    example: docs.example,
  };
}

function compilePackage(packageSlug, tools) {
  return Object.fromEntries(
    Object.entries(tools).map(([toolId, entry]) => {
      const sourcePath = path.join(projectRoot, `packages/${packageSlug}/src/${entry.source}`);
      const sourceFile = program.getSourceFile(sourcePath);
      if (!sourceFile) throw new Error(`Unable to load ${sourcePath}`);
      const sourceSlug = entry.source.replace(/\.ts$/, "");
      return [
        toolId,
        {
          module: sourceSlug === "index" ? `@carl.fyi/${packageSlug}` : `@carl.fyi/${packageSlug}/${sourceSlug}`,
          functions: entry.exports.map((exportName) => functionDocumentation(sourceFile, exportName)),
        },
      ];
    }),
  );
}

const compiled = Object.fromEntries(
  Object.entries(manifest).map(([packageSlug, tools]) => [packageSlug, compilePackage(packageSlug, tools)]),
);

const generatedPackages = Object.entries(compiled)
  .map(([packageSlug, documentation]) => {
    const typePrefix = packageSlug[0].toUpperCase() + packageSlug.slice(1);
    return `export const ${packageSlug}ToolDocumentation = ${JSON.stringify(documentation, null, 2)} as const satisfies Record<string, ToolDocumentation>;
export type ${typePrefix}ToolId = keyof typeof ${packageSlug}ToolDocumentation;`;
  })
  .join("\n\n");

const generatedSource = `// Generated by scripts/generate-tool-documentation.mjs. Do not edit by hand.
import type { ToolDocumentation } from "../tool-documentation";

${generatedPackages}
`;
const generated = await prettier.format(generatedSource, { ...prettierConfig, parser: "typescript" });

function markdownCell(value) {
  return String(value).replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

function markdownCode(value) {
  const text = String(value);
  const delimiter = text.includes("``") ? "```" : text.includes("`") ? "``" : "`";
  return `${delimiter}${text}${delimiter}`;
}

function sourceModule(packageSlug, sourceFile) {
  const sourceSlug = path.basename(sourceFile.fileName, ".ts");
  return sourceSlug === "index" ? `@carl.fyi/${packageSlug}` : `@carl.fyi/${packageSlug}/${sourceSlug}`;
}

function exportKind(symbol) {
  const flags = symbol.flags;
  if (flags & ts.SymbolFlags.Class) return "class";
  if (flags & ts.SymbolFlags.Function) return "function";
  if (flags & ts.SymbolFlags.Interface) return "interface";
  if (flags & ts.SymbolFlags.TypeAlias) return "type";
  if (flags & ts.SymbolFlags.Enum) return "enum";
  if (flags & ts.SymbolFlags.Variable) return "value";
  return "export";
}

function packageExports(packageSlug) {
  const indexPath = path.join(projectRoot, "packages", packageSlug, "src", "index.ts");
  const sourceFile = program.getSourceFile(indexPath);
  const moduleSymbol = sourceFile && checker.getSymbolAtLocation(sourceFile);
  if (!sourceFile || !moduleSymbol) throw new Error(`Unable to resolve public exports for ${packageSlug}`);

  return checker
    .getExportsOfModule(moduleSymbol)
    .map((exportedSymbol) => {
      const symbol =
        exportedSymbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exportedSymbol) : exportedSymbol;
      const declaration = symbol.declarations?.find((candidate) =>
        candidate.getSourceFile().fileName.startsWith(path.join(projectRoot, "packages", packageSlug, "src")),
      );
      const description = ts.displayPartsToString(symbol.getDocumentationComment(checker)).replace(/\s+/g, " ").trim();
      return {
        name: exportedSymbol.name,
        kind: exportKind(symbol),
        module: declaration ? sourceModule(packageSlug, declaration.getSourceFile()) : `@carl.fyi/${packageSlug}`,
        description: description || `Public ${exportKind(symbol)} exported by this package.`,
      };
    })
    .sort((left, right) => left.module.localeCompare(right.module) || left.name.localeCompare(right.name));
}

function entryPointRows(packageJson) {
  return Object.keys(packageJson.exports).map((subpath) => {
    const importPath = subpath === "." ? packageJson.name : `${packageJson.name}/${subpath.replace(/^\.\//, "")}`;
    return `| ${markdownCode(importPath)} | ${subpath === "." ? "All public exports" : "Focused subpath import"} |`;
  });
}

function functionReference(api, packageName) {
  const parameterRows = api.parameters.length
    ? [
        "| Parameter | Type | Description |",
        "| --- | --- | --- |",
        ...api.parameters.map((parameter) => {
          const name = `${parameter.name}${parameter.optional ? " (optional)" : ""}`;
          const defaultValue = parameter.defaultValue ? ` Default: ${markdownCode(parameter.defaultValue)}.` : "";
          return `| ${markdownCode(name)} | ${markdownCell(markdownCode(parameter.type))} | ${markdownCell(parameter.description)}${defaultValue} |`;
        }),
      ].join("\n")
    : "This function takes no parameters.";
  const throws = api.throws?.length
    ? `\n\n**Throws**\n\n${api.throws.map((statement) => `- ${statement}`).join("\n")}`
    : "";

  return `### ${markdownCode(api.name)}

\`\`\`ts
${api.signature}
\`\`\`

${api.summary}

${api.remarks}

${parameterRows}

**Returns:** ${api.returns}${throws}

**Example**

\`\`\`ts
import { ${api.name} } from "${packageName}";

${api.example}
\`\`\``;
}

function packageReadme(packageSlug, documentation) {
  const packageDirectory = path.join(projectRoot, "packages", packageSlug);
  const packageJson = JSON.parse(fs.readFileSync(path.join(packageDirectory, "package.json"), "utf8"));
  const publicExports = packageExports(packageSlug);
  const documentedModules = Object.values(documentation);
  const firstModule = documentedModules[0];
  const firstFunctions = firstModule.functions.map(({ name }) => name).join(", ");
  const packageDependencies = [
    ...Object.entries(packageJson.dependencies ?? {}).map(
      ([name, version]) => `${markdownCode(name)} ${markdownCode(version)}`,
    ),
    ...Object.entries(packageJson.peerDependencies ?? {}).map(
      ([name, version]) => `${markdownCode(name)} ${markdownCode(version)} (peer dependency)`,
    ),
  ];
  const dependencySection = packageDependencies.length
    ? `\n\n## Requirements\n\n${packageDependencies.map((dependency) => `- ${dependency}`).join("\n")}`
    : "";
  const apiReference = documentedModules
    .map(
      (tool) => `## ${markdownCode(tool.module)}

${tool.functions.map((api) => functionReference(api, packageJson.name)).join("\n\n")}`,
    )
    .join("\n\n");

  return `<!-- Generated from package.json and src TSDoc by scripts/generate-tool-documentation.mjs. Do not edit by hand. -->

# ${packageJson.name}

${packageJson.description}

[Interactive documentation](https://tools.carl.fyi/packages/${packageSlug})

## Install

\`\`\`sh
npm install ${packageJson.name}
\`\`\`

## Quick start

\`\`\`ts
import { ${firstFunctions} } from "${packageJson.name}";

${firstModule.functions.map(({ example }) => example).join("\n\n")}
\`\`\`

## Entry points

| Import | Purpose |
| --- | --- |
${entryPointRows(packageJson).join("\n")}

All entry points are ESM, side-effect-free, and include TypeScript declarations.${dependencySection}

## Public API

This is the complete export inventory. The detailed reference below mirrors the APIs demonstrated on the documentation website; its signatures, descriptions, defaults, errors, and examples are compiled from the package source.

| Export | Kind | Import from | Description |
| --- | --- | --- | --- |
${publicExports
  .map(
    (item) =>
      `| ${markdownCode(item.name)} | ${item.kind} | ${markdownCode(item.module)} | ${markdownCell(item.description)} |`,
  )
  .join("\n")}

# API reference

${apiReference}

## License

[MIT](./LICENSE)
`;
}

const generatedReadmes = await Promise.all(
  Object.entries(compiled).map(async ([packageSlug, documentation]) => ({
    path: path.join(projectRoot, "packages", packageSlug, "README.md"),
    content: await prettier.format(packageReadme(packageSlug, documentation), {
      ...prettierConfig,
      parser: "markdown",
    }),
  })),
);

if (process.argv.includes("--check")) {
  const staleReadmes = generatedReadmes
    .filter(
      ({ path: readmePath, content }) => !fs.existsSync(readmePath) || fs.readFileSync(readmePath, "utf8") !== content,
    )
    .map(({ path: readmePath }) => path.relative(projectRoot, readmePath));
  if (staleReadmes.length) {
    throw new Error(
      `Generated package documentation is stale:\n${staleReadmes.join("\n")}\nRun npm run docs:generate.`,
    );
  }
  console.log("Tool documentation manifest, source TSDoc, and package READMEs are valid.");
} else {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, generated);
  for (const { path: readmePath, content } of generatedReadmes) fs.writeFileSync(readmePath, content);
  console.log(`Generated ${path.relative(projectRoot, outputPath)} and ${generatedReadmes.length} package READMEs`);
}
