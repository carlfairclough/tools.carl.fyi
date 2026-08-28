import test from "node:test";
import assert from "node:assert/strict";
import { estimateModelCost, estimateTokens, routeModels } from "../src/index.ts";

test("AI estimates cost and routes models deterministically", () => {
  assert.equal(estimateTokens("12345678"), 2);
  assert.equal(estimateModelCost({ inputCostPerMillion: 2, outputCostPerMillion: 8 }, 1000, 500), 0.006);
  const models = [
    { id: "quality", inputCostPerMillion: 10, outputCostPerMillion: 30, quality: 3, capabilities: ["text"] },
    { id: "economy", inputCostPerMillion: 1, outputCostPerMillion: 2, quality: 1, capabilities: ["text"] },
  ];
  assert.equal(routeModels(models, { inputTokens: 1000, outputTokens: 500, requiredCapabilities: ["text"], prefer: "cost" })[0].id, "economy");
});
