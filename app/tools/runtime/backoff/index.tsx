"use client";

import { useEffect, useRef, useState } from "react";
import { formatDuration } from "../../../../packages/format/src/index";
import { backoffDelay, withBackoff } from "../../../../packages/runtime/src/index";
import { useToolUsage } from "../../../tool-usage";

function buildSnippet({
  base,
  factor,
  maxDelayMs,
  jitter,
  retries,
}: {
  base: number;
  factor: number;
  maxDelayMs: number;
  jitter: number;
  retries: number;
}) {
  return `import { backoffDelay, withBackoff } from "@carl.fyi/runtime";\n\nconst timing = { baseDelayMs: ${base}, factor: ${factor}, maxDelayMs: ${maxDelayMs}, jitter: ${jitter}, random: () => 0.5 };\nconst delays = Array.from({ length: ${retries} }, (_, attempt) => backoffDelay(attempt, timing)); // options optional\n\nconst controller = new AbortController();\nconst value = await withBackoff(async (attempt) => {\n  if (attempt < ${retries}) throw new Error("Simulated failure");\n  return "complete";\n}, { ...timing, retries: ${retries}, signal: controller.signal, shouldRetry: () => true, onRetry: console.info }); // options optional`;
}

export function BackoffTool() {
  const [base, setBase] = useState(250);
  const [retries, setRetries] = useState(5);
  const [factor, setFactor] = useState(2);
  const [maxDelayMs, setMaxDelayMs] = useState(30000);
  const [jitter, setJitter] = useState(0);
  const [demo, setDemo] = useState<{
    phase: "idle" | "running" | "complete" | "cancelled";
    activeRetry: number | null;
    completedRetries: number;
  }>({ phase: "idle", activeRetry: null, completedRetries: 0 });
  const demoController = useRef<AbortController | null>(null);
  const timing = { baseDelayMs: base, factor, maxDelayMs, jitter, random: () => 0.5 };
  const delays = Array.from({ length: retries }, (_, attempt) => backoffDelay(attempt, timing));
  useToolUsage(buildSnippet({ base, factor, maxDelayMs, jitter, retries }));

  useEffect(
    () => () => {
      demoController.current?.abort();
      demoController.current = null;
    },
    [],
  );

  async function runDemo() {
    if (demoController.current) {
      demoController.current.abort();
      return;
    }

    const controller = new AbortController();
    demoController.current = controller;
    setDemo({ phase: "running", activeRetry: null, completedRetries: 0 });

    const sleep = (milliseconds: number) =>
      new Promise<void>((resolve, reject) => {
        const timer = window.setTimeout(finish, milliseconds);
        function finish() {
          controller.signal.removeEventListener("abort", cancel);
          resolve();
        }
        function cancel() {
          window.clearTimeout(timer);
          reject(controller.signal.reason ?? new DOMException("Aborted", "AbortError"));
        }
        controller.signal.addEventListener("abort", cancel, { once: true });
      });

    try {
      await withBackoff(
        async (attempt) => {
          if (attempt < retries) throw new Error("Simulated failure");
        },
        {
          retries,
          baseDelayMs: base,
          factor,
          maxDelayMs,
          jitter,
          random: () => 0.5,
          signal: controller.signal,
          sleep,
          onRetry: (_error, attempt) =>
            setDemo({ phase: "running", activeRetry: attempt, completedRetries: attempt - 1 }),
        },
      );
      if (demoController.current === controller)
        setDemo({ phase: "complete", activeRetry: null, completedRetries: retries });
    } catch {
      if (demoController.current === controller)
        setDemo({ phase: "cancelled", activeRetry: null, completedRetries: 0 });
    } finally {
      if (demoController.current === controller) demoController.current = null;
    }
  }

  const demoStatus =
    demo.phase === "running"
      ? demo.activeRetry === null
        ? "Starting…"
        : `Waiting for retry ${demo.activeRetry}`
      : demo.phase === "complete"
        ? `Succeeded on attempt ${retries + 1}`
        : demo.phase === "cancelled"
          ? "Cancelled"
          : "Ready";

  return (
    <div className="tool-form">
      <div className="text-option-grid">
        <label className="field">
          <span>options.baseDelayMs · {base}ms</span>
          <input
            type="range"
            min="50"
            max="2000"
            step="50"
            value={base}
            disabled={demo.phase === "running"}
            onChange={(event) => setBase(Number(event.target.value))}
          />
        </label>
        <label className="field">
          <span>options.retries · {retries}</span>
          <input
            type="range"
            min="1"
            max="8"
            value={retries}
            disabled={demo.phase === "running"}
            onChange={(event) => setRetries(Number(event.target.value))}
          />
        </label>
        <label className="field">
          <span>options.factor</span>
          <input
            type="number"
            min="1"
            step="0.5"
            value={factor}
            disabled={demo.phase === "running"}
            onChange={(event) => setFactor(Number(event.target.value))}
          />
        </label>
        <label className="field">
          <span>options.maxDelayMs</span>
          <input
            type="number"
            min="1"
            step="100"
            value={maxDelayMs}
            disabled={demo.phase === "running"}
            onChange={(event) => setMaxDelayMs(Number(event.target.value))}
          />
        </label>
        <label className="field">
          <span>options.jitter · {jitter}</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={jitter}
            disabled={demo.phase === "running"}
            onChange={(event) => setJitter(Number(event.target.value))}
          />
        </label>
      </div>
      <ol className="retry-schedule">
        {delays.map((delay, index) => (
          <li
            key={index}
            className={demo.activeRetry === index + 1 ? "active" : demo.completedRetries > index ? "complete" : ""}
          >
            <span>Retry {index + 1}</span>
            <b>{formatDuration(delay, { includeMilliseconds: true })}</b>
          </li>
        ))}
      </ol>
      <div className="action-row">
        <span
          className={`status ${demo.phase === "complete" ? "valid" : demo.phase === "running" ? "pending" : ""}`}
          aria-live="polite"
        >
          {demoStatus}
        </span>
        <button type="button" onClick={runDemo}>
          {demo.phase === "running" ? "Abort demo" : "Run demo"}
        </button>
      </div>
      <p className="fine-print">
        Deterministic random source; injected sleep, retry predicate, callback, and abort signal are exercised by the
        demo.
      </p>
    </div>
  );
}
