# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

A daily habit tracker: React + TypeScript + Vite, no backend, all data in `localStorage`.

## Commands

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # vitest, single run
npm run build      # tsc --noEmit, then vite build into dist/
npm run preview    # serve the built dist/

npx vitest run src/lib/stats.test.ts        # one test file
npx vitest run -t "conta 29 de fevereiro"   # tests matching a name
npx tsc --noEmit                            # type-check only
```

There is no linter. Type-checking (strict, with `noUncheckedIndexedAccess`) happens in `build`, not in `test`.

## Language

UI text, error messages, test names, code comments and the README are in Brazilian Portuguese; identifiers are in English. Keep to this split. Date and number formatting uses `pt-BR`.

## Architecture

`src/lib` is pure, React-free logic and the only tested layer. `src/hooks` holds app state and `src/components` renders it. There is no DOM test environment (tests stub `localStorage` with `vi.stubGlobal`), so put logic that needs testing in `lib`.

**Data model** (`lib/habits.ts`): a habit stores only `createdOn`, a `done` list of dates and a history of `schedules` (`{ from, weekdays }`). Day states, counts and rates are never stored; `lib/stats.ts` derives them. `dayState` is the single source of truth, and `canToggle`, the counts and the day buttons all build on it.

**State flow**: `useHabits` owns the whole `AppData`, writes it to `localStorage` on every change and reloads it on the `storage` event so open tabs stay in sync. `useToday` supplies today's date, which rolls over while the app is open; pass `today` down rather than calling `new Date()` in `lib` or components.

**Navigation** is hash-based with no router: `#/habito/<id>` shows the detail view, anything else the dashboard (`App.tsx`).

## Invariants

- **Dates** are local calendar days as `YYYY-MM-DD` strings (`DateStr`), compared as text. Do arithmetic with the helpers in `lib/dates.ts`, which use UTC only as a neutral calendar to avoid DST shifts. `toDateStr` is the one conversion from a `Date`, and it uses local time.
- **Weekdays** are stored as 0 = Sunday … 6 = Saturday, but weeks start on Monday and `WEEKDAYS` is in display order.
- **Schedules** are ascending, and the first one starts at `createdOn`. Editing the weekdays applies from today onward and never rewrites past days (`editHabit`).
- **Counting**: today, if scheduled and unchecked, is "pending" and not a miss. Rate is `done / (done + missed)`, truncated (not rounded) to one decimal, so 100% means nothing was missed. The full rules are in `README.md`; keep it and the explanatory text in `HabitDetail.tsx` in step with `stats.ts`.

## Persisted data

`parseData` (`lib/storage.ts`) validates both stored data and imported backups, and rebuilds each habit from known fields only. A new field on `Habit` must be added there too, or it is silently dropped on the next load. It accepts only `version: 1`, so a format change needs a migration path for existing data and old backups.

Unreadable stored data must never be overwritten automatically: `useHabits` ignores edits in that state, and `App.tsx` offers to download the raw content, import a backup or reset after confirmation.

Data is per origin, so changing the host or port shows an empty app.

The app also has to work when opened over the local network on plain HTTP, which is why IDs do not use `crypto.randomUUID`.
