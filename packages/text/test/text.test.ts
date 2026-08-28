import test from "node:test";
import assert from "node:assert/strict";
import {
  branchSlug,
  extractMentions,
  findMarkdownNoteLinks,
  htmlToText,
  isLikelyEmail,
  isMarkdownNotePath,
  isSafeRelativePath,
  joinPath,
  markdownToText,
  renameMarkdownNoteLinks,
  richTextToHtml,
  safeRelativePath,
  sanitizeFileName,
  slugify,
  ticketBranchName,
} from "../src/index.ts";

test("slugify normalises accents, bounds length, and supports a fallback", () => {
  assert.equal(slugify("  Déjà Vu — Again!  "), "deja-vu-again");
  assert.equal(slugify("Hello world again", { maxLength: 11 }), "hello-world");
  assert.equal(slugify("✨", { fallback: "item" }), "item");
  assert.equal(slugify("Hello world", { separator: "_" }), "hello_world");
});

test("HTML and Markdown cleaners preserve readable content", () => {
  assert.equal(
    htmlToText(
      "<head><title>Ignore</title></head><h1>Hello &amp; welcome</h1><script>bad()</script><p>One <b>thing</b>.</p>",
    ),
    "Hello & welcome\nOne thing.",
  );
  assert.equal(markdownToText("# Hello\n\n- **One** [link](https://example.com)\n- `two`"), "Hello\n\nOne link\ntwo");
});

test("file helpers sanitise names and reject unsafe relative paths", () => {
  assert.equal(sanitizeFileName(" report: Q3/Q4?.pdf "), "report-Q3-Q4-.pdf");
  assert.equal(sanitizeFileName("meeting notes.txt", { replacement: "_" }), "meeting_notes.txt");
  assert.equal(sanitizeFileName("meeting notes/"), "meeting-notes");
  assert.equal(sanitizeFileName("meeting notes\\"), "meeting-notes");
  assert.equal(sanitizeFileName("CON"), "_CON");
  assert.equal(isSafeRelativePath("notes/plan.md"), true);
  assert.equal(isSafeRelativePath("../secrets.txt"), false);
  assert.equal(isSafeRelativePath("notes/.hidden.md"), false);
  assert.equal(isSafeRelativePath("notes/"), false);
  assert.equal(safeRelativePath(" notes/plan.md "), "notes/plan.md");
  assert.equal(safeRelativePath("notes/"), null);
});

test("Git branch helpers produce bounded, safe refs", () => {
  assert.equal(branchSlug(" Déjà vu / shipped! "), "deja-vu-shipped");
  assert.equal(branchSlug("one two three", 7), "one-two");
  assert.equal(ticketBranchName("CF 123", "Add URL parser"), "agent/CF-123-add-url-parser");
});

test("paths join safely with optional protocol prefixes", () => {
  assert.equal(joinPath("projects", "tools.md"), "projects/tools.md");
  assert.equal(joinPath("https://example.com/projects/", "tools.md"), "https://example.com/projects/tools.md");
  assert.equal(joinPath("https://", "example.com"), "https://example.com");
  assert.equal(joinPath("/projects/", "/tools.md/"), "projects/tools.md");
  assert.equal(joinPath("https://example.com/projects///", "///tools.md///"), "https://example.com/projects/tools.md");
  assert.equal(joinPath("https://", "/example.com/"), "https://example.com");
  assert.throws(() => joinPath("https://example.com/projects", "../tools.md"), /Unsafe path/);
  assert.throws(() => joinPath("projects", "/../"), /Unsafe path/);
});

test("Markdown paths remain safe and extension-aware", () => {
  assert.equal(isMarkdownNotePath("projects/tools.MD"), true);
  assert.equal(isMarkdownNotePath("../tools.md"), false);
});

test("Markdown note links avoid code, images, and ordinary links", () => {
  const tick = String.fromCharCode(96);
  const markdown =
    "[notes/old] [site](https://example.com) ![image](/x.png) " + tick + "[inline]" + tick + "\n~~~\n[code]\n~~~";
  assert.deepEqual(
    findMarkdownNoteLinks(markdown).map((link) => link.text),
    ["notes/old"],
  );
  assert.deepEqual(renameMarkdownNoteLinks(markdown, "notes/old.md", "notes/new.md"), {
    value: markdown.replace("[notes/old]", "[notes/new]"),
    changed: true,
    replacements: 1,
  });
});

test("rich text rendering escapes content and permits only HTTP links", () => {
  const html = richTextToHtml([
    { type: "heading", level: 2, children: [{ text: "Hello <world>", bold: true }] },
    {
      type: "paragraph",
      children: [
        { text: "safe", link: "javascript:alert(1)" },
        { text: " link", link: "https://example.com" },
      ],
    },
  ]);
  assert.match(html, /<h2><strong>Hello &lt;world&gt;<\/strong><\/h2>/);
  assert.doesNotMatch(html, /javascript:/);
  assert.match(html, /href="https:\/\/example.com\/"/);
});

test("contact helpers validate email-shaped values and deduplicate mentions", () => {
  assert.equal(isLikelyEmail("carl@example.com"), true);
  assert.equal(isLikelyEmail("not-an-email"), false);
  assert.deepEqual(extractMentions("Hello @Carl and @ada, then @carl again"), ["carl", "ada"]);
});
