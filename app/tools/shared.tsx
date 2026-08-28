"use client";

import { useState, type ReactNode } from "react";
import {
  dataToolDocumentation,
  formatToolDocumentation,
  textToolDocumentation,
  type DataToolId,
  type FormatToolId,
  type TextToolId,
} from "../generated/tool-documentation";
import type { ToolDocumentation } from "../tool-documentation";
import { TypeScriptCode } from "../typescript-code";
import { capturePackageLinkCopied } from "../analytics";

export function documentationSnippet(kind: string, documentation: ToolDocumentation) {
  const imports = documentation.functions.map(({ name }) => name).join(", ");
  const examples = documentation.functions.map(({ example }) => example).join("\n\n");
  return `import { ${imports} } from "@carl.fyi/${kind}";\n\n${examples}`;
}

export function packageImportSnippet(importName: string, packageName: string) {
  return `import { ${importName} } from "${packageName}";`;
}

export function CopyButton({
  value,
  label = "Copy result",
  ariaLabel,
  onCopy,
}: {
  value: string;
  label?: string;
  ariaLabel?: string;
  onCopy?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    if (!value || !navigator.clipboard) return;
    await navigator.clipboard.writeText(value);
    onCopy?.();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }
  return (
    <button type="button" onClick={copy} disabled={!value} aria-label={ariaLabel}>
      {copied ? "Copied" : label}
    </button>
  );
}

export function PackageInstallChip({ packageName }: { packageName: string }) {
  const command = `npm install ${packageName}`;
  return (
    <div className="package-install-chip">
      <code>{command}</code>
      <CopyButton
        value={command}
        label="Copy"
        ariaLabel={`Copy install command for ${packageName}`}
        onCopy={() => capturePackageLinkCopied({ packageName, copyType: "install_command" })}
      />
    </div>
  );
}

function CodeBlock({
  code,
  label = "Usage · TypeScript",
  copyLabel = "Copy code",
  ariaLabel,
}: {
  code: string;
  label?: string;
  copyLabel?: string;
  ariaLabel?: string;
}) {
  return (
    <figure className="code-block debounce-code" aria-label={ariaLabel}>
      <figcaption>
        <span>{label}</span>
        <CopyButton value={code} label={copyLabel} />
      </figcaption>
      <pre>
        <code className="typescript-code">
          <TypeScriptCode code={code} />
        </code>
      </pre>
    </figure>
  );
}

function ApiDocumentation({ documentation }: { documentation: ToolDocumentation }) {
  return (
    <section
      className="api-documentation"
      aria-label={`API documentation for ${documentation.functions.map(({ name }) => name).join(" and ")}`}
    >
      <header className="api-documentation-heading">
        <div>
          <h2>API reference</h2>
          <strong>TSDoc</strong>
        </div>
        <code>{documentation.module}</code>
      </header>
      {documentation.functions.map((api) => (
        <article className="api-function" key={api.name}>
          <h3>
            <code>{api.signature}</code>
          </h3>
          <p className="api-summary">{api.summary}</p>
          <dl className="api-details">
            <div>
              <dt>
                <code>@remarks</code>
              </dt>
              <dd>{api.remarks}</dd>
            </div>
            {api.parameters.map((parameter) => (
              <div key={parameter.name}>
                <dt>
                  <code>@param {parameter.name}</code>
                </dt>
                <dd>
                  <code>
                    {parameter.type}
                    {parameter.optional ? " (optional)" : ""}
                  </code>
                  <span>{parameter.description}</span>
                  {parameter.defaultValue && (
                    <small>
                      Default: <code>{parameter.defaultValue}</code>
                    </small>
                  )}
                </dd>
              </div>
            ))}
            <div>
              <dt>
                <code>@returns</code>
              </dt>
              <dd>{api.returns}</dd>
            </div>
            {api.throws?.map((statement) => (
              <div key={statement}>
                <dt>
                  <code>@throws</code>
                </dt>
                <dd>{statement}</dd>
              </div>
            ))}
          </dl>
          <div className="api-example">
            <span>
              <code>@example</code>
            </span>
            <pre>
              <code className="typescript-code">
                <TypeScriptCode code={api.example} />
              </code>
            </pre>
          </div>
        </article>
      ))}
    </section>
  );
}

export function ToolCompletion({
  code,
  documentation,
  kind,
  id,
  children,
}: {
  code: string;
  documentation: ToolDocumentation;
  kind: string;
  id: string;
  children: ReactNode;
}) {
  return (
    <div className="tool-form tool-completion" data-tool-kind={kind} data-tool={id}>
      {children}
      <CodeBlock
        code={code}
        ariaLabel={`TypeScript usage for ${documentation.functions.map(({ name }) => name).join(" and ")}`}
      />
      <ApiDocumentation documentation={documentation} />
    </div>
  );
}

export function TextToolCompletion({ id, code, children }: { id: TextToolId; code: string; children: ReactNode }) {
  return (
    <ToolCompletion id={id} kind="text" code={code} documentation={textToolDocumentation[id]}>
      {children}
    </ToolCompletion>
  );
}

export function DataToolCompletion({ id, code, children }: { id: DataToolId; code: string; children: ReactNode }) {
  return (
    <ToolCompletion id={id} kind="data" code={code} documentation={dataToolDocumentation[id]}>
      {children}
    </ToolCompletion>
  );
}

export function FormatToolCompletion({ id, code, children }: { id: FormatToolId; code: string; children: ReactNode }) {
  return (
    <ToolCompletion id={id} kind="format" code={code} documentation={formatToolDocumentation[id]}>
      {children}
    </ToolCompletion>
  );
}
