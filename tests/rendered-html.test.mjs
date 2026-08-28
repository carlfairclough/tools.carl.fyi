import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const nextBin = fileURLToPath(new URL("../node_modules/next/dist/bin/next", import.meta.url));
let app;
let appOutput = "";
let origin;

async function availablePort() {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const address = probe.address();
      probe.close((error) => (error ? reject(error) : resolve(address.port)));
    });
  });
}

before(async () => {
  const port = await availablePort();
  origin = `http://127.0.0.1:${port}`;
  app = spawn(process.execPath, [nextBin, "start", "-H", "127.0.0.1", "-p", String(port)], {
    cwd: projectRoot,
    env: { ...process.env, NODE_ENV: "production" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  app.stdout.on("data", (chunk) => {
    appOutput += chunk;
  });
  app.stderr.on("data", (chunk) => {
    appOutput += chunk;
  });

  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (app.exitCode !== null) throw new Error(`Next.js exited before becoming ready.\n${appOutput}`);
    try {
      const response = await fetch(origin);
      await response.body?.cancel();
      return;
    } catch {
      await delay(50);
    }
  }
  throw new Error(`Next.js did not become ready.\n${appOutput}`);
});

after(() => {
  if (app?.exitCode === null) app.kill("SIGTERM");
});

async function render(pathname = "/") {
  return fetch(new URL(pathname, origin), { headers: { accept: "text/html" } });
}

function assertUsesSiteSocialImage(html) {
  assert.match(html, /<meta property="og:image" content="https:\/\/tools\.carl\.fyi\/og-image\.png"\/>/i);
  assert.match(html, /<meta property="og:image:width" content="1200"\/>/i);
  assert.match(html, /<meta property="og:image:height" content="630"\/>/i);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image"\/>/i);
  assert.match(html, /<meta name="twitter:image" content="https:\/\/tools\.carl\.fyi\/og-image\.png"\/>/i);
}

test("server-renders the tools catalogue", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /<title>Tools — carl\.fyi<\/title>/i);
  assertUsesSiteSocialImage(html);
  assert.match(html, /Useful things/);
  assert.match(html, /Image scatter/);
  assert.match(html, /class="scatter-header-background"[^>]*aria-hidden="true"/);
  assert.doesNotMatch(html, /<a[^>]*class="scatter-header/);
  assert.doesNotMatch(html, /<h2[^>]*>Four packages\.<\/h2>/);
  assert.doesNotMatch(html, /Each package has its own tools/);
  assert.match(html, /href="\/packages\/visual"/);
  assert.doesNotMatch(html, /href="\/packages\/(?:keywords|tokens|typography)"/);
  assert.match(html, /class="package-list"/);
  assert.match(html, /class="package-row"/);
  assert.equal((html.match(/class="package-row"/g) ?? []).length, 9);
  assert.match(html, /aria-label="Web tools"/);
  assert.match(html, /<li class="package-tool-chip">Music identifier<\/li>/);
  assert.match(html, /<li class="package-tool-chip">URL normaliser<\/li>/);
  assert.match(html, /<li class="package-tool-chip">Email and mentions<\/li>/);
  assert.doesNotMatch(html, /\+\d+ more/);
  assert.match(html, /Keyword coverage/);
  assert.doesNotMatch(html, /Keyword matcher|Album matcher|PNG icon/);
  assert.doesNotMatch(html, /SkeletonPreview|react-loading-skeleton/i);
});

for (const retiredSlug of ["keywords", "tokens", "typography", "ai"]) {
  test(`does not expose the retired ${retiredSlug} package route`, async () => {
    const response = await render(`/packages/${retiredSlug}`);
    assert.equal(response.status, 404);
  });
}

test("restores the Safe files tool parameters from the URL", async () => {
  const response = await render("/packages/text?tool=files&fileName=meeting%20notes%2F&path=notes%2F&allowHidden=true");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /id="tool-files-trigger"[^>]*aria-expanded="true"/);
  assert.match(html, /value="meeting notes\/"/);
  assert.match(html, /value="notes\/"/);
  assert.match(html, /Sanitised filename/);
  assert.match(html, />meeting-notes</);
  assert.match(html, /null · unsafe path/);
});

test("renders duration week and year grouping controls", async () => {
  const response = await render("/packages/format?tool=duration");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /options\.showWeeks/);
  assert.match(html, /options\.showYears/);
  assert.match(html, /1y 2w 3d 04:05:06\.250/);
});

