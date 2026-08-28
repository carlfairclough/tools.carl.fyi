# Package architecture

The catalogue is organised into nine public packages. Package ownership follows the domain a consumer is working in, with a separate framework boundary for React.

| Package             | Owns                                                                                        | Does not own                                                   |
| ------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `@carl.fyi/data`    | Structured data transforms, encodings and tabular interchange                               | Human-language analysis or display formatting                  |
| `@carl.fyi/text`    | Plain text, Markdown, naming, file-oriented strings, keyword analysis and content relevance | Numeric/date presentation or provider-specific music semantics |
| `@carl.fyi/format`  | Presentation of numbers, money, sizes, durations and dates                                  | Parsing general web protocols or changing source data          |
| `@carl.fyi/runtime` | Async control flow, caching, typed failures, hashing and randomness                         | Domain-specific transformations                                |
| `@carl.fyi/web`     | Generic HTTP URLs, pagination and universal web identifiers                                 | Provider-specific music or chain identifiers                   |
| `@carl.fyi/visual`  | Generated visuals, layouts, design tokens and themes                                        | General text processing or framework components                |
| `@carl.fyi/music`   | Music-provider identifiers and canonical catalogue URLs                                     | Generic URL handling                                           |
| `@carl.fyi/react`   | React components and adapters, including Typography and interactive ImageScatter rendering  | Framework-neutral visual primitives and layout algorithms      |
| `@carl.fyi/web3`    | Chain identifiers, explorers and content-addressed web resources                            | Generic URLs or identifiers                                    |

## Boundary rules

- Prefer an existing domain package over creating a package for one feature.
- A provider-specific identifier belongs to its provider domain; only provider-neutral identifiers belong in Web.
- Framework-neutral design-system primitives such as tokens and theme resolution belong in Visual even when their output is CSS.
- Framework components and adapters belong in their framework package. Importing Visual must never require React.
- React may consume framework-neutral Visual types and results; for example, `ImageScatter` renders placements produced by Visual's `scatterImageLayout`.
- Move tests, TSDoc manifest ownership, examples and catalogue metadata with an export. There must be one owning package throughout the repository.
- Add a new package only when the domain is distinct, has multiple cohesive exports, and would otherwise create a misleading dependency or public API boundary.
