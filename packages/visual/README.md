<!-- Generated from package.json and src TSDoc by scripts/generate-tool-documentation.mjs. Do not edit by hand. -->

# @carl.fyi/visual

Generate repeatable visuals and design foundations, from mesh gradients and image layouts to tokens and themes.

[Interactive documentation](https://tools.carl.fyi/packages/visual)

## Install

```sh
npm install @carl.fyi/visual
```

## Quick start

```ts
import { seededMeshGradient } from "@carl.fyi/visual";

const mesh = seededMeshGradient("carl.fyi", { stops: 7 });
element.style.backgroundImage = mesh.backgroundImage;
```

## Entry points

| Import                            | Purpose                |
| --------------------------------- | ---------------------- |
| `@carl.fyi/visual`                | All public exports     |
| `@carl.fyi/visual/mesh-gradient`  | Focused subpath import |
| `@carl.fyi/visual/scatter-layout` | Focused subpath import |
| `@carl.fyi/visual/theme`          | Focused subpath import |
| `@carl.fyi/visual/tokens`         | Focused subpath import |

All entry points are ESM, side-effect-free, and include TypeScript declarations.

## Public API

This is the complete export inventory. The detailed reference below mirrors the APIs demonstrated on the documentation website; its signatures, descriptions, defaults, errors, and examples are compiled from the package source.

| Export                 | Kind      | Import from                       | Description                                                            |
| ---------------------- | --------- | --------------------------------- | ---------------------------------------------------------------------- |
| `MeshGradient`         | interface | `@carl.fyi/visual/mesh-gradient`  | Public interface exported by this package.                             |
| `MeshGradientOptions`  | interface | `@carl.fyi/visual/mesh-gradient`  | Public interface exported by this package.                             |
| `MeshGradientStop`     | interface | `@carl.fyi/visual/mesh-gradient`  | Public interface exported by this package.                             |
| `seededMeshGradient`   | function  | `@carl.fyi/visual/mesh-gradient`  | Generate a deterministic layered radial gradient from any string seed. |
| `Rect`                 | interface | `@carl.fyi/visual/scatter-layout` | Public interface exported by this package.                             |
| `rectanglesOverlap`    | function  | `@carl.fyi/visual/scatter-layout` | Public function exported by this package.                              |
| `scatterImageLayout`   | function  | `@carl.fyi/visual/scatter-layout` | Deterministically place image-like rectangles inside bounds.           |
| `ScatterItem`          | interface | `@carl.fyi/visual/scatter-layout` | Public interface exported by this package.                             |
| `ScatterLayoutOptions` | interface | `@carl.fyi/visual/scatter-layout` | Public interface exported by this package.                             |
| `ScatterLayoutResult`  | interface | `@carl.fyi/visual/scatter-layout` | Public interface exported by this package.                             |
| `ScatterPlacement`     | interface | `@carl.fyi/visual/scatter-layout` | Public interface exported by this package.                             |
| `Size`                 | interface | `@carl.fyi/visual/scatter-layout` | Public interface exported by this package.                             |
| `isThemePreference`    | function  | `@carl.fyi/visual/theme`          | Public function exported by this package.                              |
| `parseThemePreference` | function  | `@carl.fyi/visual/theme`          | Public function exported by this package.                              |
| `ResolvedTheme`        | type      | `@carl.fyi/visual/theme`          | Public type exported by this package.                                  |
| `resolveTheme`         | function  | `@carl.fyi/visual/theme`          | Resolve a stored theme preference into a concrete light or dark theme. |
| `ThemePreference`      | type      | `@carl.fyi/visual/theme`          | Public type exported by this package.                                  |
| `compileTokens`        | function  | `@carl.fyi/visual/tokens`         | Compile a nested token tree into flat, CSS, and DTCG representations.  |
| `DesignToken`          | interface | `@carl.fyi/visual/tokens`         | Public interface exported by this package.                             |
| `flattenTokens`        | function  | `@carl.fyi/visual/tokens`         | Public function exported by this package.                              |
| `FlatToken`            | interface | `@carl.fyi/visual/tokens`         | Public interface exported by this package.                             |
| `TokenPrimitive`       | type      | `@carl.fyi/visual/tokens`         | Public type exported by this package.                                  |
| `tokensToCss`          | function  | `@carl.fyi/visual/tokens`         | Public function exported by this package.                              |
| `tokensToDtcg`         | function  | `@carl.fyi/visual/tokens`         | Public function exported by this package.                              |
| `TokenTree`            | type      | `@carl.fyi/visual/tokens`         | Public type exported by this package.                                  |

# API reference

## `@carl.fyi/visual/mesh-gradient`

### `seededMeshGradient`

```ts
seededMeshGradient(seed: string, options?: MeshGradientOptions): MeshGradient
```

Generate a deterministic layered radial gradient from any string seed.

Numeric options are rounded or clamped into safe display ranges, so the same seed and options always produce the same CSS.

| Parameter                       | Type                  | Description                                                                 |
| ------------------------------- | --------------------- | --------------------------------------------------------------------------- |
| `seed`                          | `string`              | Stable string used to seed colours and positions.                           |
| `options (optional)`            | `MeshGradientOptions` | Layer count, colour, lightness, and spread controls.                        |
| `options.stops (optional)`      | `number`              | Number of radial layers, clamped from two to sixteen. Default: `7`.         |
| `options.saturation (optional)` | `number`              | HSL saturation percentage, clamped from zero to 100. Default: `88`.         |
| `options.lightness (optional)`  | `number`              | Base HSL lightness percentage, clamped from ten to 95. Default: `72`.       |
| `options.spread (optional)`     | `number`              | Approximate radial spread percentage, clamped from 20 to 90. Default: `55`. |

**Returns:** A fallback colour, layered CSS image, and structured stops.

**Example**

```ts
import { seededMeshGradient } from "@carl.fyi/visual";

const mesh = seededMeshGradient("carl.fyi", { stops: 7 });
element.style.backgroundImage = mesh.backgroundImage;
```

## `@carl.fyi/visual/scatter-layout`

### `scatterImageLayout`

```ts
scatterImageLayout(items: readonly ScatterItem[], bounds: Size, options?: ScatterLayoutOptions): ScatterLayoutResult
```

Deterministically place image-like rectangles inside bounds.

Larger generated items are placed first. Items that cannot fit without violating collision and exclusion rules are reported separately.

| Parameter                               | Type                     | Description                                                                 |
| --------------------------------------- | ------------------------ | --------------------------------------------------------------------------- |
| `items`                                 | `readonly ScatterItem[]` | Stable identifiers and optional aspect ratios to place.                     |
| `items[].id`                            | `string`                 | Stable identifier returned with the placement.                              |
| `items[].aspectRatio (optional)`        | `number`                 | Optional width-to-height ratio; an automatic ratio is used when omitted.    |
| `bounds`                                | `Size`                   | Positive width and height of the available canvas.                          |
| `bounds.width`                          | `number`                 | Available width in layout units.                                            |
| `bounds.height`                         | `number`                 | Available height in layout units.                                           |
| `options (optional)`                    | `ScatterLayoutOptions`   | Seed, sizing, collision, exclusion, and attempt controls.                   |
| `options.seed (optional)`               | `string \| number`       | Deterministic seed; item identifiers are used when omitted.                 |
| `options.gap (optional)`                | `number`                 | Minimum clearance between collision rectangles. Default: `8`.               |
| `options.maxAttemptsPerItem (optional)` | `number`                 | Random positions tried before an item is left unplaced. Default: `1500`.    |
| `options.avoid (optional)`              | `Rect[]`                 | Rectangles that placements must avoid. Default: `[]`.                       |
| `options.avoid[].x`                     | `number`                 | Horizontal coordinate from the left edge.                                   |
| `options.avoid[].y`                     | `number`                 | Vertical coordinate from the top edge.                                      |
| `options.avoid[].width`                 | `number`                 | Available width in layout units.                                            |
| `options.avoid[].height`                | `number`                 | Available height in layout units.                                           |
| `options.minSizeRatio (optional)`       | `number`                 | Minimum item width relative to the shortest bound. Default: `0.18`.         |
| `options.maxSizeRatio (optional)`       | `number`                 | Maximum item width relative to the shortest bound. Default: `0.36`.         |
| `options.overlapRatio (optional)`       | `number`                 | Fraction inset from each placement during collision tests. Default: `0.18`. |

**Returns:** Successful placements plus identifiers that could not be placed.

**Throws**

- A `RangeError` when either bound is not positive.

**Example**

```ts
import { scatterImageLayout } from "@carl.fyi/visual";

const result = scatterImageLayout(
  [
    { id: "one", aspectRatio: 1 },
    { id: "two", aspectRatio: 1.5 },
  ],
  { width: 800, height: 460 },
  { seed: "portfolio", gap: 8 },
);
```

## `@carl.fyi/visual/tokens`

### `compileTokens`

```ts
compileTokens(tree: TokenTree, options?: { prefix?: string; selector?: string; }): { flat: FlatToken[]; css: string; dtcg: Record<string, unknown>; }
```

Compile a nested token tree into flat, CSS, and DTCG representations.

String aliases such as `{color.blue.500}` become CSS variable references while remaining intact in DTCG output.

| Parameter                     | Type                                                                                                                                                                                                    | Description                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `tree`                        | `TokenTree`                                                                                                                                                                                             | Nested design-token groups and leaf values.                     |
| `options (optional)`          | ``{     /** CSS custom-property namespace. @defaultValue `"tokens"` */     prefix?: string;     /** Selector containing generated declarations. @defaultValue `":root"` */     selector?: string;   }`` | CSS custom-property prefix and containing selector.             |
| `options.prefix (optional)`   | `string`                                                                                                                                                                                                | CSS custom-property namespace. Default: `"tokens"`.             |
| `options.selector (optional)` | `string`                                                                                                                                                                                                | Selector containing generated declarations. Default: `":root"`. |

**Returns:** Flat tokens, a CSS declaration block, and DTCG-compatible JSON.

**Example**

```ts
import { compileTokens } from "@carl.fyi/visual";

const output = compileTokens(
  { color: { brand: { value: "#3366ff", type: "color" } } },
  { prefix: "carl", selector: ":root" },
);
```

## `@carl.fyi/visual/theme`

### `resolveTheme`

```ts
resolveTheme(preference: ThemePreference, systemPrefersDark: boolean): ResolvedTheme
```

Resolve a stored theme preference into a concrete light or dark theme.

Explicit preferences ignore the system value; `system` selects dark only when `systemPrefersDark` is true.

| Parameter           | Type              | Description                                           |
| ------------------- | ----------------- | ----------------------------------------------------- |
| `preference`        | `ThemePreference` | Stored `light`, `dark`, or `system` preference.       |
| `systemPrefersDark` | `boolean`         | Current result of the system dark-colour media query. |

**Returns:** The concrete `light` or `dark` theme.

**Example**

```ts
import { resolveTheme } from "@carl.fyi/visual";

const theme = resolveTheme("system", true); // "dark"
```

## License

[MIT](./LICENSE)
