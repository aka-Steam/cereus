# Cereus

Desktop time logger ([spec](./docs/spec.md)). Stack: **Tauri 2**, **React**, **TypeScript**, **Vite**, **SQLite** (`tauri-plugin-sql`), plain CSS.

## Requirements (verified on Windows)

- **Node.js** LTS (tested with 26.x) + **Yarn** 1.x
- **Rust** stable via [rustup](https://rustup.rs/), target `x86_64-pc-windows-msvc`
- **Visual Studio Build Tools** with workload *Desktop development with C++* (MSVC linker for `cargo`)
- **WebView2** runtime (comes with current Microsoft Edge)

## Commands

```powershell
cd D:\my.utils\cereus
yarn install          # after clone / dependency changes
yarn tauri dev        # dev: Vite :1420 + debug window (uses SQLite in app data)
yarn tauri build      # release: dist/ + src-tauri/target/release/ + installers
```

Frontend only (no native window):

```powershell
yarn dev
yarn build
```

Unit tests (interval/report logic in `src/lib/`, files in `tests/`):

```powershell
yarn test:run
```

## GitHub Releases (Windows + macOS)

CI: [`.github/workflows/release.yml`](./.github/workflows/release.yml). After pushing a tag whose version matches `tauri.conf.json` (e.g. `v0.1.0` when `version` is `0.1.0`):

```powershell
git tag v0.1.0
git push origin v0.1.0
```

Or run **Actions → Release → Run workflow**. Binaries appear under [GitHub Releases](https://github.com/OWNER/REPO/releases) (replace `OWNER/REPO` with your remote).

## Release artifacts (Windows x64, local build)

After `yarn tauri build`:

| Artifact | Path |
|----------|------|
| Portable exe | `src-tauri\target\release\cereus.exe` |
| MSI installer | `src-tauri\target\release\bundle\msi\Cereus_0.1.0_x64_en-US.msi` |
| NSIS installer | `src-tauri\target\release\bundle\nsis\Cereus_0.1.0_x64-setup.exe` |

Product name in installers: **Cereus** (`tauri.conf.json` → `productName`).

## Project layout

| Path | Purpose |
|------|---------|
| `docs/` | Product spec and UI references (`docs/design/`) |
| `src/` | React UI (`App.tsx`, future logbook/settings) |
| `src/db.ts` | SQLite connection string (`sqlite:cereus.db`) |
| `src-tauri/` | Rust + Tauri config |
| `src-tauri/src/lib.rs` | App entry, plugins, **SQL migrations registration** |
| `src-tauri/migrations/` | Versioned `.sql` migration files |
| `src-tauri/tauri.conf.json` | Window, bundle id `com.cereus.app`, build hooks |
| `src-tauri/capabilities/` | Tauri 2 permissions (`sql:default`, `sql:allow-execute`, …) |
| `dist/` | Built frontend (production); created by `yarn build` |

## SQLite

- Plugin: `@tauri-apps/plugin-sql` (frontend) + `tauri-plugin-sql` with feature `sqlite` (Rust).
- DB file: `cereus.db` in the app data directory (not in the repo). On Windows typically under `%APPDATA%\com.cereus.app\` (matches `identifier` in `tauri.conf.json`).
- Connection string must be **identical** in `src/db.ts` and `src-tauri/src/lib.rs` (`sqlite:cereus.db`).

### Migrations workflow

1. Add `src-tauri/migrations/00N_description.sql`.
2. Register a new `Migration { version: N, … }` in `src-tauri/src/lib.rs` via `.add_migrations(DB_URL, migrations)` (increment `version`, unique per migration).
3. Restart `yarn tauri dev` (Rust changed). Migrations run on `Database.load(...)`.
4. Schema tables: `categories`, `projects`, `project_categories`, `ranges`, `app_settings` — see `docs/spec.md`.

Migrations are versioned: do not edit SQL for a version that already shipped; add `00N_new.sql` with the next version instead.

**Reset local DB:** close the app, delete `cereus.db` under `%APPDATA%\com.cereus.app\` (Windows), then run `yarn tauri dev` again. Migration `001_initial.sql` runs on a fresh file.

If you see *“migration N was previously applied but has been modified”*, delete `cereus.db` as above (old migration history no longer matches the repo).

## IDE (optional)

- [VS Code](https://code.visualstudio.com/) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)