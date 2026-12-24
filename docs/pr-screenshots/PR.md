# Local/remote bandwidth in the dashboard session summary

**Branch:** `pr/dashboard-network-summary`  
**Base:** `af96661` (shared plumbing stacked on #8994)  
**Commits:** `1e40b63`, `15e6150`  
**Patch:** `change.patch`  
**Screenshot:** `screenshot.png`

> **Screenshot note:** component preview, not a live capture. Replace with a live authenticated capture before submitting.

## Summary

The dashboard Devices summary now separates **local vs remote** streams and bandwidth:

- one stream count (`2 playing`) instead of the redundant “playing” + “watching” chips;
- direct/transcoding counts;
- `1 local · 3.50 Mbps` and `1 remote · 8.00 Mbps` chips;
- a 30-minute reported-bitrate sparkline.

The local/remote classification uses the session remote endpoint (LAN/private vs public), with proxy/loopback treated as local. Unknown endpoints get their own chip.

## Files

- `src/apps/dashboard/features/sessions/components/SessionsSummaryStrip.tsx`
- `src/apps/dashboard/features/sessions/components/BandwidthSparkline.tsx`
- `src/apps/dashboard/components/widgets/DevicesWidget.tsx`
- `src/utils/sessionsSummary.ts` + test
- `src/utils/sessionStreamDetails.ts` — `getConnectionKind`, `formatBitrate`
- `src/strings/en-us.json`

## Tests

- `src/utils/sessionsSummary.test.ts` (2, includes local/remote endpoints)
- `tsc --noEmit` clean
- Targeted ESLint clean (one existing nested-function warning in the sparkline)

## Notes

- “Reported bitrate” is the sum reported by Jellyfin sessions, not measured network throughput.
- The sparkline is browser-local and 30 minutes long; server-wide history remains the Playback Reporting design.
- Recommended before submit: verify with one local stream and one remote stream, then with only one of each.
