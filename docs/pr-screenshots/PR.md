# Keep the library navigation row on the dashboard

**Branch:** `pr/dashboard-top-row`  
**Base:** `origin/master`  
**Commit:** `709914b`  
**Screenshot:** `screenshot.png`

## Summary

The dashboard uses the shared `AppToolbar` but previously suppressed the `ServerButton`/`UserViewNav` row that every other app screen shows. On desktop the dashboard now renders the same server button and library navigation row (Favorites, Collections, Movies, TV Shows, overflow), keeping the top bar consistent.

Mobile/tablet behavior is unchanged: the drawer remains the navigation surface, so `UserViewNav` is only rendered at `md` and above.

## Files

- `src/apps/dashboard/AppLayout.tsx`

## Tests

- `tsc --noEmit` clean
- Targeted ESLint clean
- Production webpack build passed (2 existing size warnings)
- Manual: open `/dashboard` at desktop width and confirm the top row matches `/home`; resize below `md` and confirm the drawer remains the only library navigation.

## Notes

- `ServerButton` is now always available on the dashboard, not only in the metadata manager.
- The dashboard tabs (`AppTabs`) remain after the server/library row.
- This is a fork/upstream review candidate. Replace the component preview with a live capture before submitting.
