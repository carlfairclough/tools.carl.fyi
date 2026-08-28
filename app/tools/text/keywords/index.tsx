"use client";

import { useState } from "react";
import { analyzeKeywordCoverage } from "../../../../packages/text/src/index";
import { useToolUsage } from "../../../tool-usage";

const json = JSON.stringify;

function buildSnippet(reference: string, comparison: string, options: object, coveragePercent: number) {
  return `import { analyzeKeywordCoverage, extractKeywords } from "@carl.fyi/text";\n\nconst reference = ${json(reference)};\nconst comparison = ${json(comparison)};\nconst options = ${json(options)};\nconst keywords = extractKeywords(reference, options); // options optional\nconst analysis = analyzeKeywordCoverage(reference, comparison, options); // options optional\n// => ${coveragePercent}%`;
}

export function KeywordTool() {
  const [referenceText, setReferenceText] = useState(
    "A component library should include accessible navigation, reusable form controls, design tokens and responsive layout primitives. Accessible components and design tokens are essential.",
  );
  const [comparisonText, setComparisonText] = useState(
    "This library provides accessible navigation, reusable form controls and responsive components.",
  );
  const [maxKeywords, setMaxKeywords] = useState(25);
  const [phraseWeight, setPhraseWeight] = useState(2);
  const [extraStopwords, setExtraStopwords] = useState("");
  const options = {
    maxKeywords,
    phraseWeight,
    extraStopwords: extraStopwords
      .split(",")
      .map((word) => word.trim())
      .filter(Boolean),
  };
  const result = analyzeKeywordCoverage(referenceText, comparisonText, options);
  useToolUsage(buildSnippet(referenceText, comparisonText, options, result.coveragePercent));
  return (
    <div className="tool-form">
      <div className="match-columns">
        <label className="field">
          <span>referenceText</span>
          <textarea value={referenceText} onChange={(event) => setReferenceText(event.target.value)} rows={8} />
        </label>
        <label className="field">
          <span>comparisonText</span>
          <textarea value={comparisonText} onChange={(event) => setComparisonText(event.target.value)} rows={8} />
        </label>
      </div>
      <div className="text-option-grid">
        <label className="field">
          <span>options.maxKeywords</span>
          <input
            type="number"
            min="1"
            value={maxKeywords}
            onChange={(event) => setMaxKeywords(Number(event.target.value))}
          />
        </label>
        <label className="field">
          <span>options.phraseWeight</span>
          <input
            type="number"
            min="1"
            step="0.5"
            value={phraseWeight}
            onChange={(event) => setPhraseWeight(Number(event.target.value))}
          />
        </label>
        <label className="field">
          <span>options.extraStopwords · comma separated</span>
          <input value={extraStopwords} onChange={(event) => setExtraStopwords(event.target.value)} />
        </label>
      </div>
      <div className="score-row">
        <div className="score">
          <strong>{result.coveragePercent}</strong>
          <span>% coverage</span>
        </div>
        <div className="keyword-list">
          <span>Missing</span>
          {result.missing.slice(0, 6).map((keyword) => (
            <b key={keyword.key}>{keyword.display}</b>
          ))}
          {result.missing.length === 0 && <b>Nothing</b>}
        </div>
      </div>
    </div>
  );
}
