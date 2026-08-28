"use client";

import { useState } from "react";
import { rankRelatedContent } from "../../../../packages/text/src/index";
import { useToolUsage } from "../../../tool-usage";

const json = JSON.stringify;

function buildSnippet(
  current: object,
  candidates: object[],
  options: object,
  ranked: ReadonlyArray<{ item: { id: string }; score: number }>,
) {
  const scores = ranked.map(({ item, score }) => ({ id: item.id, score }));
  return `import { rankRelatedContent } from "@carl.fyi/text";\n\nconst current = ${json(current)};\nconst candidates = ${json(candidates, null, 2)};\nconst ranked = rankRelatedContent(current, candidates, ${json(options)}); // options optional\n// => ${json(scores)}`;
}

export function RelevanceTool() {
  const [title, setTitle] = useState("Design system tooling");
  const [description, setDescription] = useState("Reusable colour and spacing foundations");
  const [tags, setTags] = useState("design, tokens");
  const [kind, setKind] = useState("writing");
  const [limit, setLimit] = useState(3);
  const [tagWeight, setTagWeight] = useState(6);
  const [termWeight, setTermWeight] = useState(2);
  const [differentKindBoost, setDifferentKindBoost] = useState(1);
  const candidates = [
    {
      id: "tokens",
      title: "Building design tokens",
      description: "A practical system for shared colour and spacing",
      tags: ["design", "tokens"],
      kind: "work",
    },
    {
      id: "portfolio",
      title: "Portfolio interaction design",
      description: "Motion and visual design decisions",
      tags: ["design", "motion"],
      kind: "writing",
    },
    {
      id: "music",
      title: "Resolving music identifiers",
      description: "Canonical links across music catalogues",
      tags: ["music", "data"],
      kind: "work",
    },
  ];
  const current = {
    id: "current",
    title,
    description,
    tags: tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
    kind,
  };
  const options = { limit, tagWeight, termWeight, differentKindBoost };
  const ranked = rankRelatedContent(current, candidates, options);
  useToolUsage(buildSnippet(current, candidates, options, ranked));
  return (
    <div className="tool-form">
      <div className="text-option-grid">
        <label className="field">
          <span>current.title</span>
          <input value={title} onChange={(event) => setTitle(event.target.value)} />
        </label>
        <label className="field">
          <span>current.description</span>
          <input value={description} onChange={(event) => setDescription(event.target.value)} />
        </label>
        <label className="field">
          <span>current.tags · comma separated</span>
          <input value={tags} onChange={(event) => setTags(event.target.value)} />
        </label>
        <label className="field">
          <span>current.kind</span>
          <input value={kind} onChange={(event) => setKind(event.target.value)} />
        </label>
        <label className="field">
          <span>options.limit</span>
          <input type="number" min="0" value={limit} onChange={(event) => setLimit(Number(event.target.value))} />
        </label>
        <label className="field">
          <span>options.tagWeight</span>
          <input type="number" value={tagWeight} onChange={(event) => setTagWeight(Number(event.target.value))} />
        </label>
        <label className="field">
          <span>options.termWeight</span>
          <input type="number" value={termWeight} onChange={(event) => setTermWeight(Number(event.target.value))} />
        </label>
        <label className="field">
          <span>options.differentKindBoost</span>
          <input
            type="number"
            value={differentKindBoost}
            onChange={(event) => setDifferentKindBoost(Number(event.target.value))}
          />
        </label>
      </div>
      <ol className="rank-list">
        {ranked.map((item, index) => (
          <li key={item.item.id}>
            <span>{index + 1}</span>
            <div>
              <b>{item.item.title}</b>
              <small>{item.matchedTags.join(", ") || item.matchedTerms.join(", ") || "diversity match"}</small>
            </div>
            <output>{item.score}</output>
          </li>
        ))}
      </ol>
    </div>
  );
}
