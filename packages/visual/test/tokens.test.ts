import test from "node:test";
import assert from "node:assert/strict";
import { compileTokens, resolveTheme } from "../src/index.ts";

test("design tokens compile to CSS variables and DTCG JSON", () => {
  const result = compileTokens(
    {
      color: { blue: { 500: { value: "#3366ff", type: "color" } } },
      semantic: { action: { value: "{color.blue.500}", type: "color" } },
    },
    { prefix: "carl" },
  );
  assert.match(result.css, /--carl-color-blue-500: #3366ff/);
  assert.match(result.css, /--carl-semantic-action: var\(--carl-color-blue-500\)/);
  assert.deepEqual(result.dtcg.color, { blue: { 500: { $value: "#3366ff", $type: "color" } } });
});

test("theme resolution handles explicit and system preferences", () => {
  assert.equal(resolveTheme("system", true), "dark");
  assert.equal(resolveTheme("light", true), "light");
});
