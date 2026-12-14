# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Standard Vite scripts; see `package.json`. No test framework is configured.

`npm run build` runs `tsc -b`, which type-checks three projects: `src` (browser
settings), `vite.config.ts`, and `api` (Vercel functions). The api project
deliberately mirrors Vercel's own settings — `nodenext` resolution, no Node
types — so relative imports there need explicit `.js` extensions and `api/`
must not import from `src/`. Without that project in the build, api-only type
errors stay invisible locally and fail the deploy instead.

## Architecture

Pocer is a single-page React 19 + TypeScript + Vite app for tracking a poker cash-game session among a fixed friend group. State is managed by a single `useReducer` in `src/App.tsx` — there is no Redux, Context, or router.

### State model

One `Session` object (`src/types.ts`) drives the entire UI. It has a `phase` field and a `players` array, and `App.tsx` renders exactly one screen per phase.

All mutations go through the reducer's `Action` union — don't mutate session state from components. The reducer enforces invariants (e.g. a game can't start with fewer than 2 active players; `UNDO_BUY` can't go below 1 stack).

### Persistence

The app does not use `localStorage`. Two separate mechanisms cover the two kinds of state:

- **In-progress game** (`state.current`): mirrored to `sessionStorage` under key `pocer_session_v4` via a `useEffect` in `App.tsx` calling `utils/storage.ts`. This only survives a reload of the same tab — closing the tab loses it. On mount, the reducer's lazy initializer rehydrates from storage and backfills fields like `active`/`cashedOut`/`seat` for sessions saved before they existed — preserve this migration-on-load pattern when adding new fields to `Player` or `Session`.
- **Finished-game history** (`state.history`): lives in Supabase (`game_records` table), synced via `utils/supabaseSync.ts`. On mount, `App.tsx` fetches remote history and merges it in (`MERGE_REMOTE_HISTORY`); local history edits are pushed back up by a diff effect. If Supabase isn't configured, history is simply empty for that session — there is no local fallback.

### Money math

Chip/VND conversion lives in `src/constants.ts`:
- `CHIPS_PER_STACK = 2000`
- `VND_PER_STACK = 50_000` → `VND_PER_CHIP = 25`

Any monetary calculation (net P&L, totals) should derive from these constants, not hardcode values. `App.tsx` exposes `getTotalChipsBoughtIn` / `getTotalChipsReturned` helpers.

### Google Sheets submission

`utils/api.ts` posts the final results to a Google Apps Script web app (`APPS_SCRIPT_URL`). Two non-obvious rules:

1. **Sheet name is month/year of the session**, but rolls forward to the next month's sheet when the friend group's accounting month has started (it starts on the 26th): either `endTime.getDate() >= 26`, or — when the 25th falls on a Saturday — from 2pm on the 24th.
2. The row format is `[totalBuyInThousandsVND, formattedEndTime, ...netPerPlayerInThousandsVND]`. The total comes FIRST, before the timestamp. Player order in the row matches the order of `players` in the session — inactive players contribute `0`, but still occupy a column. Don't filter inactive players out of the row.

The request uses `Content-Type: text/plain` to avoid CORS preflight against Apps Script.

### Styling

CSS custom properties in `src/index.css` define the dark theme (`--bg`, `--bg-card`, `--primary`, etc.). Component styles live in `src/App.css`. The root container is capped at `max-width: 480px` — treat this as a mobile-first layout. The one exception is the stats screen, which widens past the cap on laptops: `App.tsx` toggles `body.wide-view` while it is open, and a `@media (min-width: 900px)` block in `App.css` keys off that class. Don't widen other screens without the same deliberate opt-in.

### Default roster

`App.tsx` seeds 8 hardcoded Vietnamese names (the regular group). Changing `DEFAULT_NAMES` or making the count dynamic should be treated as a product decision, not a refactor.
