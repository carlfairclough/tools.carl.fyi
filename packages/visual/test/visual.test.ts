import test from "node:test";
import assert from "node:assert/strict";
import { createTerminalIcon, rectanglesOverlap, scatterImageLayout, seededMeshGradient } from "../src/index.ts";

test("mesh gradients are deterministic and return inspectable stops", () => {
  const first = seededMeshGradient("carl.fyi", { stops: 5 });
  const second = seededMeshGradient("carl.fyi", { stops: 5 });
  assert.deepEqual(first, second);
  assert.equal(first.stops.length, 5);
  assert.match(first.backgroundImage, /^radial-gradient/);
  assert.notDeepEqual(first, seededMeshGradient("another seed", { stops: 5 }));
});

test("scatter layout is deterministic, bounded, and collision-aware", () => {
  const items = ["one", "two", "three", "four"].map((id) => ({ id, aspectRatio: 1 }));
  const options = { seed: "layout", overlapRatio: 0, gap: 4, minSizeRatio: 0.12, maxSizeRatio: 0.18 };
  const first = scatterImageLayout(items, { width: 800, height: 600 }, options);
  const second = scatterImageLayout(items, { width: 800, height: 600 }, options);
  assert.deepEqual(first, second);
  assert.equal(first.unplaced.length, 0);

  for (const placement of first.placements) {
    assert.ok(placement.x >= 0 && placement.y >= 0);
    assert.ok(placement.x + placement.width <= 800);
    assert.ok(placement.y + placement.height <= 600);
  }
  for (let left = 0; left < first.placements.length; left += 1) {
    for (let right = left + 1; right < first.placements.length; right += 1) {
      assert.equal(rectanglesOverlap(first.placements[left], first.placements[right], 4), false);
    }
  }
});

test("scatter layout respects exclusion rectangles", () => {
  const avoid = { x: 200, y: 100, width: 400, height: 400 };
  const result = scatterImageLayout([{ id: "one", aspectRatio: 1 }], { width: 1000, height: 600 }, {
    seed: "avoid", avoid: [avoid], minSizeRatio: 0.15, maxSizeRatio: 0.15,
  });
  assert.equal(result.placements.length, 1);
  assert.equal(rectanglesOverlap(result.placements[0], avoid, 8), false);
});

test("dependency-free raster generation emits a valid deterministic PNG", () => {
  const first = createTerminalIcon({ size: 32, accent: "#ff3366" });
  const second = createTerminalIcon({ size: 32, accent: "#ff3366" });
  assert.deepEqual(first.png, second.png);
  assert.deepEqual([...first.png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(first.rgba.length, 32 * 32 * 4);
});
