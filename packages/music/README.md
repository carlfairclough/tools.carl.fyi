<!-- Generated from package.json and src TSDoc by scripts/generate-tool-documentation.mjs. Do not edit by hand. -->

# @carl.fyi/music

Turn music URLs, URIs and IDs from major platforms into one consistent, provider-aware format.

[Interactive documentation](https://tools.carl.fyi/packages/music)

## Install

```sh
npm install @carl.fyi/music
```

## Quick start

```ts
import { parseMusicIdentifier } from "@carl.fyi/music";

const release = parseMusicIdentifier("spotify:album:4aawyAB9vmqN3uQ7FjRGTy");
console.log(release?.canonicalUrl);
```

## Entry points

| Import                              | Purpose                |
| ----------------------------------- | ---------------------- |
| `@carl.fyi/music`                   | All public exports     |
| `@carl.fyi/music/music-identifiers` | Focused subpath import |

All entry points are ESM, side-effect-free, and include TypeScript declarations.

## Public API

This is the complete export inventory. The detailed reference below mirrors the APIs demonstrated on the documentation website; its signatures, descriptions, defaults, errors, and examples are compiled from the package source.

| Export                 | Kind      | Import from                         | Description                                                             |
| ---------------------- | --------- | ----------------------------------- | ----------------------------------------------------------------------- |
| `MusicEntityType`      | type      | `@carl.fyi/music/music-identifiers` | Public type exported by this package.                                   |
| `MusicIdentifier`      | interface | `@carl.fyi/music/music-identifiers` | Public interface exported by this package.                              |
| `MusicPlatform`        | type      | `@carl.fyi/music/music-identifiers` | Public type exported by this package.                                   |
| `parseMusicIdentifier` | function  | `@carl.fyi/music/music-identifiers` | Parse a supported music-service URL or URI into a canonical identifier. |

# API reference

## `@carl.fyi/music/music-identifiers`

### `parseMusicIdentifier`

```ts
parseMusicIdentifier(input: string): MusicIdentifier | null
```

Parse a supported music-service URL or URI into a canonical identifier.

Spotify, Apple Music, Discogs, Deezer, Last.fm, and MusicBrainz links are recognised without network access. Tracking parameters are removed from canonical URLs.

| Parameter | Type     | Description                                              |
| --------- | -------- | -------------------------------------------------------- |
| `input`   | `string` | Provider URL, schemeless URL, or Spotify URI to inspect. |

**Returns:** The platform, entity type, identifier, and canonical URL, or `null` when no supported identifier is found.

**Example**

```ts
import { parseMusicIdentifier } from "@carl.fyi/music";

const release = parseMusicIdentifier("spotify:album:4aawyAB9vmqN3uQ7FjRGTy");
console.log(release?.canonicalUrl);
```

## License

[MIT](./LICENSE)
