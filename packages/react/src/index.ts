import {
  createContext,
  createElement,
  useContext,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";

export * from "./image-scatter.ts";

export type TypographyStep = {
  /** CSS font size or numeric pixel size. */
  size: number | string;
  /** CSS font weight. */
  weight?: CSSProperties["fontWeight"];
  /** Whether the step uses italic styling. @defaultValue `false` */
  italic?: boolean;
  /** CSS colour value or supported utility classes. */
  color?: string;
};

export type TypographySteps = Readonly<Record<string, TypographyStep>>;

export type ResolvedTypographyStep = {
  className?: string;
  style: CSSProperties;
};

const utilityColourPattern = /(^|\s)(?:text|fill|stroke|decoration|placeholder|caret)-[^\s]+/;

/** Resolve a typography token into React-ready class and style values. */
export function resolveTypographyStep(step: TypographyStep): ResolvedTypographyStep {
  const style: CSSProperties = {
    fontSize: typeof step.size === "number" ? `${step.size}px` : step.size,
  };

  if (step.weight !== undefined) style.fontWeight = step.weight;
  if (step.italic !== undefined) style.fontStyle = step.italic ? "italic" : "normal";

  if (step.color && utilityColourPattern.test(step.color)) {
    return { className: step.color, style };
  }
  if (step.color) style.color = step.color;

  return { style };
}

const TypographyContext = createContext<TypographySteps>({});

export type TypographyProps = {
  steps: TypographySteps;
  children?: ReactNode;
};

/** Makes a typography scale available to the semantic text components below it. */
export function Typography({ steps, children }: TypographyProps) {
  return createElement(TypographyContext.Provider, { value: steps }, children);
}

export type TextProps<E extends ElementType = "span"> = {
  as?: E;
  step?: string;
} & Omit<ComponentPropsWithoutRef<E>, "as">;

export type TypographyTextComponent<DefaultElement extends ElementType> = <E extends ElementType = DefaultElement>(
  props: TextProps<E>,
) => ReactNode;

function joinClassNames(...values: Array<string | undefined>) {
  const className = values.filter(Boolean).join(" ");
  return className || undefined;
}

export function createTextComponent<DefaultElement extends ElementType>(
  defaultStep: string,
  defaultElement: DefaultElement,
): TypographyTextComponent<DefaultElement> {
  function TextComponent({ as, step = defaultStep, className, style, ...props }: TextProps<ElementType>) {
    const steps = useContext(TypographyContext);
    const resolved = steps[step] ? resolveTypographyStep(steps[step]) : { style: {} };
    return createElement(as ?? defaultElement, {
      ...props,
      className: joinClassNames(resolved.className, className as string | undefined),
      style: { ...resolved.style, ...(style as CSSProperties | undefined) },
    });
  }

  return TextComponent as TypographyTextComponent<DefaultElement>;
}

export const Text = createTextComponent("p", "span");
export const H1 = createTextComponent("h1", "h1");
export const H2 = createTextComponent("h2", "h2");
export const H3 = createTextComponent("h3", "h3");
export const P = createTextComponent("p", "p");
export const Small = createTextComponent("small", "small");

const componentForStep = { h1: "H1", h2: "H2", h3: "H3", p: "P", small: "Small" } as const;

/** Create components bound to one scale, useful for a design-system module. */
export function createTypography(steps: TypographySteps) {
  function BoundTypography({ children }: { children?: ReactNode }) {
    return createElement(Typography, { steps }, children);
  }

  return { Typography: BoundTypography, Text, H1, H2, H3, P, Small } as const;
}

/** Generate an editable TypeScript module from a typography scale.
 * @remarks Known semantic step names add matching component exports; every step remains available through the generated provider and generic `Text` component.
 * @param steps - Named typography steps embedded into the module.
 * @param packageName - Import source for `createTypography`.
 * @returns Complete TypeScript source that creates and exports the configured typography components.
 * @example
 * const source = generateTypographySource({
 *   h1: { size: 56, weight: 600, color: "#172033" },
 *   p: { size: 16, weight: 400 },
 * });
 */
export function generateTypographySource(steps: TypographySteps, packageName = "@carl.fyi/react") {
  const exports = Object.keys(steps)
    .map((step) => componentForStep[step as keyof typeof componentForStep])
    .filter((name): name is (typeof componentForStep)[keyof typeof componentForStep] => Boolean(name));
  const names = ["Typography", ...new Set(exports)].join(", ");

  return `import { createTypography } from ${JSON.stringify(packageName)};\n\nconst steps = ${JSON.stringify(steps, null, 2)} as const;\n\nexport const { ${names} } = createTypography(steps);\n`;
}
