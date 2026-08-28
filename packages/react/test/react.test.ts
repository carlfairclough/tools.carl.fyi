import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createTypography, generateTypographySource, ImageScatter, resolveTypographyStep } from "../src/index.ts";

test("resolves CSS colours and utility colour classes", () => {
  assert.deepEqual(resolveTypographyStep({ size: 48, weight: 700, italic: true, color: "#172033" }), {
    style: { fontSize: "48px", fontWeight: 700, fontStyle: "italic", color: "#172033" },
  });
  assert.deepEqual(resolveTypographyStep({ size: "clamp(2rem, 6vw, 5rem)", color: "text-slate-900" }), {
    className: "text-slate-900",
    style: { fontSize: "clamp(2rem, 6vw, 5rem)" },
  });
});

test("creates semantic components that can change their rendered element", () => {
  const { Typography, H1 } = createTypography({ h1: { size: 56, weight: 600, color: "rgb(15 23 42)" } });
  const html = renderToStaticMarkup(
    createElement(Typography, null, createElement(H1, { as: "h2", className: "tracking-tight" }, "A useful heading")),
  );

  assert.match(html, /^<h2/);
  assert.match(html, /class="tracking-tight"/);
  assert.match(html, /font-size:56px/);
  assert.match(html, /font-weight:600/);
  assert.match(html, /color:rgb\(15 23 42\)/);
});

test("generates an exportable design-system module", () => {
  const source = generateTypographySource({ h1: { size: 48 }, p: { size: 16 } });
  assert.match(source, /createTypography/);
  assert.match(source, /export const \{ Typography, H1, P \}/);
  assert.match(source, /"size": 48/);
});

test("renders Visual scatter placements with package-owned structural styles", () => {
  const html = renderToStaticMarkup(
    createElement(ImageScatter, {
      placements: [{ id: "cover", x: 100, y: 50, width: 200, height: 100, scale: 0.5 }],
      bounds: { width: 800, height: 400 },
      draggable: true,
      renderItem: ({ id }) => id,
    }),
  );

  assert.match(html, /class="scatter-preview"/);
  assert.match(html, /style="position:relative;overflow:hidden;aspect-ratio:800 \/ 400"/);
  assert.match(html, /class="scatter-item"/);
  assert.match(html, /role="button"/);
  assert.match(html, /left:12\.5%/);
  assert.match(html, /top:12\.5%/);
  assert.match(html, />cover<\/div>/);
});
