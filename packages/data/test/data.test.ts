import test from "node:test";
import assert from "node:assert/strict";
import {
  applySavedOrder,
  base64ByteLength,
  csvCell,
  extractJsonFromText,
  inspectBase64,
  moveItem,
  parseJsonFromText,
  toCsv,
} from "../src/index.ts";

test("CSV encoding escapes delimiters, quotes, and newlines", () => {
  assert.equal(csvCell('hello, "world"'), '"hello, ""world"""');
  assert.equal(toCsv([{ name: "Carl", note: "one\ntwo" }]), 'name,note\nCarl,"one\ntwo"');
  assert.equal(toCsv([{ name: "Ada", note: "one\r\ntwo" }], { newline: "\r\n" }), 'name,note\r\nAda,"one\r\ntwo"');
});

test("array helpers move immutably and reconcile persisted order", () => {
  const source = ["a", "b", "c"];
  assert.deepEqual(moveItem(source, 0, 2), ["b", "c", "a"]);
  assert.deepEqual(source, ["a", "b", "c"]);
  assert.deepEqual(applySavedOrder(source, ["c", "missing", "c", "a"], (item) => item), ["c", "a", "b"]);
});

test("JSON extraction respects nesting and braces inside strings", () => {
  const source = 'Preamble ```json\n{"message":"a } brace", "items":[1,{"ok":true}]}\n```';
  assert.equal(extractJsonFromText(source), '{"message":"a } brace", "items":[1,{"ok":true}]}');
  assert.deepEqual(parseJsonFromText(source), { message: "a } brace", items: [1, { ok: true }] });
  assert.deepEqual(parseJsonFromText('[{"note":"one\ntwo"}]'), [{ note: "one\ntwo" }]);
  assert.deepEqual(parseJsonFromText('[{"note":"one\r\ntwo"}]'), [{ note: "one\r\ntwo" }]);
  assert.deepEqual(parseJsonFromText("Result: [1, 2, 3]"), [1, 2, 3]);
  assert.equal(parseJsonFromText("nothing useful"), null);
});

test("Base64 inspection supports plain and data URL inputs", () => {
  assert.equal(base64ByteLength("SGVsbG8="), 5);
  assert.deepEqual(inspectBase64("data:text/plain;base64,SGVsbG8="), {
    data: "SGVsbG8=", mediaType: "text/plain", urlSafe: false, byteLength: 5,
  });
  assert.throws(() => base64ByteLength("a"), /length/);
});
