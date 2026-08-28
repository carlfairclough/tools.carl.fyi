export interface ModelPrice {
  inputCostPerMillion: number | null;
  outputCostPerMillion: number | null;
  location?: "local" | "hosted";
}

export function estimateTokens(text: string, charactersPerToken = 4): number {
  if (!(charactersPerToken > 0)) throw new RangeError("charactersPerToken must be greater than zero");
  return Math.max(1, Math.ceil(text.length / charactersPerToken));
}

export function estimateModelCost(price: ModelPrice, inputTokens: number, outputTokens: number): number | null {
  if (inputTokens < 0 || outputTokens < 0 || !Number.isFinite(inputTokens + outputTokens)) throw new RangeError("token counts must be non-negative and finite");
  if (price.location === "local" && price.inputCostPerMillion === null && price.outputCostPerMillion === null) return 0;
  if (price.inputCostPerMillion === null || price.outputCostPerMillion === null) return null;
  return (inputTokens * price.inputCostPerMillion + outputTokens * price.outputCostPerMillion) / 1_000_000;
}

export interface RoutableModel extends ModelPrice {
  id: string;
  enabled?: boolean;
  quality?: number;
  contextWindow?: number | null;
  capabilities?: readonly string[];
}

export function routeModels<T extends RoutableModel>(
  models: readonly T[],
  options: { inputTokens: number; outputTokens: number; requiredCapabilities?: readonly string[]; maxCostUsd?: number | null; prefer?: "cost" | "quality" | "local" } ,
): T[] {
  const totalTokens = options.inputTokens + options.outputTokens;
  const required = options.requiredCapabilities ?? [];
  return models
    .filter((model) => model.enabled !== false)
    .filter((model) => model.contextWindow == null || model.contextWindow >= totalTokens)
    .filter((model) => required.every((capability) => model.capabilities?.includes(capability)))
    .filter((model) => {
      const cost = estimateModelCost(model, options.inputTokens, options.outputTokens);
      return options.maxCostUsd == null || cost !== null && cost <= options.maxCostUsd;
    })
    .map((model, index) => ({ model, index, cost: estimateModelCost(model, options.inputTokens, options.outputTokens) }))
    .sort((left, right) => {
      if (options.prefer === "quality") return (right.model.quality ?? 0) - (left.model.quality ?? 0) || left.index - right.index;
      if (options.prefer === "local") return Number(right.model.location === "local") - Number(left.model.location === "local") || left.index - right.index;
      return (left.cost ?? Number.POSITIVE_INFINITY) - (right.cost ?? Number.POSITIVE_INFINITY) || left.index - right.index;
    })
    .map(({ model }) => model);
}
