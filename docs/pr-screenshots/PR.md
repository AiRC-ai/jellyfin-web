# Keep Suggestions rows when one optional section fails

**Branch:** `pr/suggestions-resilience`  
**Base:** upstream `origin/master`  
**Commit:** `0aed2fa`  
**Patch:** `change.patch`  
**Screenshot:** `screenshot.png`

> **Screenshot note:** representative Suggestions/Start Watching view, not a live capture of the failure state. The PR’s visible effect is that the existing rows remain when one optional section fails. Replace with a before/after live capture if possible.

## Summary

`getSectionsWithItems` now catches errors per section instead of rejecting the whole Suggestions query. One optional or experimental row (for example a Rediscover query that fails on an older server) can no longer blank the entire Suggestions tab.

## Files

- `src/apps/modern/features/libraries/hooks/api/useSections.ts`

## Tests

- `tsc --noEmit` clean
- Targeted ESLint clean
- Recommended before submit: unit-test a failing section alongside a succeeding one.

## Note

This is intentionally separate from the preview-only Rediscover/Start Watching rows. It is a safe resilience fix for any suggestions section.
