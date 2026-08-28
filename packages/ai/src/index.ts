export interface ModelPrice {
  /** Input price in US dollars per million tokens, or `null` when unknown. */
  inputCostPerMillion: number | null;
  /** Output price in US dollars per million tokens, or `null` when unknown. */
  outputCostPerMillion: number | null;
  /** Whether inference runs locally or on a hosted service. */
  location?: "local" | "hosted";
}

/** Estimate a text token count from its character length.
 * @remarks This fast heuristic always returns at least one token and does not replace a model-specific tokenizer.
 * @param text - Text whose token count should be estimated.
 * @param charactersPerToken - Positive average character count per token.
 * @returns The estimated whole-token count, rounded upward.
 * @throws A `RangeError` when `charactersPerToken` is not positive.
 * @example
 * const tokens = estimateTokens("Summarise this brief.", 4);
 */
export function estimateTokens(text: string, charactersPerToken = 4): number {
  if (!(charactersPerToken > 0)) throw new RangeError("charactersPerToken must be greater than zero");
  return Math.max(1, Math.ceil(text.length / charactersPerToken));
}

/** Estimate the US-dollar cost of one model invocation.
 * @remarks Unknown hosted rates return `null`; a fully unpriced local model returns zero.
 * @param price - Per-million input and output rates plus optional hosting location.
 * @param inputTokens - Non-negative input token count.
 * @param outputTokens - Non-negative output token count.
 * @returns Estimated dollars, zero for a fully local model, or `null` for unknown pricing.
 * @throws A `RangeError` for negative or non-finite token counts.
 * @example
 * const cost = estimateModelCost(
 *   { inputCostPerMillion: 3, outputCostPerMillion: 15 },
 *   250,
 *   800,
 * );
 */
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
