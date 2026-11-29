import Database from "@tauri-apps/plugin-sql";

/** Same connection string as in `src-tauri/src/lib.rs`. */
export const DB_URL = "sqlite:cereus.db";

let database: Promise<Database> | null = null;

export function getDatabase(): Promise<Database> {
  if (!database) {
    database = Database.load(DB_URL);
  }
  return database;
}