import test from "node:test";
import assert from "node:assert/strict";
import { parseMusicIdentifier } from "../src/index.ts";

test("music identifiers infer their namespace and entity type", () => {
  const spotifyId = "4aawyAB9vmqN3uQ7FjRGTy";
  assert.deepEqual(parseMusicIdentifier(`spotify:album:${spotifyId}`), {
    platform: "spotify",
    type: "release",
    id: spotifyId,
    canonicalUrl: `https://open.spotify.com/album/${spotifyId}`,
  });
  assert.equal(parseMusicIdentifier(`https://open.spotify.com/track/${spotifyId}?si=x`)?.type, "track");
  assert.deepEqual(parseMusicIdentifier("https://music.apple.com/gb/album/name/123456?i=7890"), {
    platform: "apple-music",
    type: "track",
    id: "7890",
    canonicalUrl: "https://music.apple.com/gb/album/123456?i=7890",
  });
  assert.deepEqual(parseMusicIdentifier("https://discogs.com/release/12345-Artist-Album"), {
    platform: "discogs",
    type: "release",
    id: "release/12345",
    canonicalUrl: "https://www.discogs.com/release/12345",
  });
  assert.equal(parseMusicIdentifier("https://www.deezer.com/en/artist/27")?.type, "artist");
  assert.equal(parseMusicIdentifier("https://www.last.fm/music/Cher/_/Believe")?.type, "track");
  assert.deepEqual(
    parseMusicIdentifier("https://musicbrainz.org/recording/1F1FD94D-35F2-4CA4-8B29-01100CAA2A19?foo=bar"),
    {
      platform: "musicbrainz",
      type: "track",
      id: "1f1fd94d-35f2-4ca4-8b29-01100caa2a19",
      canonicalUrl: "https://musicbrainz.org/recording/1f1fd94d-35f2-4ca4-8b29-01100caa2a19",
    },
  );
  assert.equal(
    parseMusicIdentifier("https://musicbrainz.org/release-group/12349ce8-2087-3d16-93da-70cd65621774")?.type,
    "release",
  );
  assert.equal(parseMusicIdentifier("https://musicbrainz.org/recording/not-an-mbid"), null);
  assert.equal(parseMusicIdentifier("https://example.com/album/not-spotify"), null);
  assert.equal(parseMusicIdentifier(spotifyId), null);
});

test("music identifiers accept scheme-less provider URLs safely", () => {
  const spotifyId = "4aawyAB9vmqN3uQ7FjRGTy";
  assert.equal(parseMusicIdentifier(`open.spotify.com/album/${spotifyId}`)?.platform, "spotify");
  assert.equal(parseMusicIdentifier("music.apple.com/gb/artist/name/123456")?.type, "artist");
  assert.equal(parseMusicIdentifier("www.discogs.com/release/12345-Artist-Album")?.platform, "discogs");
  assert.equal(parseMusicIdentifier("//www.deezer.com/track/3135556")?.type, "track");
  assert.equal(parseMusicIdentifier("www.last.fm/music/Cher/_/Believe")?.platform, "last-fm");
  assert.equal(
    parseMusicIdentifier("musicbrainz.org/artist/b625448e-bf4a-41c3-a421-72ad46cdb831")?.platform,
    "musicbrainz",
  );
  assert.equal(parseMusicIdentifier(`open.spotify.com.evil.example/album/${spotifyId}`), null);
  assert.equal(parseMusicIdentifier("musicbrainz.org.evil.example/artist/b625448e-bf4a-41c3-a421-72ad46cdb831"), null);
});
