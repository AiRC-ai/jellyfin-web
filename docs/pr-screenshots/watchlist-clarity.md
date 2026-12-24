# Watchlist clarity (preview-only)

**Branch:** none — this remains part of the local `preview/ux-improvements` preview.  
**Screenshot:** `screenshot.png`  
**Status:** do **not** submit as an upstream PR in this form.

## Summary

The Watchlist page now explains that it is separate from **Next Up** and **Continue Watching**:

> Save movies and shows to watch later. Use the bookmark button on a details page to add or remove them. This is separate from Next Up and Continue Watching.

This addresses the concern that the Watchlist might duplicate the existing Next Up behavior. It does not: Next Up/Continue Watching tracks in-progress playback; Watchlist is a saved-for-later list.

## Why no upstream PR

The current implementation is browser-local (`localStorage`) and shared across profiles on the same browser. The production design is in `../../design-watchlist.md`: a per-user server table and API, with `IsWatchlisted` in user data and a native-client contract.

Once that server API exists, the Watchlist page, bookmark button, and nav entries should be rebased onto it; the help text can stay.
