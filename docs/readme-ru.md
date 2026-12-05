# Cereus

Десктопный тайм-логгер ([ТЗ](./spec.md)). Стек: **Tauri 2**, **React**, **TypeScript**, **Vite**, **SQLite** (`tauri-plugin-sql`), обычный CSS.

## Требования (проверено на Windows)

- **Node.js** LTS (тестировалось на 26.x) + **Yarn** 1.x
- **Rust** stable через [rustup](https://rustup.rs/), цель `x86_64-pc-windows-msvc`
- **Visual Studio Build Tools** с рабочей нагрузкой *Desktop development with C++* (линкер MSVC для `cargo`)
- Среда выполнения **WebView2** (есть в актуальном Microsoft Edge)

## Команды

```powershell
cd D:\my.utils\cereus
yarn install          # после клонирования / смены зависимостей
yarn tauri dev        # разработка: Vite :1420 + окно (SQLite в данных приложения)
yarn tauri build      # релиз: dist/ + src-tauri/target/release/ + установщики
```

Только фронтенд (без нативного окна):

```powershell
yarn dev
yarn build
```

Юнит-тесты (логика интервалов и отчётов в `src/lib/`, файлы в `tests/`):

```powershell
yarn test:run
```

## Релизы на GitHub (Windows + macOS)

CI: [`.github/workflows/release.yml`](../.github/workflows/release.yml). Тег должен совпадать с `version` в `tauri.conf.json` / `package.json`:

```powershell
git tag v0.1.0
git push origin v0.1.0
```

Или вручную: **Actions → Release → Run workflow**. Сборки macOS без подписи; при блокировке Gatekeeper — **ПКМ → Открыть**.

## Артефакты релиза (Windows x64, локальная сборка)

После `yarn tauri build`:

| Артефакт | Путь |
|----------|------|
| Portable exe | `src-tauri\target\release\cereus.exe` |
| MSI-установщик | `src-tauri\target\release\bundle\msi\Cereus_0.1.0_x64_en-US.msi` |
| NSIS-установщик | `src-tauri\target\release\bundle\nsis\Cereus_0.1.0_x64-setup.exe` |

Имя продукта в установщиках: **Cereus** (`tauri.conf.json` → `productName`).

## Структура проекта

| Путь | Назначение |
|------|------------|
| `docs/` | ТЗ и референсы UI (`docs/design/`) |
| `src/` | React UI (`App.tsx`, журнал, настройки) |
| `src/db.ts` | Строка подключения SQLite (`sqlite:cereus.db`) |
| `src-tauri/` | Rust + конфигурация Tauri |
| `src-tauri/src/lib.rs` | Точка входа, плагины, **регистрация SQL-миграций** |
| `src-tauri/migrations/` | Версионированные файлы миграций `.sql` |
| `src-tauri/tauri.conf.json` | Окно, bundle id `com.cereus.app`, хуки сборки |
| `src-tauri/capabilities/` | Права Tauri 2 (`sql:default`, `sql:allow-execute`, …) |
| `dist/` | Собранный фронтенд (production); создаётся `yarn build` |

## SQLite

- Плагин: `@tauri-apps/plugin-sql` (фронтенд) + `tauri-plugin-sql` с фичей `sqlite` (Rust).
- Файл БД: `cereus.db` в каталоге данных приложения (не в репозитории). В Windows обычно `%APPDATA%\com.cereus.app\` (соответствует `identifier` в `tauri.conf.json`).
- Строка подключения должна быть **одинаковой** в `src/db.ts` и `src-tauri/src/lib.rs` (`sqlite:cereus.db`).

### Работа с миграциями

1. Добавить `src-tauri/migrations/00N_description.sql`.
2. Зарегистрировать новую `Migration { version: N, … }` в `src-tauri/src/lib.rs` через `.add_migrations(DB_URL, migrations)` (увеличить `version`, уникально для каждой миграции).
3. Перезапустить `yarn tauri dev` (изменился Rust). Миграции выполняются при `Database.load(...)`.
4. Таблицы схемы: `categories`, `projects`, `project_categories`, `ranges`, `app_settings` — см. `docs/spec.md`.

Миграции версионированы: не редактируйте SQL уже выпущенной версии; добавляйте `00N_new.sql` со следующим номером.

**Сброс локальной БД:** закройте приложение, удалите `cereus.db` в `%APPDATA%\com.cereus.app\` (Windows), снова запустите `yarn tauri dev`. Миграция `001_initial.sql` применится к новому файлу.

Если появляется *«migration N was previously applied but has been modified»*, удалите `cereus.db` как выше (история миграций не совпадает с репозиторием).

## IDE (по желанию)

- [VS Code](https://code.visualstudio.com/) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)