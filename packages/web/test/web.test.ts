import test from "node:test";
import assert from "node:assert/strict";
import {
  companyFromUrl,
  isUuid,
  normalizeHttpUrl,
  normalizeUuid,
  parsePagination,
  uniqueValidIdentifiers,
} from "../src/index.ts";

test("URLs normalise safely and expose a useful host label", () => {
  assert.equal(normalizeHttpUrl("example.com/jobs#role", { stripHash: true }), "https://example.com/jobs");
  assert.equal(companyFromUrl("https://jobs.acme-studio.co.uk/openings"), "Acme Studio");
  assert.throws(() => normalizeHttpUrl("javascript:alert(1)"), /Invalid URL|HTTP/);
});

test("HTTP query helpers parse bounded pagination", () => {
  assert.deepEqual(parsePagination("3", "25"), { page: 3, limit: 25, offset: 50 });
  assert.deepEqual(parsePagination("bad", "500"), { page: 1, limit: 20, offset: 0 });
});

test("UUID helpers validate versions and deduplicate identifiers", () => {
  const id = "550E8400-E29B-41D4-A716-446655440000";
  assert.equal(isUuid(id, { version: 4, requireRfcVariant: true }), true);
  assert.equal(normalizeUuid(id), id.toLowerCase());
  assert.deepEqual(uniqueValidIdentifiers([id, id, "bad"]), [id]);
});
