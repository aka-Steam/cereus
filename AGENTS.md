# AGENTS.md — Cereus

Quick onboarding for coding agents. **Cereus** is a desktop time logger: log half-open time intervals, group by project/category, daily report. Stack: **Tauri 2**, **React 19**, **TypeScript**, **Vite**, **SQLite** (`@tauri-apps/plugin-sql`), **plain CSS** (retro green UI).

## Read first

| Document | Use |
|----------|-----|
| [`docs/spec.md`](docs/spec.md) | Product rules, acceptance criteria, data model (Russian) |
| [`README.md`](README.md) | Build, paths, migrations, releases (English) |
| [`docs/readme-ru.md`](docs/readme-ru.md) | Same as README in Russian |
| [`docs/design/`](docs/design/) | UI references |

Do **not** implement items in spec **Wishlist** unless the user explicitly asks.

## Commands

```powershell
yarn install
yarn tauri dev          # full app; Vite :1420; SQLite in app data dir
yarn test:run           # unit tests (pure TS in src/lib/)
yarn build              # frontend only
yarn tauri build        # release binaries (local OS only)
```

After changing **Rust** or **`src-tauri/migrations/`**, restart `yarn tauri dev`.  
On Windows, DB reset: delete `%APPDATA%\com.cereus.app\cereus.db` (do not edit applied migration SQL in repo).

**Releases:** push tag `vX.Y.Z` matching `version` in `package.json` / `tauri.conf.json` / `Cargo.toml` → [`.github/workflows/release.yml`](.github/workflows/release.yml) builds Windows + macOS and publishes GitHub Release assets.

## Layout

```
src/
  App.tsx, App.css          # Shell, splash, grid layout, global retro styles
  components/               # Logbook, Settings, LeftPanel, forms, modals
  context/AppDataContext.tsx # Loads data once; exposes repository + refresh
  data/repository.ts        # All SQL (only place for DB writes/reads)
  data/mappers.ts           # Row → domain types
  db.ts                     # Database.load("sqlite:cereus.db")
  lib/                      # Pure logic — preferred for tests (no Tauri)
  types.ts, constants.ts    # DISPLAY_LOCALE "en-US", OTHER_CATEGORY_ID
src-tauri/
  src/lib.rs                # Plugins + migration registration (must match db.ts URL)
  migrations/*.sql
tests/                      # Vitest; one concern per file
```

No React Router: `view: "logbook" | "settings"` and `selectedDayKey` live in `App.tsx`.

## Domain rules (must preserve)

- Intervals are **half-open** `[startedAt, endedAt)` in UTC ISO strings in DB; UI uses local timezone via `src/lib/time.ts`.
- **No overlaps** between ranges; **no future** end/start. Validation: `src/lib/intervals.ts` (`validateRangeTimes`, `findOverlap`).
- Adjacent allowed: `14:00–16:00` then `16:00–17:00`; overlap `15:59–17:00` with first is forbidden.
- **Midnight:** one DB row; `clipIntervalToDaySeconds` / `buildDayReport` attribute seconds per local calendar day.
- **Projects / categories:** global categories; `project_categories` links. No project → no category. Default category **`other`** (`OTHER_CATEGORY_ID`). Every project must include `other` in links (see `createProject` / `updateProject`).
- **UI language:** English only (`DISPLAY_LOCALE = "en-US"`). User-facing strings in components, not Russian.
- Delete project/category only if unused and not default; show clear errors; do not cascade-delete ranges.

## Where to change what

| Task | Where |
|------|--------|
| New screen / navigation | `App.tsx`, `LeftPanel.tsx`, `types.ViewId` |
| Logbook CRUD / journal | `LogbookView.tsx`, `EntryForm.tsx`, `RangeRow.tsx`, `RangeEditModal.tsx` |
| Day report | `DayReportPanel.tsx`, `src/lib/report.ts` |
| Settings CRUD | `SettingsView.tsx`, `repository.ts` |
| Interval / time math | `src/lib/time.ts`, `intervals.ts`, `dayRanges.ts` |
| Schema / seed | `src-tauri/migrations/`, new `Migration` in `lib.rs` |
| Styling | `App.css`; BEM-like blocks (`logbook__`, `settings__`, `.field`, `.checkbox`) |
| Scroll areas | Only inner regions: `logbook__journal`, `day-report__body`, `settings__scroll` |

## Data access pattern

- Frontend calls `getDatabase()` from `src/db.ts` inside **`repository.ts` only** (keep components on context hooks).
- `AppDataProvider` loads categories, projects, ranges, settings on startup; mutations call repository then `refresh()` where needed.
- Connection string **`sqlite:cereus.db`** must stay identical in `src/db.ts` and `src-tauri/src/lib.rs`.

## Testing

- **Vitest** (`vitest.config.ts`), `tests/**/*.test.ts`.
- Put new **pure** rules in `src/lib/` and test there (intervals, reports, day clipping).
- Do not add tests that require a live Tauri/SQLite unless the user asks; repository layer is untested in CI today.

## Implementation habits

- **Small diffs**; match existing naming, CSS, and file split (no new UI framework).
- **Comments** only for non-obvious rules.
- **Git:** do not commit or push unless the user asks.
- Icons/assets: `public/`, `src-tauri/icons/`.

## macOS / Windows notes for agents

- Agents on Windows cannot build signed macOS bundles locally; rely on GitHub Actions for macOS artifacts.
- WebView2 on Windows; WKWebView on macOS — no custom browser code in frontend.

## Future work (stubs today)

- Left panel **reports** button → alert stub in `App.tsx` (`onReportsStub`).
- Weekly/monthly analytics, sync, themes, i18n — spec wishlist only.

When unsure about product behavior, **`docs/spec.md` § acceptance criteria** wins over assumptions.