import test from "node:test";
import assert from "node:assert/strict";
import { analyzeKeywordCoverage, extractKeywords, rankRelatedContent, tokenizeForCoverage } from "../src/index.ts";

test("keyword tokenisation preserves technical terms", () => {
  assert.deepEqual(
    tokenizeForCoverage("C++, C#, Node.js and CI/CD").map((token) => token.key),
    ["c++", "c#", "node.js", "and", "ci/cd"],
  );
});

test("keyword extraction promotes recurring phrases", () => {
  const keywords = extractKeywords(
    "Build machine learning systems. Ship machine learning products with Python and Kubernetes.",
  );
  assert.equal(keywords[0].key, "machine learning");
  assert.ok(keywords.some((keyword) => keyword.key === "python"));
});

test("keyword coverage returns covered, missing, and a deterministic percentage", () => {
  const result = analyzeKeywordCoverage(
    "We need Python, Kubernetes, and distributed systems. Python services run on Kubernetes.",
    "Built Python services and distributed systems.",
  );
  assert.ok(result.covered.some((keyword) => keyword.key === "python"));
  assert.ok(result.missing.some((keyword) => keyword.key === "kubernetes"));
  assert.ok(result.coveragePercent > 0 && result.coveragePercent < 100);
  assert.match(result.summary, /keyword coverage/);
});

test("relevance ranking exposes scores and matched evidence", () => {
  const [best] = rankRelatedContent(
    { id: "current", title: "Design system tooling", tags: ["design", "tokens"], kind: "writing" },
    [
      { id: "other", title: "Cooking notes", tags: ["food"], kind: "writing" },
      { id: "tokens", title: "Building design tokens", tags: ["design", "tokens"], kind: "work" },
    ],
  );
  assert.equal(best.item.id, "tokens");
  assert.deepEqual(best.matchedTags, ["design", "tokens"]);
  assert.ok(best.score > 10);
});