test("renders every Data item with the shared completion contract in order", async (context) => {
  const resultLabels = {
    json: "Parsed JSON",
    arrays: "Reordered copy",
    base64: "text/plain",
    csv: "CSV · 2 rows",
  };

  for (const [tool, resultLabel] of Object.entries(resultLabels)) {
    await context.test(tool, async () => {
      const response = await render(`/packages/data?tool=${tool}`);
      assert.equal(response.status, 200);
      const html = await response.text();
      const completion = html.indexOf(`data-tool-kind="data" data-tool="${tool}"`);
      const input = html.indexOf("<textarea", completion);
      const result = html.indexOf(resultLabel, input);
      const code = html.indexOf('class="code-block', result);
      const api = html.indexOf('class="api-documentation', code);
      const install = html.indexOf('class="package-strip', api);

      assert.ok(completion >= 0, `missing completion wrapper for ${tool}`);
      assert.ok(input > completion, `missing interactive input for ${tool}`);
      assert.ok(result > input, `missing visible result for ${tool}`);
      assert.ok(code > result, `missing shared CodeBlock for ${tool}`);
      assert.ok(api > code, `missing API documentation for ${tool}`);
      assert.ok(install > api, `missing package strip for ${tool}`);
      assert.match(html.slice(code, api), /Usage · TypeScript/);
      assert.match(html.slice(api, install), /API reference/);
    });
  }
});

test("renders every Format item with the shared completion contract in order", async (context) => {
  const resultLabels = {
    compact: "Compact value",
    currency: "Formatted amount",
    bytes: "File size",
    duration: "Duration",
    "time-ago": "Relative time · deterministic UTC preview",
    timestamp: "ISO date · UTC",
    "date-range": "Formatted date range",
  };

  for (const [tool, resultLabel] of Object.entries(resultLabels)) {
    await context.test(tool, async () => {
      const response = await render(`/packages/format?tool=${tool}`);
      assert.equal(response.status, 200);
      const html = await response.text();
      const completion = html.indexOf(`data-tool-kind="format" data-tool="${tool}"`);
      const input = html.indexOf("<input", completion);
      const result = html.indexOf(resultLabel, input);
      const code = html.indexOf('class="code-block', result);
      const api = html.indexOf('class="api-documentation', code);
      const install = html.indexOf('class="package-strip', api);

      assert.ok(completion >= 0, `missing completion wrapper for ${tool}`);
      assert.ok(input > completion, `missing interactive input for ${tool}`);
      assert.ok(result > input, `missing visible result for ${tool}`);
      assert.ok(code > result, `missing shared CodeBlock for ${tool}`);
      assert.ok(api > code, `missing API documentation for ${tool}`);
      assert.ok(install > api, `missing package strip for ${tool}`);
      assert.match(html.slice(code, api), /Usage · TypeScript/);
      assert.match(html.slice(api, install), /API reference/);
    });
  }
});

test("renders every Text item with the shared completion contract in order", async (context) => {
  const resultLabels = {
    html: "Plain text",
    markdown: "Plain text",
    slug: "Slug",
    files: "Sanitised filename",
    "git-branch": "Branch · title slug",
    "markdown-path": "Joined path",
    "markdown-links": "Rewritten ·",
    "rich-text": "Safe preview",
    contact: "Likely email",
    keywords: "% coverage",
    relevance: "Building design tokens",
  };

  for (const [tool, resultLabel] of Object.entries(resultLabels)) {
    await context.test(tool, async () => {
      const response = await render(`/packages/text?tool=${tool}`);
      assert.equal(response.status, 200);
      const html = await response.text();
      const completion = html.indexOf(`data-tool-kind="text" data-tool="${tool}"`);
      const input =
        [html.indexOf("<input", completion), html.indexOf("<textarea", completion), html.indexOf("<select", completion)]
          .filter((index) => index >= 0)
          .sort((left, right) => left - right)[0] ?? -1;
      const result = html.indexOf(resultLabel, input);
      const code = html.indexOf('class="code-block', result);
      const api = html.indexOf('class="api-documentation', code);
      const install = html.indexOf('class="package-strip', api);

      assert.ok(completion >= 0, `missing completion wrapper for ${tool}`);
      assert.ok(input > completion, `missing interactive input for ${tool}`);
      assert.ok(result > input, `missing visible result for ${tool}`);
      assert.ok(code > result, `missing shared CodeBlock for ${tool}`);
      assert.ok(api > code, `missing API documentation for ${tool}`);
      assert.ok(install > api, `missing package strip for ${tool}`);
    });
  }
});

