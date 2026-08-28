import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeReleaseText,
  pickBestReleaseMatch,
  scoreReleaseCandidate,
  stringSimilarity,
} from "../src/index.ts";

test("release matching normalises edition noise and exposes score components", () => {
  assert.equal(normalizeReleaseText("Déjà Vu (Deluxe Edition)"), "deja vu");
  assert.equal(stringSimilarity("Blue Train", "Blue Train Remastered"), 1);
  const score = scoreReleaseCandidate(
    { title: "Blue Train", artist: "John Coltrane", year: 1957 },
    { id: "right", title: "Blue Train (Remastered)", artist: "John Coltrane", year: 1958 },
  );
  assert.ok(score.confidence > 0.9);
  assert.equal(score.title, 1);
});

test("best-match selection rejects noise and verifies the strongest candidate", () => {
  const result = pickBestReleaseMatch(
    { title: "Blue Train", artist: "John Coltrane", year: 1957 },
    [
      { id: "wrong", title: "Kind of Blue", artist: "Miles Davis", year: 1959 },
      { id: "right", title: "Blue Train", artist: "John Coltrane", year: 1957 },
    ],
  );
  assert.equal(result.candidate?.id, "right");
  assert.equal(result.status, "verified");
  assert.equal(result.score.confidence, 1);
});
