# Rediscover / Start Watching rows (preview-only)

**Branch:** none — preview-only in `preview/ux-improvements`.  
**Screenshot:** `screenshot.png`  
**Status:** do **not** submit as an upstream PR in this form.

## Summary

The TV Suggestions view gets two client-side rows:

- **Start Watching:** newly added unwatched series, excluding series that already have resume items.
- **Rediscover:** series with resume items whose last playback is older than 30 days.

On this server, GoDSyNc has 18 in-progress episodes but **none older than 30 days**, so Rediscover is correctly hidden. Start Watching should populate with the unwatched series in the TV library.

## Why no upstream PR

These are client-side approximations, not server aggregates. The production design in `../../design-rediscover.md` proposes server endpoints with caching, invalidation, and a proper “stopped watching” definition. Do not submit these client queries as a core feature without that server work.

## Test link

[TV Suggestions with the real library id](https://jellyfin.airc.ai/web/#/tv?topParentId=767BFFE4-F11C-93EF-34B8-05451A696A4E&tab=1)
