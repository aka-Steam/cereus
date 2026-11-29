use tauri_plugin_sql::{Migration, MigrationKind};

/// Must match `Database.load(...)` on the frontend.
const DB_URL: &str = "sqlite:cereus.db";

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let migrations = vec![Migration {
        version: 1,
        description: "create_dev_smoke_test_table",
        sql: include_str!("../migrations/001_dev_smoke_test.sql"),
        kind: MigrationKind::Up,
    }];

    tauri::Builder::default()
        .plugin(
            tauri_plugin_sql::Builder::new()
                .add_migrations(DB_URL, migrations)
                .build(),
        )
        .plugin(tauri_plugin_opener::init())
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
