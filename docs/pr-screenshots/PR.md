# Restore the Dashboard label in the admin account menu

**Branch:** `pr/dashboard-label`  
**Base:** upstream `origin/master`  
**Commit:** `28c0523`  
**Patch:** `change.patch`  
**Screenshot:** `screenshot.png`

> **Screenshot note:** component preview, not a live capture. Replace with a live authenticated capture before submitting.

## Summary

The admin account-menu entry is labeled **Dashboard** again (with a dashboard icon), instead of the upstream “Manage Server” wording. This matches the user’s expectation and the sidebar/tab naming.

## Files

- `src/components/toolbar/AppUserMenu.tsx`

## Tests

- `tsc --noEmit` clean.
- Trivial text/icon change; no unit test.

## Note

If upstream prefers “Manage Server,” this may be a deliberate upstream wording choice. Confirm with the maintainers before submitting; the preview is aligned with the local user’s expectation.
