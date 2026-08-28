"use client";

import { useState } from "react";
import { parseMusicIdentifier, type MusicIdentifier, type MusicPlatform } from "../../../../packages/music/src/index";
import { useToolUsage } from "../../../tool-usage";
import { CopyButton } from "../../shared";

const json = JSON.stringify;

function buildPreviewSnippet(input: string, result: unknown) {
  return `parseMusicIdentifier(${json(input.trim())});\n// => MusicIdentifier | null\n\n${result ? json(result, null, 2) : "null"}`;
}

function buildSnippet(input: string, result: unknown) {
  return `import { parseMusicIdentifier } from "@carl.fyi/music";\n\nconst identifier = parseMusicIdentifier(${json(input.trim())});\n// => ${json(result)}`;
}

type ExampleMusicType = "artist" | "track" | "release";

const exampleMusicLinks: Record<MusicPlatform, Record<ExampleMusicType, string | null>> = {
  spotify: {
    artist: "https://open.spotify.com/artist/3TVXtAsR1Inumwj472S9r4",
    track: "https://open.spotify.com/track/11dFghVXANMlKmJXsNCbNl",
    release: "https://open.spotify.com/album/4aawyAB9vmqN3uQ7FjRGTy?si=example",
  },
  "apple-music": {
    artist: "https://music.apple.com/gb/artist/john-coltrane/120250",
    track: "https://music.apple.com/gb/album/blue-train/1440852250?i=1440852254",
    release: "https://music.apple.com/gb/album/blue-train/1440852250",
  },
  discogs: {
    artist: "https://www.discogs.com/artist/97545-John-Coltrane",
    track: null,
    release: "https://www.discogs.com/release/8128216-John-Coltrane-Blue-Train",
  },
  deezer: {
    artist: "https://www.deezer.com/artist/120",
    track: "https://www.deezer.com/track/3135556",
    release: "https://www.deezer.com/album/302127",
  },
  "last-fm": {
    artist: "https://www.last.fm/music/John+Coltrane",
    track: "https://www.last.fm/music/John+Coltrane/_/Blue+Train",
    release: "https://www.last.fm/music/John+Coltrane/Blue+Train",
  },
  musicbrainz: {
    artist: "https://musicbrainz.org/artist/b625448e-bf4a-41c3-a421-72ad46cdb831",
    track: "https://musicbrainz.org/recording/1f1fd94d-35f2-4ca4-8b29-01100caa2a19",
    release: "https://musicbrainz.org/release-group/12349ce8-2087-3d16-93da-70cd65621774",
  },
};

function MusicCodePreview({ input, result }: { input: string; result: MusicIdentifier | null }) {
  const entries = result ? Object.entries(result) : [];
  const source = buildPreviewSnippet(input, result);

  return (
    <figure className="music-code-preview" aria-label="TypeScript call and return value">
      <figcaption className="music-code-toolbar">
        <span className="music-code-filename">parser.ts</span>
        <span className={`music-code-state ${result ? "valid" : "invalid"}`}>{result ? "Parsed" : "No match"}</span>
        <span className="music-code-language">TypeScript</span>
        <CopyButton value={source} label="Copy code" />
      </figcaption>
      <pre aria-live="polite">
        <code>
          <span className="syntax-function">parseMusicIdentifier</span>
          <span>(</span>
          <span className="syntax-string">{JSON.stringify(input.trim())}</span>
          <span>);</span>
          {"\n"}
          <span className="syntax-comment">{"// => MusicIdentifier | null"}</span>
          {"\n\n"}
          {result ? (
            <>
              <span>{"{"}</span>
              {entries.map(([key, value], index) => (
                <span key={key}>
                  {"\n  "}
                  <span className="syntax-key">{JSON.stringify(key)}</span>
                  <span>: </span>
                  <span className="syntax-string">{JSON.stringify(value)}</span>
                  <span>{index < entries.length - 1 ? "," : ""}</span>
                </span>
              ))}
              {"\n"}
              <span>{"}"}</span>
            </>
          ) : (
            <span className="syntax-null">null</span>
          )}
        </code>
      </pre>
    </figure>
  );
}

export function MusicIdentifierTool() {
  const [platform, setPlatform] = useState<MusicPlatform>("spotify");
  const [entityType, setEntityType] = useState<ExampleMusicType>("release");
  const [input, setInput] = useState(exampleMusicLinks.spotify.release ?? "");
  const parsed = parseMusicIdentifier(input);
  useToolUsage(buildSnippet(input, parsed));
  function switchPlatform(nextPlatform: MusicPlatform) {
    const nextType = exampleMusicLinks[nextPlatform][entityType] ? entityType : "release";
    setPlatform(nextPlatform);
    setEntityType(nextType);
    setInput(exampleMusicLinks[nextPlatform][nextType] ?? "");
  }
  function switchEntityType(nextType: ExampleMusicType) {
    const nextInput = exampleMusicLinks[platform][nextType];
    if (!nextInput) return;
    setEntityType(nextType);
    setInput(nextInput);
  }
  function updateInput(nextInput: string) {
    setInput(nextInput);
    const nextIdentifier = parseMusicIdentifier(nextInput);
    if (!nextIdentifier) return;
    setPlatform(nextIdentifier.platform);
    if (nextIdentifier.type === "artist" || nextIdentifier.type === "track" || nextIdentifier.type === "release") {
      setEntityType(nextIdentifier.type);
    }
  }
  return (
    <div className="tool-form">
      <div className="split music-link-controls">
        <label className="field">
          <span>Link or URI</span>
          <textarea value={input} onChange={(event) => updateInput(event.target.value)} rows={3} />
        </label>
        <label className="field">
          <span>Example provider</span>
          <select value={platform} onChange={(event) => switchPlatform(event.target.value as MusicPlatform)}>
            <option value="spotify">Spotify</option>
            <option value="apple-music">Apple Music</option>
            <option value="discogs">Discogs</option>
            <option value="deezer">Deezer</option>
            <option value="last-fm">Last.fm</option>
            <option value="musicbrainz">MusicBrainz</option>
          </select>
        </label>
        <label className="field">
          <span>Entity type</span>
          <select value={entityType} onChange={(event) => switchEntityType(event.target.value as ExampleMusicType)}>
            <option value="artist">Artist</option>
            <option value="track" disabled={platform === "discogs"}>
              Track
            </option>
            <option value="release">Release</option>
          </select>
        </label>
      </div>
      <div className="field">
        <span>Call and return value</span>
        <MusicCodePreview input={input} result={parsed} />
      </div>
      <div className="action-row">
        {parsed ? (
          <a className="text-link" href={parsed.canonicalUrl} target="_blank" rel="noreferrer">
            Open canonical link ↗
          </a>
        ) : (
          <span className="fine-print">No valid identifier found</span>
        )}
      </div>
    </div>
  );
}