test("renders every remaining package item with the shared completion contract in order", async (context) => {
  const packageItems = {
    runtime: {
      debounce: "Debounced value",
      backoff: "Ready",
      result: "Serialisable Result",
      "hash-cache": "SHA-256 cache key",
      random: "Readable alphabet",
    },
    web: {
      url: "Host label",
      pagination: "Parsed query",
      uuid: "Valid UUID",
    },
    visual: {
      mesh: "background-color",
      scatter: "placed ·",
      tokens: "CSS variables",
      theme: "Resolved theme",
    },
    music: { "music-id": "Call and return value" },
    react: { typography: "Live component preview" },
    web3: { ethereum: "Truncated", ipfs: "Gateway URL" },
  };

  for (const [packageSlug, items] of Object.entries(packageItems)) {
    for (const [tool, resultLabel] of Object.entries(items)) {
      await context.test(`${packageSlug}/${tool}`, async () => {
        const response = await render(`/packages/${packageSlug}?tool=${tool}`);
        assert.equal(response.status, 200);
        const html = await response.text();
        const completion = html.indexOf(`data-tool-kind="${packageSlug}" data-tool="${tool}"`);
        const input =
          [
            html.indexOf("<input", completion),
            html.indexOf("<textarea", completion),
            html.indexOf("<select", completion),
          ]
            .filter((index) => index >= 0)
            .sort((left, right) => left - right)[0] ?? -1;
        const result = html.indexOf(resultLabel, input);
        const code = html.indexOf('class="code-block', result);
        const api = html.indexOf('class="api-documentation', code);
        const install = html.indexOf('class="package-strip', api);

        assert.ok(completion >= 0, `missing completion wrapper for ${packageSlug}/${tool}`);
        assert.ok(input > completion, `missing interactive input for ${packageSlug}/${tool}`);
        assert.ok(result > input, `missing visible result for ${packageSlug}/${tool}`);
        assert.ok(code > result, `missing shared CodeBlock for ${packageSlug}/${tool}`);
        assert.ok(api > code, `missing API documentation for ${packageSlug}/${tool}`);
        assert.ok(install > api, `missing package strip for ${packageSlug}/${tool}`);
      });
    }
  }
});

for (const [slug, title, tool] of [
  ["data", "Data", "JSON extractor"],
  ["text", "Text", "HTML to text"],
  ["format", "Format", "Compact number"],
  ["runtime", "Runtime", "Debounce"],
  ["web", "Web", "URL normaliser"],
  ["visual", "Visual", "Design tokens"],
  ["music", "Music", "Music identifier"],
  ["react", "React", "Typography system"],
  ["web3", "Web3", "IPFS gateway"],
]) {
  test(`server-renders the ${slug} package`, async () => {
    const response = await render(`/packages/${slug}`);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, new RegExp(`<title>${title} — tools\\.carl\\.fyi</title>`, "i"));
    assertUsesSiteSocialImage(html);
    assert.match(html, /class="package-install-chip"/);
    assert.match(html, new RegExp(`npm install @carl\\.fyi/${slug}`));
    assert.match(html, new RegExp(`aria-label="Copy install command for @carl\\.fyi/${slug}"`));
    assert.match(html, new RegExp(tool));
    assert.match(html, /class="tool-accordion"/);
    assert.match(html, /aria-expanded="false"/);
    assert.doesNotMatch(html, /aria-expanded="true"/);
    assert.match(html, /role="region"/);
    if (slug === "text") {
      assert.match(html, /Safe files/);
      assert.match(html, /Git branch/);
      assert.match(html, /Markdown links/);
      assert.match(html, /Keyword coverage/);
      assert.match(html, /Related content/);
    }
    if (slug === "runtime") {
      assert.match(html, /Result/);
      assert.match(html, /Content hash/);
    }
    if (slug === "web") assert.doesNotMatch(html, /Music identifier/);
    if (slug === "visual") {
      assert.match(html, /Design tokens/);
      assert.match(html, /Theme resolver/);
      assert.doesNotMatch(html, /Typography system/);
    }
    if (slug === "web3") assert.doesNotMatch(html, /TypeScript Ethereum address usage/);
  });
}
