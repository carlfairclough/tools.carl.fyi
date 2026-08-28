<!-- Generated from package.json and src TSDoc by scripts/generate-tool-documentation.mjs. Do not edit by hand. -->

# @carl.fyi/react

Build typed typography systems and interactive image scatters from small, reusable React primitives.

[Interactive documentation](https://tools.carl.fyi/packages/react)

## Install

```sh
npm install @carl.fyi/react
```

## Quick start

```ts
import { generateTypographySource } from "@carl.fyi/react";

const source = generateTypographySource({
  h1: { size: 56, weight: 600, color: "#172033" },
  p: { size: 16, weight: 400 },
});
```

## Entry points

| Import                          | Purpose                |
| ------------------------------- | ---------------------- |
| `@carl.fyi/react`               | All public exports     |
| `@carl.fyi/react/image-scatter` | Focused subpath import |

All entry points are ESM, side-effect-free, and include TypeScript declarations.

## Requirements

- `@carl.fyi/visual` `0.1.0`
- `react` `>=18` (peer dependency)

## Public API

This is the complete export inventory. The detailed reference below mirrors the APIs demonstrated on the documentation website; its signatures, descriptions, defaults, errors, and examples are compiled from the package source.

| Export                       | Kind      | Import from                     | Description                                                                                   |
| ---------------------------- | --------- | ------------------------------- | --------------------------------------------------------------------------------------------- |
| `createTextComponent`        | function  | `@carl.fyi/react`               | Public function exported by this package.                                                     |
| `createTypography`           | function  | `@carl.fyi/react`               | Create components bound to one scale, useful for a design-system module.                      |
| `generateTypographySource`   | function  | `@carl.fyi/react`               | Generate an editable TypeScript module from a typography scale.                               |
| `H1`                         | value     | `@carl.fyi/react`               | Public value exported by this package.                                                        |
| `H2`                         | value     | `@carl.fyi/react`               | Public value exported by this package.                                                        |
| `H3`                         | value     | `@carl.fyi/react`               | Public value exported by this package.                                                        |
| `P`                          | value     | `@carl.fyi/react`               | Public value exported by this package.                                                        |
| `ResolvedTypographyStep`     | type      | `@carl.fyi/react`               | Public type exported by this package.                                                         |
| `resolveTypographyStep`      | function  | `@carl.fyi/react`               | Resolve a typography token into React-ready class and style values.                           |
| `Small`                      | value     | `@carl.fyi/react`               | Public value exported by this package.                                                        |
| `Text`                       | value     | `@carl.fyi/react`               | Public value exported by this package.                                                        |
| `TextProps`                  | type      | `@carl.fyi/react`               | Public type exported by this package.                                                         |
| `Typography`                 | function  | `@carl.fyi/react`               | Makes a typography scale available to the semantic text components below it.                  |
| `TypographyProps`            | type      | `@carl.fyi/react`               | Public type exported by this package.                                                         |
| `TypographyStep`             | type      | `@carl.fyi/react`               | Public type exported by this package.                                                         |
| `TypographySteps`            | type      | `@carl.fyi/react`               | Public type exported by this package.                                                         |
| `TypographyTextComponent`    | type      | `@carl.fyi/react`               | Public type exported by this package.                                                         |
| `clearSavedScatterPositions` | function  | `@carl.fyi/react/image-scatter` | Remove all persisted drag overrides for an `ImageScatter` instance.                           |
| `ImageScatter`               | function  | `@carl.fyi/react/image-scatter` | Render placements from `scatterImageLayout` with optional pointer and keyboard repositioning. |
| `ImageScatterProps`          | interface | `@carl.fyi/react/image-scatter` | Props for an interactive rendering of a Visual scatter layout.                                |
| `SavedScatterPosition`       | interface | `@carl.fyi/react/image-scatter` | A user-defined position for one scatter item, measured in layout units.                       |
| `SavedScatterPositions`      | type      | `@carl.fyi/react/image-scatter` | User-defined scatter positions keyed by placement identifier.                                 |

# API reference

## `@carl.fyi/react`

### `generateTypographySource`

```ts
generateTypographySource(steps: TypographySteps, packageName?: string): string
```

Generate an editable TypeScript module from a typography scale.

Known semantic step names add matching component exports; every step remains available through the generated provider and generic `Text` component.

| Parameter                | Type              | Description                                                         |
| ------------------------ | ----------------- | ------------------------------------------------------------------- |
| `steps`                  | `TypographySteps` | Named typography steps embedded into the module.                    |
| `packageName (optional)` | `string`          | Import source for `createTypography`. Default: `"@carl.fyi/react"`. |

**Returns:** Complete TypeScript source that creates and exports the configured typography components.

**Example**

```ts
import { generateTypographySource } from "@carl.fyi/react";

const source = generateTypographySource({
  h1: { size: 56, weight: 600, color: "#172033" },
  p: { size: 16, weight: 400 },
});
```

## License

[MIT](./LICENSE)
