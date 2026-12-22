# JustCinema private player: setup and operating notes

## What is already automatic
- The home page discovers movie and TV metadata from TMDB (titles, posters, descriptions, ratings, release dates, seasons and episode lists).
- The five existing external playback choices remain available for TMDB titles: VidAPI, VidFast, Vidora, AutoEmbed and 2Embed (2Embed is shown for movies only when an IMDb ID is available).

## Important distinction
TMDB is a metadata catalogue. It does not provide movie or episode video files, streaming URLs, or permission to rebroadcast content. A title appearing in JustCinema does not mean a private playback source exists for it.

## Existing private-player support
The current `watch.html?custom=<id>` route reads a published row from Supabase table `jc_custom_media` and supports these source types:
- `mp4`: direct HTTPS MP4 URL.
- `hls`: direct HTTPS HLS playlist URL (normally an `.m3u8`).
- `embed`: HTTPS embed URL from a provider that permits embedding.

The row currently uses these fields:
- `id`, `title`, `category`, `poster_url`, `description`, `sources`, `is_published`.
- `sources` is an array of objects such as `{"label":"My licensed stream","type":"hls","url":"https://provider.example/path/master.m3u8"}`.

Only add streams that you own or are explicitly licensed/authorized to make available. Do not store private signing keys or provider secrets in browser code or in public rows.

## Why there is no automatic private URL discovery
There is no safe, reliable universal API that can turn every TMDB title into a playable private stream. A legitimate provider must supply a catalogue/API, stable asset IDs and playback authorization. Once such a provider is chosen, JustCinema can integrate its documented API so the catalogue and playback URLs are populated automatically without manually pasting each stream.

## Before integrating a provider
Confirm that it offers:
1. A documented API for catalogue/asset lookup.
2. Playback URLs or tokens issued for the current viewer.
3. Permission for embedding in a third-party website.
4. Clear bandwidth/storage pricing and a free-tier limit, if any.
5. Content rights for the videos being hosted or distributed.

Do not deploy a provider integration until its API contract, credentials, rights and pricing are confirmed. Video files should live on a video/object-storage or streaming provider, not in Vercel serverless functions.

## Current limitations
- The private-source list is populated from the existing Supabase row; it is not automatically inferred from TMDB.
- The external providers control their own player UI, advertisements, subtitles and availability. JustCinema cannot reliably remove their ads or control their internal player.
- A custom/private stream can use JustCinema's native video controls for direct MP4/HLS playback. An external embed controls its own playback UI.
- No new paid service, account, subscription, or provider credential is configured by this change.
