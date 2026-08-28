import assert from "node:assert/strict";
import test from "node:test";

async function render(pathname = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(new Request(`http://localhost${pathname}`, { headers: { accept: "text/html" } }), {
    ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) },
  }, { waitUntil() {}, passThroughOnException() {} });
}

test("server-renders the tools catalogue", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /<title>Tools — carl\.fyi<\/title>/i);
  assert.match(html, /Useful things/);
  assert.match(html, /Image scatter/);
  assert.match(html, /class="scatter-header-background"[^>]*aria-hidden="true"/);
  assert.doesNotMatch(html, /<a[^>]*class="scatter-header/);
  assert.doesNotMatch(html, /<h2[^>]*>Four packages\.<\/h2>/);
  assert.doesNotMatch(html, /Each package has its own tools/);
  assert.match(html, /href="\/packages\/visual"/);
  assert.match(html, /href="\/packages\/typography"/);
  assert.match(html, /class="package-list"/);
  assert.match(html, /class="package-row"/);
  assert.match(html, /aria-label="Web tools"/);
  assert.match(html, /<li>Music identifier<\/li>/);
  assert.match(html, /<li>URL normaliser<\/li>/);
  assert.doesNotMatch(html, /SkeletonPreview|react-loading-skeleton/i);
});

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

for (const [slug, title, tool] of [
  ["data", "Data", "JSON extractor"],
  ["text", "Text", "HTML to text"],
  ["format", "Format", "Compact number"],
  ["runtime", "Runtime", "Debounce"],
  ["web", "Web", "Music identifier"],
  ["visual", "Visual", "Image scatter"],
  ["music", "Music", "Album matcher"],
  ["keywords", "Keywords", "Keyword matcher"],
  ["tokens", "Tokens", "Design tokens"],
  ["ai", "AI", "AI cost"],
  ["web3", "Web3", "IPFS gateway"],
  ["typography", "Typography", "Typography system"],
]) {
  test(`server-renders the ${slug} package`, async () => {
    const response = await render(`/packages/${slug}`);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, new RegExp(`<title>${title} — tools\\.carl\\.fyi</title>`, "i"));
    assert.match(html, new RegExp(tool));
    assert.match(html, /class="tool-accordion"/);
    assert.match(html, /aria-expanded="false"/);
    assert.doesNotMatch(html, /aria-expanded="true"/);
    assert.match(html, /role="region"/);
    if (slug === "text") {
      assert.match(html, /Safe files/);
      assert.match(html, /Git branch/);
      assert.match(html, /Markdown links/);
    }
    if (slug === "runtime") {
      assert.match(html, /Result/);
      assert.match(html, /Content hash/);
    }
    if (slug === "web") assert.doesNotMatch(html, /class="music-code-preview"/);
    if (slug === "visual") assert.match(html, /PNG icon/);
    if (slug === "web3") assert.doesNotMatch(html, /TypeScript Ethereum address usage/);
  });
}
