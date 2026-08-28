# Tool completion rules

These rules define “complete” for every interactive item in the tools catalogue, across every `@carl.fyi/*` package. They keep the playground, visible result, copyable code, API reference, source comments, and package declarations aligned. They apply to existing tools, newly added tools, and tools that demonstrate more than one related export.

## Required structure

Every tool item must include, in this order:

1. An interactive input area with representative defaults.
2. A visible result, status, or safe rendered preview.
3. A shared `CodeBlock` showing a complete TypeScript usage example.
4. A shared TSDoc-style API documentation block.
5. The package install and import strip supplied by the workbench.

Items must use the shared completion and documentation components. Do not create one-off result, code-preview, API-reference, or package-install markup. Every item identifier in the catalogue must appear in the documentation generator’s association manifest. The manifest stores only the relationship between a playground and its demonstrated public exports; signatures and documentation content must never be duplicated there.

The public signature is also the GUI contract. Provide a labelled control for every positional parameter and every nested option property exposed by each demonstrated function. Boolean options use checkboxes, finite unions use selects, and free-form strings or numbers use inputs. Conditional controls remain visible and explain when they apply. When an export cannot be exercised safely in the browser, provide a deterministic simulation or safe preview that preserves the public inputs and clearly labels the limitation.

## Interactive input contract

- Start with representative values that produce a useful result without requiring setup.
- Expose every argument shown in the primary code example, including optional and nested options.
- Keep input state, visible output, and generated code in sync.
- Preserve invalid and boundary values long enough to explain the failure; do not silently replace user input with a valid value.
- Do not ask for secrets, credentials, private keys, or destructive targets.
- Keep examples deterministic where the API permits it. For time, randomness, retries, network-like behaviour, and asynchronous work, expose or inject the controlling value, or clearly separate an explicit user-triggered run from the initial example.

## Result and preview contract

- Show a result, status, or rendered preview immediately after the controls.
- Represent errors and empty states as text and do not rely on colour alone.
- Prefer a safe structural preview for HTML, images, URLs, themes, and generated assets. Never execute untrusted markup or navigate automatically.
- Label derived metadata, units, assumptions, and simulation state.
- Keep expensive, asynchronous, or side-effecting work behind an explicit action and report pending, success, and failure states.
- Provide a copy or download action when the result is naturally reusable, and disable it when there is no valid result.

## Code preview contract

- Show the exact public import from the item’s `@carl.fyi/*` package and call the same export exercised by the playground.
- Derive arguments from the current controls, not hard-coded values that can drift from the UI.
- Include the current result as a comment or assigned value. For fallible calls, show the thrown or rejected error rather than fabricating a successful result.
- Add an inline `// optional` comment to every displayed optional argument and optional object property. Do not annotate required values.
- Produce valid, pasteable TypeScript with JSON-safe string and object literals.
- Include `await`, cleanup, cancellation, or disposal where the demonstrated API requires it.
- Keep examples deterministic and self-contained. Never include secrets, machine-specific paths, live credentials, or uncontrolled network calls.
- Use `Usage · TypeScript` as the label, a specific accessible name, and the shared copy action.
- Render TypeScript through the shared `TypeScriptCode` highlighter so keywords, strings, comments, functions, types, properties, numbers, and literals use the site-wide language palette.
- Prefer a concise primary workflow. Include a second call only when the item intentionally demonstrates related exports.

## TSDoc documentation contract

The public export in `packages/*/src` is the source of truth. Each public interface, type, constant, component, and function must have a `/** ... */` TSDoc comment appropriate to its complexity. Each playground reference must mirror that contract and contain:

- the exact public signature, including overloads or generic constraints relevant to the example;
- a one-sentence summary;
- `@remarks`-style behavioural detail, scope limits, runtime requirements, and relevant security caveats;
- every parameter and nested option, including type, optionality, and default value;
- the return value and its important invariants;
- every intentionally thrown or rejected error and the condition that causes it;
- side effects, lifecycle requirements, and cleanup behaviour where applicable;
- one minimal, executable `@example`-style snippet.

Avoid promises the implementation does not make. Distinguish validation from verification, parsing from standards-complete interpretation, formatting from conversion, deterministic output from secure randomness, path validation from filesystem containment, estimates from billed values, and safe generation from safe rendering.

The site build must compile the API reference and package READMEs from package source using `scripts/generate-tool-documentation.mjs`. Do not hand-author `dataToolDocumentation`, `textToolDocumentation`, package README API inventories, signatures, parameter lists, defaults, or reference prose. Build generation must fail when a configured export is missing its summary, `@remarks`, `@param`, `@returns`, or `@example` documentation. Generated application files are build artifacts and are not committed; generated package READMEs are committed so they ship with and appear beside each package.

## Package and catalogue contract

- The item’s package name and imports must match its public package exports, not repository-internal source paths.
- The install command must name exactly one owning `@carl.fyi/*` package.
- The import strip must include every export used by the primary code example and no unused exports.
- The catalogue title, description, category, package assignment, and import names must agree with the playground and API reference.
- Multi-export items must document each demonstrated export and make their relationship clear.
- Adding an item requires adding its identifier, playground, documentation entry, package metadata, and behaviour tests in the same change.

## Accessibility and responsive behaviour

- Associate every control with a visible label.
- Give result changes an appropriate textual representation; do not rely on colour, position, animation, or an image alone.
- Give each code preview and API reference a specific accessible label.
- Announce meaningful asynchronous status changes without repeatedly announcing ordinary keystrokes.
- Keep long input, output, signatures, examples, tables, canvases, and images contained without widening the page.
- Reuse native headings, definition lists, tables, `fieldset`, `legend`, `output`, `pre`, and `code` elements before adding ARIA.
- Preserve keyboard operation and a logical focus order for controls, copy actions, downloads, and preview interactions.

## Completion checklist

- [ ] The item appears in the correct package accordion and uses the shared completion structure.
- [ ] The input, result or preview, `CodeBlock`, TSDoc-style API block, and package strip appear in the required order.
- [ ] Changing every control updates the result and code preview, or an explicit run action clearly applies the pending values.
- [ ] Every documented parameter and nested option has a corresponding GUI control.
- [ ] The copied snippet type-checks against the current public package API.
- [ ] Reference signatures and defaults match the source TSDoc and implementation.
- [ ] Invalid, empty, boundary, asynchronous, and security-sensitive inputs remain understandable.
- [ ] Package tests cover the documented success, error, and boundary behaviour.
- [ ] The documentation manifest contains the item and every demonstrated export; `npm run docs:check` confirms the manifest and source TSDoc compile and that package READMEs have not drifted.
- [ ] `npm run lint`, `npm run build:packages`, and the relevant tests pass.
- [ ] Keyboard, screen-reader text, and mobile layout have been checked for long code, signatures, parameter names, and previews.
