export type MusicPlatform = "spotify" | "apple-music" | "discogs" | "deezer" | "last-fm" | "musicbrainz";

export type MusicEntityType =
  "release" | "artist" | "track" | "playlist" | "show" | "episode" | "video" | "label" | "unknown";

export interface MusicIdentifier {
  platform: MusicPlatform;
  type: MusicEntityType;
  id: string;
  canonicalUrl: string;
}

const SPOTIFY_ID = /^[A-Za-z0-9]{22}$/;
const MBID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const spotifyTypes = {
  album: "release",
  artist: "artist",
  track: "track",
  playlist: "playlist",
  show: "show",
  episode: "episode",
} as const satisfies Record<string, MusicEntityType>;

const deezerTypes = {
  album: "release",
  artist: "artist",
  track: "track",
  playlist: "playlist",
  podcast: "show",
  episode: "episode",
} as const satisfies Record<string, MusicEntityType>;

const musicBrainzTypes = {
  artist: "artist",
  recording: "track",
  release: "release",
  "release-group": "release",
  label: "label",
} as const satisfies Record<string, MusicEntityType>;

function asUrl(input: string): URL | null {
  try {
    const candidate = input.startsWith("//")
      ? `https:${input}`
      : /^[a-z][a-z\d+.-]*:/i.test(input)
        ? input
        : `https://${input}`;
    const url = new URL(candidate);
    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

function hostIs(hostname: string, domain: string): boolean {
  return hostname.toLowerCase() === domain || hostname.toLowerCase().endsWith(`.${domain}`);
}

function parseSpotify(raw: string, url: URL | null): MusicIdentifier | null {
  const uri = /^spotify:(album|artist|track|playlist|show|episode):([A-Za-z0-9]{22})$/.exec(raw);
  let kind = uri?.[1] as keyof typeof spotifyTypes | undefined;
  let id = uri?.[2];

  if (!id && url && hostIs(url.hostname, "open.spotify.com")) {
    const segments = url.pathname.split("/").filter(Boolean);
    const kindIndex = segments.findIndex((segment) => segment in spotifyTypes);
    kind = kindIndex >= 0 ? (segments[kindIndex] as keyof typeof spotifyTypes) : undefined;
    id = kindIndex >= 0 ? segments[kindIndex + 1] : undefined;
  }

  if (!kind || !id || !SPOTIFY_ID.test(id)) return null;
  return {
    platform: "spotify",
    type: spotifyTypes[kind],
    id,
    canonicalUrl: `https://open.spotify.com/${kind}/${id}`,
  };
}

function parseAppleMusic(url: URL): MusicIdentifier | null {
  const segments = url.pathname.split("/").filter(Boolean);
  const region = /^[a-z]{2}$/i.test(segments[0] ?? "") ? segments[0].toLowerCase() : null;
  const supportedKinds = ["album", "artist", "song", "playlist", "music-video"] as const;
  const kindIndex = segments.findIndex((segment) => supportedKinds.some((kind) => kind === segment));
  const kind = supportedKinds.find((candidate) => candidate === segments[kindIndex]);
  if (!kind) return null;

  const trailingSegments = segments.slice(kindIndex + 1);
  const pathId = [...trailingSegments]
    .reverse()
    .find((segment) => (kind === "playlist" ? /^[A-Za-z0-9.]+$/.test(segment) : /^\d+$/.test(segment)));
  if (!pathId) return null;

  const queryId = url.searchParams.get("i");
  const trackId = kind === "album" && queryId && /^\d+$/.test(queryId) ? queryId : null;
  const id = trackId ?? pathId;
  const type: MusicEntityType = trackId
    ? "track"
    : ({ album: "release", artist: "artist", song: "track", playlist: "playlist", "music-video": "video" } as const)[
        kind
      ];
  const regionPath = region ? `${region}/` : "";
  const canonicalUrl = trackId
    ? `https://music.apple.com/${regionPath}album/${pathId}?i=${trackId}`
    : `https://music.apple.com/${regionPath}${kind}/${id}`;

  return { platform: "apple-music", type, id, canonicalUrl };
}

function parseDiscogs(url: URL): MusicIdentifier | null {
  const match = /\/(release|master|artist|label)\/(\d+)/.exec(url.pathname);
  if (!match) return null;

  const kind = match[1];
  const id = `${kind}/${match[2]}`;
  const type: MusicEntityType = kind === "release" || kind === "master" ? "release" : (kind as "artist" | "label");
  return { platform: "discogs", type, id, canonicalUrl: `https://www.discogs.com/${id}` };
}

function parseDeezer(url: URL): MusicIdentifier | null {
  const segments = url.pathname.split("/").filter(Boolean);
  const kindIndex = segments.findIndex((segment) => segment in deezerTypes);
  if (kindIndex < 0) return null;

  const kind = segments[kindIndex] as keyof typeof deezerTypes;
  const id = segments[kindIndex + 1];
  if (!id || !/^\d+$/.test(id)) return null;
  return {
    platform: "deezer",
    type: deezerTypes[kind],
    id,
    canonicalUrl: `https://www.deezer.com/${kind}/${id}`,
  };
}

function parseLastFm(url: URL): MusicIdentifier | null {
  const encodedSegments = url.pathname.split("/").filter(Boolean);
  if (encodedSegments[0]?.toLowerCase() !== "music" || !encodedSegments[1]) return null;

  if (encodedSegments[1].toLowerCase() === "+mbid") {
    const candidate = encodedSegments[2] ? decodeURIComponent(encodedSegments[2]) : "";
    if (!MBID.test(candidate)) return null;
    const id = candidate.toLowerCase();
    return { platform: "last-fm", type: "unknown", id, canonicalUrl: `https://www.last.fm/music/+mbid/${id}` };
  }

  const segments = encodedSegments.map((segment) => decodeURIComponent(segment));
  const isTrack = segments[2] === "_" && Boolean(segments[3]);
  const type: MusicEntityType = isTrack ? "track" : segments[2] ? "release" : "artist";
  const relevantSegments = isTrack ? segments.slice(1, 4) : segments.slice(1, 3);
  return {
    platform: "last-fm",
    type,
    id: relevantSegments.join("/"),
    canonicalUrl: `https://www.last.fm/${encodedSegments.slice(0, isTrack ? 4 : 3).join("/")}`,
  };
}

function parseMusicBrainz(url: URL): MusicIdentifier | null {
  const segments = url.pathname.split("/").filter(Boolean);
  const kind = segments[0] as keyof typeof musicBrainzTypes | undefined;
  const candidate = segments[1];
  if (!kind || !(kind in musicBrainzTypes) || !candidate || !MBID.test(candidate)) return null;

  const id = candidate.toLowerCase();
  return {
    platform: "musicbrainz",
    type: musicBrainzTypes[kind],
    id,
    canonicalUrl: `https://musicbrainz.org/${kind}/${id}`,
  };
}

/** Parse a supported music-service URL or URI into a canonical identifier.
 * @remarks Spotify, Apple Music, Discogs, Deezer, Last.fm, and MusicBrainz links are recognised without network access. Tracking parameters are removed from canonical URLs.
 * @param input - Provider URL, schemeless URL, or Spotify URI to inspect.
 * @returns The platform, entity type, identifier, and canonical URL, or `null` when no supported identifier is found.
 * @example
 * const release = parseMusicIdentifier("spotify:album:4aawyAB9vmqN3uQ7FjRGTy");
 * console.log(release?.canonicalUrl);
 */
export function parseMusicIdentifier(input: string): MusicIdentifier | null {
  const raw = input.trim();
  if (!raw) return null;

  const url = asUrl(raw);
  if (raw.startsWith("spotify:") || (url && hostIs(url.hostname, "open.spotify.com"))) return parseSpotify(raw, url);
  if (url && hostIs(url.hostname, "music.apple.com")) return parseAppleMusic(url);
  if (url && hostIs(url.hostname, "discogs.com")) return parseDiscogs(url);
  if (url && hostIs(url.hostname, "deezer.com")) return parseDeezer(url);
  if (url && hostIs(url.hostname, "last.fm")) return parseLastFm(url);
  if (url && hostIs(url.hostname, "musicbrainz.org")) return parseMusicBrainz(url);
  return null;
}
